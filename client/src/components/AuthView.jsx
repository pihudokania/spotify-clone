import { useState } from 'react';
import { Disc3, Headphones, Mic2 } from 'lucide-react';
import { api, setStoredToken } from '../api';

export default function AuthView({ onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let data;
      if (mode === 'login') {
        const isEmail = identifier.includes('@');
        data = await api.login({
          ...(isEmail ? { email: identifier.trim() } : { username: identifier.trim() }),
          password,
        });
      } else {
        data = await api.register({
          username: username.trim(),
          email: email.trim(),
          password,
          role,
        });
      }

      if (data.token) {
        setStoredToken(data.token);
      }
      onAuthSuccess(data.user);
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-badge">
            <Disc3 size={24} />
          </div>
        </div>
        <h1 className="auth-title">Spotify Clone</h1>
        <p className="auth-subtitle">
          {mode === 'login'
            ? 'Sign in to stream music, albums, and your liked tracks'
            : 'Create a listener or artist account to start streaming'}
        </p>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Log In
          </button>
          <button
            type="button"
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Sign Up
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'login' ? (
            <div className="form-group">
              <label className="form-label">Username or Email</label>
              <input
                className="form-input"
                type="text"
                placeholder="Enter username or email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>
          ) : (
            <>
              <div className="form-group">
                <label className="form-label">Username</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="Pick a username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  className="form-input"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Account Type</label>
              <div className="role-selector">
                <button
                  type="button"
                  className={`role-card ${role === 'user' ? 'active' : ''}`}
                  onClick={() => setRole('user')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Headphones size={16} />
                    <strong>Listener</strong>
                  </div>
                  <span>Browse, search & like songs</span>
                </button>
                <button
                  type="button"
                  className={`role-card ${role === 'artist' ? 'active' : ''}`}
                  onClick={() => setRole('artist')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Mic2 size={16} />
                    <strong>Artist</strong>
                  </div>
                  <span>Upload tracks & albums</span>
                </button>
              </div>
            </div>
          )}

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading
              ? 'Please wait...'
              : mode === 'login'
                ? 'Log In'
                : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
