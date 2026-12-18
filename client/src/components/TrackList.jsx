import { Clock3, Heart, Music2, Pause, Play } from 'lucide-react';
import { formatDuration } from '../api';

export default function TrackList({
  tracks,
  currentTrack,
  isPlaying,
  onPlayTrack,
  likedIds,
  onToggleLike,
  onSelectAlbum,
  emptyTitle = 'No tracks yet',
  emptySubtitle = 'Artists can upload tracks in the Artist Studio.',
}) {
  if (!tracks || tracks.length === 0) {
    return (
      <div className="empty-state">
        <Music2 size={36} color="#727272" />
        <strong style={{ color: 'var(--text-primary)' }}>{emptyTitle}</strong>
        <span>{emptySubtitle}</span>
      </div>
    );
  }

  return (
    <div className="track-table">
      <div className="track-row track-row-header">
        <span style={{ textAlign: 'center' }}>#</span>
        <span>Title</span>
        <span className="track-album-col">Album</span>
        <span style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Clock3 size={15} />
        </span>
        <span />
      </div>

      {tracks.map((track, idx) => {
        const isCurrent = currentTrack?._id === track._id;
        const isLiked = likedIds.has(track._id);
        const cover = track.coverImage || track.album?.coverImage || '';
        const artistName =
          typeof track.artist === 'object' ? track.artist?.username : 'Artist';

        return (
          <div
            key={track._id}
            className={`track-row ${isCurrent ? 'active-track' : ''}`}
            onDoubleClick={() => onPlayTrack(track, tracks)}
          >
            <button
              className="track-num"
              onClick={() => onPlayTrack(track, tracks)}
              title={isCurrent && isPlaying ? 'Pause' : 'Play'}
            >
              {isCurrent && isPlaying ? (
                <Pause size={15} fill="currentColor" />
              ) : isCurrent ? (
                <Play size={15} fill="currentColor" />
              ) : (
                idx + 1
              )}
            </button>

            <div
              className="track-main"
              style={{ cursor: 'pointer' }}
              onClick={() => onPlayTrack(track, tracks)}
            >
              <div className="track-thumb">
                {cover ? (
                  <img src={cover} alt={track.title} />
                ) : (
                  <Music2 size={18} color="#727272" />
                )}
              </div>
              <div className="track-meta">
                <div className="track-title-text">{track.title}</div>
                <div className="track-artist-text">{artistName || 'Artist'}</div>
              </div>
            </div>

            <div className="track-album-col">
              {track.album && typeof track.album === 'object' ? (
                <button
                  style={{ textAlign: 'left', color: 'inherit' }}
                  onClick={() => onSelectAlbum && onSelectAlbum(track.album._id)}
                >
                  {track.album.title}
                </button>
              ) : (
                'Single'
              )}
            </div>

            <div className="track-duration-col">{formatDuration(track.duration)}</div>

            <button
              className={`like-btn ${isLiked ? 'liked' : ''}`}
              onClick={() => onToggleLike(track._id)}
              title={isLiked ? 'Unlike' : 'Like'}
            >
              <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
