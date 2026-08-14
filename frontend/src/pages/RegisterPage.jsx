import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({ nama: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  function handleChange(field, value) {
    setForm(function (prev) { return { ...prev, [field]: value }; });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.nama || !form.email || !form.password) {
      setError('Semua field wajib diisi.');
      return;
    }

    if (form.password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      await register({ nama: form.nama, email: form.email, password: form.password });
      setSuccess('Registrasi berhasil! Silakan login.');
      setTimeout(function () {
        navigate('/login');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Registrasi gagal.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">🎫</div>
          <h1>Daftar Akun</h1>
          <p>Buat akun untuk menggunakan IT Helpdesk</p>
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

          {success && (
            <div style={{
              background: 'var(--color-status-selesai-bg)',
              color: 'var(--color-status-selesai)',
              padding: 'var(--space-sm) var(--space-md)',
              borderRadius: 'var(--radius-md)',
              textAlign: 'center',
              fontSize: '0.875rem',
            }}>
              {success}
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="register-nama">Nama Lengkap</label>
            <input
              id="register-nama"
              type="text"
              className="form-input"
              placeholder="Nama lengkap"
              value={form.nama}
              onChange={function (e) { handleChange('nama', e.target.value); }}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-email">Email</label>
            <input
              id="register-email"
              type="email"
              className="form-input"
              placeholder="nama@company.com"
              value={form.email}
              onChange={function (e) { handleChange('email', e.target.value); }}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              className="form-input"
              placeholder="Minimal 6 karakter"
              value={form.password}
              onChange={function (e) { handleChange('password', e.target.value); }}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="register-confirm">Konfirmasi Password</label>
            <input
              id="register-confirm"
              type="password"
              className="form-input"
              placeholder="Ulangi password"
              value={form.confirmPassword}
              onChange={function (e) { handleChange('confirmPassword', e.target.value); }}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
            {loading ? (
              <><span className="loading-spinner" /> Mendaftar...</>
            ) : (
              'Daftar'
            )}
          </button>
        </form>

        <div className="login-footer">
          Sudah punya akun? <Link to="/login">Masuk di sini</Link>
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
