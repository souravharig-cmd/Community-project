import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Leaf,
  Menu,
  X,
  LayoutDashboard,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/explore', label: 'Explore Energy' },
    { to: '/calculator', label: 'Energy Calculator' },
    { to: '/solar', label: 'Solar Estimator' },
    { to: '/schemes', label: 'Government Schemes' },
    { to: '/community', label: 'Community' },
  ];

  async function handleLogout() {
    await logout();
    setMobileOpen(false);
    navigate('/');
  }

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="brand" onClick={() => setMobileOpen(false)}>
            <span className="brand-mark" aria-hidden="true">
              <Leaf size={20} />
            </span>
            <span>GreenConnect</span>
          </Link>

          <nav className={`nav-links ${mobileOpen ? 'mobile-open' : ''}`} aria-label="Main navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}

            {isAuthenticated && (
              <NavLink
                to="/dashboard"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                Dashboard
              </NavLink>
            )}

            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                Admin
              </NavLink>
            )}
          </nav>

          <div className="nav-actions">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="btn btn-soft btn-sm"
                  onClick={() => setMobileOpen(false)}
                  title={user?.email}
                >
                  <LayoutDashboard size={15} />
                  <span>{user?.name?.split(' ')[0] || 'Dashboard'}</span>
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setMobileOpen(false)}
                    title="Admin Portal"
                  >
                    <ShieldCheck size={15} />
                    <span>Admin</span>
                  </Link>
                )}
                {!isAdmin && (
                  <Link
                    to="/admin/login"
                    className="btn btn-secondary btn-sm admin-entry-link"
                    onClick={() => setMobileOpen(false)}
                  >
                    <ShieldCheck size={15} />
                    <span>Admin Portal</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn btn-secondary btn-sm"
                  title="Sign out"
                >
                  <LogOut size={15} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/admin/login"
                  className="btn btn-secondary btn-sm admin-entry-link"
                  onClick={() => setMobileOpen(false)}
                >
                  <ShieldCheck size={15} />
                  <span>Admin Portal</span>
                </Link>
                <Link to="/login" className="btn btn-secondary btn-sm" onClick={() => setMobileOpen(false)}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setMobileOpen(false)}>
                  Register
                </Link>
              </>
            )}

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
