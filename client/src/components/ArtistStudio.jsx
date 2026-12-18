import { useState } from 'react';
import { Disc3, Image as ImageIcon, Music2, UploadCloud } from 'lucide-react';
import { api } from '../api';

export default function ArtistStudio({ albums, tracks, onCreated }) {
  // Upload Track state
  const [title, setTitle] = useState('');
  const [albumId, setAlbumId] = useState('');
  const [duration, setDuration] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackMsg, setTrackMsg] = useState({ type: '', text: '' });

  // Create Album state
  const [albumTitle, setAlbumTitle] = useState('');
  const [albumDesc, setAlbumDesc] = useState('');
  const [albumCover, setAlbumCover] = useState(null);
  const [selectedTrackIds, setSelectedTrackIds] = useState([]);
  const [albumLoading, setAlbumLoading] = useState(false);
  const [albumMsg, setAlbumMsg] = useState({ type: '', text: '' });

  function handleAudioPick(e) {
    const file = e.target.files?.[0] || null;
    setAudioFile(file);

    if (file) {
      const objectUrl = URL.createObjectURL(file);
      const audio = new Audio(objectUrl);
      audio.addEventListener('loadedmetadata', () => {
        if (!Number.isNaN(audio.duration)) {
          setDuration(String(Math.round(audio.duration)));
        }
        URL.revokeObjectURL(objectUrl);
      });
    }
  }

  async function handleUploadTrack(e) {
    e.preventDefault();
    if (!audioFile) {
      setTrackMsg({ type: 'error', text: 'Please select an audio file to upload.' });
      return;
    }

    setTrackLoading(true);
    setTrackMsg({ type: '', text: '' });

    try {
      const fd = new FormData();
      fd.append('title', title.trim());
      fd.append('music', audioFile);
      if (coverFile) fd.append('cover', coverFile);
      if (albumId) fd.append('albumId', albumId);
      if (duration) fd.append('duration', duration);

      await api.uploadMusic(fd);
      setTitle('');
      setAlbumId('');
      setDuration('');
      setAudioFile(null);
      setCoverFile(null);
      setTrackMsg({ type: 'success', text: 'Track uploaded to ImageKit & saved!' });
      onCreated();
    } catch (err) {
      setTrackMsg({ type: 'error', text: err.message });
    } finally {
      setTrackLoading(false);
    }
  }

  function toggleTrackCheck(id) {
    setSelectedTrackIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleCreateAlbum(e) {
    e.preventDefault();
    setAlbumLoading(true);
    setAlbumMsg({ type: '', text: '' });

    try {
      const fd = new FormData();
      fd.append('title', albumTitle.trim());
      if (albumDesc.trim()) fd.append('description', albumDesc.trim());
      if (albumCover) fd.append('cover', albumCover);
      if (selectedTrackIds.length > 0) {
        fd.append('musics', JSON.stringify(selectedTrackIds));
      }

      await api.createAlbum(fd);
      setAlbumTitle('');
      setAlbumDesc('');
      setAlbumCover(null);
      setSelectedTrackIds([]);
      setAlbumMsg({ type: 'success', text: 'Album created successfully!' });
      onCreated();
    } catch (err) {
      setAlbumMsg({ type: 'error', text: err.message });
    } finally {
      setAlbumLoading(false);
    }
  }

  return (
    <div>
      <div className="section-header">
        <h1 className="section-title">Artist Studio</h1>
      </div>

      <div className="studio-grid">
        {/* Upload Track Form */}
        <div className="studio-card">
          <h2>
            <Music2 size={20} color="var(--accent)" />
            Upload New Track
          </h2>
          <p>Upload MP3/audio files and cover artwork directly to ImageKit CDN.</p>

          {trackMsg.text && (
            <div className={trackMsg.type === 'error' ? 'alert-error' : 'alert-success'}>
              {trackMsg.text}
            </div>
          )}

          <form onSubmit={handleUploadTrack}>
            <div className="form-group">
              <label className="form-label">Track Title</label>
              <input
                className="form-input"
                type="text"
                placeholder="e.g. Midnight Echoes"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Audio File (MP3 / WAV / M4A)</label>
              <label className="file-drop" style={{ cursor: 'pointer' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <UploadCloud size={18} />
                  {audioFile ? audioFile.name : 'Choose audio file...'}
                </span>
                <input
                  type="file"
                  accept="audio/*"
                  style={{ display: 'none' }}
                  onChange={handleAudioPick}
                />
              </label>
            </div>

            <div className="form-group">
              <label className="form-label">Cover Art (Optional)</label>
              <label className="file-drop" style={{ cursor: 'pointer' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ImageIcon size={18} />
                  {coverFile ? coverFile.name : 'Choose cover image...'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Album (Optional)</label>
                <select
                  className="form-select"
                  value={albumId}
                  onChange={(e) => setAlbumId(e.target.value)}
                >
                  <option value="">Single (No Album)</option>
                  {albums.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Duration (s)</label>
                <input
                  className="form-input"
                  type="number"
                  min="0"
                  placeholder="Auto"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                />
              </div>
            </div>

            <button className="btn-primary" type="submit" disabled={trackLoading}>
              {trackLoading ? 'Uploading Track...' : 'Upload Track'}
            </button>
          </form>
        </div>

        {/* Create Album Form */}
        <div className="studio-card">
          <h2>
            <Disc3 size={20} color="var(--accent)" />
            Create Album
          </h2>
          <p>Bundle your tracks into a full album with custom artwork.</p>

          {albumMsg.text && (
            <div className={albumMsg.type === 'error' ? 'alert-error' : 'alert-success'}>
              {albumMsg.text}
            </div>
          )}

          <form onSubmit={handleCreateAlbum}>
            <div className="form-group">
              <label className="form-label">Album Title</label>
              <input
                className="form-input"
                type="text"
                placeholder="e.g. After Hours"
                value={albumTitle}
                onChange={(e) => setAlbumTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea
                className="form-textarea"
                rows={2}
                placeholder="Tell listeners about this release..."
                value={albumDesc}
                onChange={(e) => setAlbumDesc(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Album Cover (Optional)</label>
              <label className="file-drop" style={{ cursor: 'pointer' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ImageIcon size={18} />
                  {albumCover ? albumCover.name : 'Choose cover image...'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => setAlbumCover(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            {tracks.length > 0 && (
              <div className="form-group">
                <label className="form-label">Include Existing Tracks (Optional)</label>
                <div className="track-checklist">
                  {tracks.map((t) => (
                    <label key={t._id} className="track-check-item">
                      <input
                        type="checkbox"
                        checked={selectedTrackIds.includes(t._id)}
                        onChange={() => toggleTrackCheck(t._id)}
                      />
                      <span>{t.title}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <button className="btn-primary" type="submit" disabled={albumLoading}>
              {albumLoading ? 'Creating Album...' : 'Create Album'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
