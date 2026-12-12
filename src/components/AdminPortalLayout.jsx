import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LockKeyhole, LogOut, ShieldCheck } from 'lucide-react';

export default function AdminPortalLayout({ children }) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/admin/login');
  }

  return (
    <div className="admin-portal">
      <header className="admin-topbar">
        <div className="admin-topbar-inner">
          <Link to="/" className="admin-brand">
            <span className="admin-brand-icon">
              <ShieldCheck size={19} />
            </span>
            <span>
              <strong>GreenConnect</strong>
              <small>ADMIN CONSOLE</small>
            </span>
          </Link>
          <div className="admin-topbar-actions">
            {isAuthenticated ? (
              <>
                <span className="admin-account-label">{user?.email}</span>
                <button type="button" className="admin-logout" onClick={handleLogout}>
                  <LogOut size={15} />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/admin/login" className="admin-top-link">
                  Sign in
                </Link>
                <Link to="/admin/register" className="admin-top-register">
                  Request access
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="admin-portal-main">
        {children}
      </main>
      <div className="admin-security-note">
        <LockKeyhole size={13} />
        <span>Restricted access · Administrator privileges are role-protected</span>
      </div>
    </div>
  );
}
