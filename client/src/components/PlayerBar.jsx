import { useEffect, useRef, useState } from 'react';
import {
  Heart,
  Music2,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatDuration } from '../api';

export default function PlayerBar({
  currentTrack,
  isPlaying,
  onTogglePlay,
  onNext,
  onPrev,
  shuffle,
  onToggleShuffle,
  repeat,
  onToggleRepeat,
  isLiked,
  onToggleLike,
}) {
  const audioRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    audio.src = currentTrack.uri;
    setCurrentTime(0);
    setDuration(currentTrack.duration || 0);

    if (isPlaying) {
      audio.play().catch(() => {});
    }
  }, [currentTrack?._id]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (isPlaying) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [isPlaying, currentTrack]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = muted ? 0 : volume;
  }, [volume, muted]);

  function handleSeek(e) {
    const newTime = Number(e.target.value);
    setCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  }

  const cover = currentTrack?.coverImage || currentTrack?.album?.coverImage || '';
  const artistName =
    typeof currentTrack?.artist === 'object'
      ? currentTrack.artist?.username
      : 'Artist';

  return (
    <footer className="player-bar">
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.target.duration || currentTrack?.duration || 0)}
        onEnded={() => {
          if (repeat && audioRef.current) {
            audioRef.current.currentTime = 0;
            audioRef.current.play().catch(() => {});
          } else {
            onNext();
          }
        }}
      />

      {/* Track Info */}
      <div className="player-now">
        <div className="player-cover">
          {cover ? (
            <img src={cover} alt={currentTrack?.title || 'Track'} />
          ) : (
            <Music2 size={22} color="#727272" />
          )}
        </div>
        {currentTrack ? (
          <>
            <div className="track-meta" style={{ maxWidth: 190 }}>
              <div className="track-title-text">{currentTrack.title}</div>
              <div className="track-artist-text">{artistName || 'Unknown Artist'}</div>
            </div>
            <button
              className={`like-btn ${isLiked ? 'liked' : ''}`}
              onClick={() => onToggleLike(currentTrack._id)}
              title={isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
            >
              <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} />
            </button>
          </>
        ) : (
          <div className="track-meta">
            <div className="track-title-text" style={{ color: 'var(--text-secondary)' }}>
              No track selected
            </div>
            <div className="track-artist-text">Choose a song to start listening</div>
          </div>
        )}
      </div>

      {/* Controls & Seek */}
      <div className="player-controls-wrap">
        <div className="player-buttons">
          <button
            className={`player-ctrl ${shuffle ? 'active-ctrl' : ''}`}
            onClick={onToggleShuffle}
            title="Shuffle"
            disabled={!currentTrack}
          >
            <Shuffle size={17} />
          </button>
          <button
            className="player-ctrl"
            onClick={onPrev}
            title="Previous"
            disabled={!currentTrack}
          >
            <SkipBack size={20} fill="currentColor" />
          </button>
          <button
            className="player-play-btn"
            onClick={onTogglePlay}
            disabled={!currentTrack}
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause size={18} fill="currentColor" />
            ) : (
              <Play size={18} fill="currentColor" style={{ marginLeft: 2 }} />
            )}
          </button>
          <button
            className="player-ctrl"
            onClick={onNext}
            title="Next"
            disabled={!currentTrack}
          >
            <SkipForward size={20} fill="currentColor" />
          </button>
          <button
            className={`player-ctrl ${repeat ? 'active-ctrl' : ''}`}
            onClick={onToggleRepeat}
            title="Repeat Track"
            disabled={!currentTrack}
          >
            <Repeat size={17} />
          </button>
        </div>

        <div className="progress-row">
          <span className="time-label" style={{ textAlign: 'right' }}>
            {formatDuration(currentTime)}
          </span>
          <input
            className="range-slider"
            type="range"
            min={0}
            max={duration || 100}
            value={Math.min(currentTime, duration || 100)}
            onChange={handleSeek}
            disabled={!currentTrack}
          />
          <span className="time-label">{formatDuration(duration)}</span>
        </div>
      </div>

      {/* Volume */}
      <div className="player-volume">
        <button
          className="player-ctrl"
          onClick={() => setMuted((m) => !m)}
          title={muted ? 'Unmute' : 'Mute'}
        >
          {muted || volume === 0 ? <VolumeX size={19} /> : <Volume2 size={19} />}
        </button>
        <input
          className="volume-slider"
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={muted ? 0 : volume}
          onChange={(e) => {
            setMuted(false);
            setVolume(Number(e.target.value));
          }}
        />
      </div>
    </footer>
  );
}
