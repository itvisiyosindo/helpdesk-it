import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Email dan password wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login gagal. Periksa email dan password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">🎫</div>
          <h1>IT Helpdesk</h1>
          <p>Sistem Pengaduan Layanan IT</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && (
            <div className="form-error" style={{
              background: 'var(--color-status-ditolak-bg)',
              padding: 'var(--space-sm) var(--space-md)',
              borderRadius: 'var(--radius-md)',
              textAlign: 'center',
            }}>
              {error}
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              placeholder="nama@company.com"
              value={email}
              onChange={function (e) { setEmail(e.target.value); }}
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className="form-input"
              placeholder="Masukkan password"
              value={password}
              onChange={function (e) { setPassword(e.target.value); }}
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
            {loading ? (
              <><span className="loading-spinner" /> Masuk...</>
            ) : (
              'Masuk'
            )}
          </button>
        </form>

        <div className="login-footer">
          Belum punya akun? <Link to="/register">Daftar di sini</Link>
          <div style={{
            marginTop: '1.5rem',
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--color-border-light)',
            fontSize: '0.75rem',
            color: 'var(--color-text-muted)'
          }}>
            Dibuat oleh: <strong>Bintang Fauzan Dyan</strong><br/>
            bintangfauzan1000@gmail.com
          </div>
        </div>
      </div>
    </div>
  );
}
