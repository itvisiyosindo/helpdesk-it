import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/constants';

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <>
      <div
        className={'sidebar-overlay' + (isOpen ? ' show' : '')}
        onClick={onClose}
      />
      <aside className={'sidebar' + (isOpen ? ' open' : '')}>
        <div className="sidebar-header">
          <div className="sidebar-logo">🎫</div>
          <div className="sidebar-brand">
            IT Helpdesk
            <small>Sistem Pengaduan</small>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-nav-label">Menu</div>

          {isAdmin ? (
            <>
              <NavLink
                to="/admin/dashboard"
                className={function ({ isActive }) { return 'sidebar-link' + (isActive ? ' active' : ''); }}
                onClick={onClose}
              >
                <span className="link-icon">📊</span>
                Dashboard
              </NavLink>
            </>
          ) : (
            <>
              <NavLink
                to="/dashboard"
                className={function ({ isActive }) { return 'sidebar-link' + (isActive ? ' active' : ''); }}
                onClick={onClose}
              >
                <span className="link-icon">📋</span>
                Tiket Saya
              </NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {getInitials(user?.nama)}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.nama}</div>
              <div className="sidebar-user-role">{user?.role}</div>
            </div>
          </div>
          <button
            className="btn btn-ghost w-full mt-md"
            onClick={handleLogout}
            style={{ justifyContent: 'flex-start' }}
          >
            <span>🚪</span> Keluar
          </button>
          <div className="sidebar-creator" style={{
            fontSize: '0.7rem',
            textAlign: 'center',
            color: 'var(--color-text-muted)',
            marginTop: '1rem',
            borderTop: '1px dashed var(--color-border)',
            paddingTop: '0.5rem'
          }}>
            Dibuat oleh:<br />
            <strong>Bintang Fauzan Dyan</strong><br />
            <span style={{ fontSize: '0.65rem' }}>bintangfauzan1000@gmail.com</span>
          </div>
        </div>
      </aside>
    </>
  );
}
