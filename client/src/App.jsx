import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Disc3,
  Heart,
  Home,
  LogOut,
  Music2,
  Play,
  Search,
  UploadCloud,
} from 'lucide-react';
import { api, getStoredToken, setStoredToken } from './api';
import AuthView from './components/AuthView';
import Sidebar from './components/Sidebar';
import PlayerBar from './components/PlayerBar';
import TrackList from './components/TrackList';
import ArtistStudio from './components/ArtistStudio';

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  const [activeView, setActiveView] = useState('home'); // home | search | liked | album | studio
  const [tracks, setTracks] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [likedTracks, setLikedTracks] = useState([]);
  const [selectedAlbum, setSelectedAlbum] = useState(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState({ musics: [], albums: [], artists: [] });
  const [searching, setSearching] = useState(false);

  // Player state
  const [queue, setQueue] = useState([]);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);

  const likedIds = useMemo(
    () => new Set(likedTracks.map((t) => (typeof t === 'string' ? t : t._id))),
    [likedTracks]
  );

  const fetchLibraryData = useCallback(async () => {
    try {
      const [musicData, albumData, likedData] = await Promise.all([
        api.getMusics({ limit: 100 }),
        api.getAlbums(),
        api.getLiked(),
      ]);
      setTracks(musicData.musics || []);
      setAlbums(albumData.albums || []);
      setLikedTracks(likedData.musics || []);
    } catch (err) {
      console.error('Failed to load library:', err);
    }
  }, []);

  // Restore session on boot
  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const data = await api.getMe();
        if (active && data.user) {
          setUser(data.user);
          await fetchLibraryData();
        }
      } catch {
        if (getStoredToken()) {
          setStoredToken(null);
        }
      } finally {
        if (active) setBooting(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [fetchLibraryData]);

  // Debounced live search
  useEffect(() => {
    if (!user) return;
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchResults({ musics: [], albums: [], artists: [] });
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await api.search(trimmed);
        setSearchResults({
          musics: res.musics || [],
          albums: res.albums || [],
          artists: res.artists || [],
        });
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, user]);

  async function handleAuthSuccess(loggedInUser) {
    setUser(loggedInUser);
    await fetchLibraryData();
  }

  async function handleLogout() {
    try {
      await api.logout();
    } catch {
      // ignore
    }
    setStoredToken(null);
    setUser(null);
    setCurrentTrack(null);
    setIsPlaying(false);
    setActiveView('home');
  }

  async function handleSelectAlbum(albumId) {
    setActiveView('album');
    try {
      const data = await api.getAlbumById(albumId);
      setSelectedAlbum(data.album);
    } catch (err) {
      console.error('Failed to load album:', err);
    }
  }

  function handlePlayTrack(track, trackList = tracks) {
    if (!track) return;
    if (currentTrack?._id === track._id) {
      setIsPlaying((p) => !p);
      return;
    }
    if (trackList && trackList.length > 0) {
      setQueue(trackList);
    }
    setCurrentTrack(track);
    setIsPlaying(true);
  }

  function handleNext() {
    const list = queue.length > 0 ? queue : tracks;
    if (!list.length || !currentTrack) return;

    if (shuffle && list.length > 1) {
      const candidates = list.filter((t) => t._id !== currentTrack._id);
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      setCurrentTrack(pick);
      setIsPlaying(true);
      return;
    }

    const idx = list.findIndex((t) => t._id === currentTrack._id);
    const nextIdx = idx === -1 ? 0 : (idx + 1) % list.length;
    setCurrentTrack(list[nextIdx]);
    setIsPlaying(true);
  }

  function handlePrev() {
    const list = queue.length > 0 ? queue : tracks;
    if (!list.length || !currentTrack) return;

    const idx = list.findIndex((t) => t._id === currentTrack._id);
    const prevIdx = idx <= 0 ? list.length - 1 : idx - 1;
    setCurrentTrack(list[prevIdx]);
    setIsPlaying(true);
  }

  async function handleToggleLike(musicId) {
    try {
      const res = await api.toggleLike(musicId);
      if (res.isLiked) {
        const found =
          tracks.find((t) => t._id === musicId) ||
          (currentTrack?._id === musicId ? currentTrack : null);
        if (found) {
          setLikedTracks((prev) =>
            prev.some((t) => t._id === musicId) ? prev : [found, ...prev]
          );
        } else {
          const refreshed = await api.getLiked();
          setLikedTracks(refreshed.musics || []);
        }
      } else {
        setLikedTracks((prev) => prev.filter((t) => t._id !== musicId));
      }
    } catch (err) {
      console.error('Toggle like error:', err);
    }
  }

  if (booting) {
    return (
      <div className="auth-screen">
        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
          <Disc3 size={42} color="var(--accent)" />
          <p style={{ marginTop: 12 }}>Loading Spotify Clone...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthView onAuthSuccess={handleAuthSuccess} />;
  }

  const isArtist = user.role === 'artist';

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onNavigate={(view) => setActiveView(view)}
        albums={albums}
        selectedAlbumId={selectedAlbum?._id}
        onSelectAlbum={handleSelectAlbum}
        isArtist={isArtist}
        likedCount={likedTracks.length}
      />

      <main className="main-panel">
        {/* Topbar */}
        <header className="topbar">
          <div className="search-box">
            <Search size={18} className="search-box-icon" />
            <input
              className="search-input"
              type="text"
              placeholder="What do you want to listen to?"
              value={searchQuery}
              onFocus={() => setActiveView('search')}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (activeView !== 'search') setActiveView('search');
              }}
            />
          </div>

          <div className="user-actions">
            {isArtist && (
              <button
                className="btn-secondary"
                onClick={() => setActiveView('studio')}
              >
                <UploadCloud size={16} />
                <span>Upload</span>
              </button>
            )}
            <div className="user-pill">
              <div className="user-avatar">
                {user.username?.[0]?.toUpperCase() || 'U'}
              </div>
              <span>{user.username}</span>
              <span className="role-badge">{user.role}</span>
            </div>
            <button className="icon-btn" onClick={handleLogout} title="Log Out">
              <LogOut size={17} />
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="content-body">
          {activeView === 'home' && (
            <>
              <div className="section-header">
                <h1 className="section-title">Featured Albums</h1>
              </div>

              {albums.length === 0 ? (
                <div className="empty-state" style={{ marginBottom: 24 }}>
                  <Disc3 size={34} color="#727272" />
                  <strong style={{ color: 'var(--text-primary)' }}>No albums yet</strong>
                  <span>
                    {isArtist
                      ? 'Head to Artist Studio to create your first album.'
                      : 'Albums created by artists will appear here.'}
                  </span>
                </div>
              ) : (
                <div className="card-grid">
                  {albums.map((album) => (
                    <button
                      key={album._id}
                      className="media-card"
                      onClick={() => handleSelectAlbum(album._id)}
                    >
                      <div className="media-card-art">
                        {album.coverImage ? (
                          <img src={album.coverImage} alt={album.title} />
                        ) : (
                          <Disc3 size={44} color="#727272" />
                        )}
                        <span className="play-fab">
                          <Play size={20} fill="currentColor" style={{ marginLeft: 2 }} />
                        </span>
                      </div>
                      <div className="media-card-title">{album.title}</div>
                      <div className="media-card-sub">
                        {album.artist?.username || 'Artist'} • {album.musics?.length || 0} tracks
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <div className="section-header">
                <h2 className="section-title">All Tracks</h2>
                {tracks.length > 0 && (
                  <button
                    className="btn-secondary"
                    onClick={() => handlePlayTrack(tracks[0], tracks)}
                  >
                    <Play size={15} fill="currentColor" />
                    Play All
                  </button>
                )}
              </div>

              <TrackList
                tracks={tracks}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onPlayTrack={handlePlayTrack}
                likedIds={likedIds}
                onToggleLike={handleToggleLike}
                onSelectAlbum={handleSelectAlbum}
              />
            </>
          )}

          {activeView === 'search' && (
            <>
              <div className="section-header">
                <h1 className="section-title">
                  {searchQuery.trim()
                    ? `Search results for "${searchQuery}"`
                    : 'Search Tracks, Albums & Artists'}
                </h1>
              </div>

              {!searchQuery.trim() ? (
                <div className="empty-state">
                  <Search size={36} color="#727272" />
                  <strong style={{ color: 'var(--text-primary)' }}>
                    Find your favorite music
                  </strong>
                  <span>Start typing in the search bar above.</span>
                </div>
              ) : searching ? (
                <p style={{ color: 'var(--text-secondary)' }}>Searching...</p>
              ) : (
                <>
                  {searchResults.albums.length > 0 && (
                    <>
                      <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: 12 }}>
                        Albums
                      </h3>
                      <div className="card-grid">
                        {searchResults.albums.map((album) => (
                          <button
                            key={album._id}
                            className="media-card"
                            onClick={() => handleSelectAlbum(album._id)}
                          >
                            <div className="media-card-art">
                              {album.coverImage ? (
                                <img src={album.coverImage} alt={album.title} />
                              ) : (
                                <Disc3 size={44} color="#727272" />
                              )}
                            </div>
                            <div className="media-card-title">{album.title}</div>
                            <div className="media-card-sub">
                              {album.artist?.username || 'Artist'}
                            </div>
                          </button>
                        ))}
                      </div>
                    </>
                  )}

                  {searchResults.artists.length > 0 && (
                    <div style={{ marginBottom: 24 }}>
                      <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: 10 }}>
                        Artists
                      </h3>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        {searchResults.artists.map((artist) => (
                          <div key={artist._id} className="user-pill">
                            <div className="user-avatar">
                              {artist.username?.[0]?.toUpperCase()}
                            </div>
                            <span>{artist.username}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <h3 className="section-title" style={{ fontSize: '1.1rem', marginBottom: 12 }}>
                    Tracks
                  </h3>
                  <TrackList
                    tracks={searchResults.musics}
                    currentTrack={currentTrack}
                    isPlaying={isPlaying}
                    onPlayTrack={handlePlayTrack}
                    likedIds={likedIds}
                    onToggleLike={handleToggleLike}
                    onSelectAlbum={handleSelectAlbum}
                    emptyTitle="No matching tracks"
                    emptySubtitle="Try another keyword."
                  />
                </>
              )}
            </>
          )}

          {activeView === 'liked' && (
            <>
              <div className="hero-banner">
                <div className="hero-cover">
                  <Heart size={64} fill="#fff" color="#fff" />
                </div>
                <div className="hero-info">
                  <div className="hero-tag">Playlist</div>
                  <h1>Liked Songs</h1>
                  <p className="hero-desc">
                    {user.username} • {likedTracks.length}{' '}
                    {likedTracks.length === 1 ? 'song' : 'songs'}
                  </p>
                  {likedTracks.length > 0 && (
                    <button
                      className="btn-primary"
                      style={{ width: 'auto', marginTop: 14 }}
                      onClick={() => handlePlayTrack(likedTracks[0], likedTracks)}
                    >
                      <Play size={17} fill="currentColor" />
                      Play Liked Songs
                    </button>
                  )}
                </div>
              </div>

              <TrackList
                tracks={likedTracks}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onPlayTrack={handlePlayTrack}
                likedIds={likedIds}
                onToggleLike={handleToggleLike}
                onSelectAlbum={handleSelectAlbum}
                emptyTitle="No liked songs yet"
                emptySubtitle="Tap the heart icon on any track to save it here."
              />
            </>
          )}

          {activeView === 'album' && selectedAlbum && (
            <>
              <div className="hero-banner">
                <div
                  className="hero-cover"
                  style={{ background: '#282828' }}
                >
                  {selectedAlbum.coverImage ? (
                    <img src={selectedAlbum.coverImage} alt={selectedAlbum.title} />
                  ) : (
                    <Music2 size={64} color="#727272" />
                  )}
                </div>
                <div className="hero-info">
                  <div className="hero-tag">Album</div>
                  <h1>{selectedAlbum.title}</h1>
                  {selectedAlbum.description && (
                    <p className="hero-desc">{selectedAlbum.description}</p>
                  )}
                  <p className="hero-desc">
                    {selectedAlbum.artist?.username || 'Artist'} •{' '}
                    {selectedAlbum.musics?.length || 0} songs
                  </p>
                  {selectedAlbum.musics?.length > 0 && (
                    <button
                      className="btn-primary"
                      style={{ width: 'auto', marginTop: 14 }}
                      onClick={() =>
                        handlePlayTrack(selectedAlbum.musics[0], selectedAlbum.musics)
                      }
                    >
                      <Play size={17} fill="currentColor" />
                      Play Album
                    </button>
                  )}
                </div>
              </div>

              <TrackList
                tracks={selectedAlbum.musics || []}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onPlayTrack={handlePlayTrack}
                likedIds={likedIds}
                onToggleLike={handleToggleLike}
                onSelectAlbum={handleSelectAlbum}
                emptyTitle="This album has no tracks yet"
                emptySubtitle="Artists can attach tracks when uploading."
              />
            </>
          )}

          {activeView === 'studio' && isArtist && (
            <ArtistStudio
              albums={albums}
              tracks={tracks}
              onCreated={fetchLibraryData}
            />
          )}
        </div>
      </main>

      <PlayerBar
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onNext={handleNext}
        onPrev={handlePrev}
        shuffle={shuffle}
        onToggleShuffle={() => setShuffle((s) => !s)}
        repeat={repeat}
        onToggleRepeat={() => setRepeat((r) => !r)}
        isLiked={currentTrack ? likedIds.has(currentTrack._id) : false}
        onToggleLike={handleToggleLike}
      />

      {/* Mobile Bottom Nav */}
      <nav className="mobile-nav">
        <button
          className={`mobile-nav-btn ${activeView === 'home' ? 'active' : ''}`}
          onClick={() => setActiveView('home')}
        >
          <Home size={20} />
          <span>Home</span>
        </button>
        <button
          className={`mobile-nav-btn ${activeView === 'search' ? 'active' : ''}`}
          onClick={() => setActiveView('search')}
        >
          <Search size={20} />
          <span>Search</span>
        </button>
        <button
          className={`mobile-nav-btn ${activeView === 'liked' ? 'active' : ''}`}
          onClick={() => setActiveView('liked')}
        >
          <Heart size={20} />
          <span>Liked</span>
        </button>
        {isArtist && (
          <button
            className={`mobile-nav-btn ${activeView === 'studio' ? 'active' : ''}`}
            onClick={() => setActiveView('studio')}
          >
            <UploadCloud size={20} />
            <span>Studio</span>
          </button>
        )}
      </nav>
    </div>
  );
}
