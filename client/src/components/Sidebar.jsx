import { Disc3, Heart, Home, Library, Search, UploadCloud } from 'lucide-react';

export default function Sidebar({
  activeView,
  onNavigate,
  albums,
  selectedAlbumId,
  onSelectAlbum,
  isArtist,
  likedCount,
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar-box">
        <div className="brand-row">
          <div className="brand-dot">
            <Disc3 size={18} />
          </div>
          <span>Spotify Clone</span>
        </div>

        <nav className="nav-list">
          <button
            className={`nav-item ${activeView === 'home' ? 'active' : ''}`}
            onClick={() => onNavigate('home')}
          >
            <Home size={20} />
            <span>Home</span>
          </button>
          <button
            className={`nav-item ${activeView === 'search' ? 'active' : ''}`}
            onClick={() => onNavigate('search')}
          >
            <Search size={20} />
            <span>Search</span>
          </button>
          <button
            className={`nav-item ${activeView === 'liked' ? 'active' : ''}`}
            onClick={() => onNavigate('liked')}
          >
            <Heart size={20} />
            <span>Liked Songs ({likedCount})</span>
          </button>
          {isArtist && (
            <button
              className={`nav-item ${activeView === 'studio' ? 'active' : ''}`}
              onClick={() => onNavigate('studio')}
            >
              <UploadCloud size={20} />
              <span>Artist Studio</span>
            </button>
          )}
        </nav>
      </div>

      <div className="sidebar-box library-box">
        <div className="library-header">
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Library size={18} />
            Your Library
          </span>
          <span>{albums.length}</span>
        </div>

        <div className="library-scroll">
          {albums.length === 0 ? (
            <p style={{ padding: '8px 10px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              No albums created yet.
            </p>
          ) : (
            albums.map((album) => (
              <button
                key={album._id}
                className={`library-item ${
                  activeView === 'album' && selectedAlbumId === album._id ? 'active' : ''
                }`}
                onClick={() => onSelectAlbum(album._id)}
              >
                <div className="library-thumb">
                  {album.coverImage ? (
                    <img src={album.coverImage} alt={album.title} />
                  ) : (
                    <Disc3 size={20} color="#727272" />
                  )}
                </div>
                <div className="library-meta">
                  <div className="library-meta-title">{album.title}</div>
                  <div className="library-meta-sub">
                    Album • {album.artist?.username || 'Artist'}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </aside>
  );
}
