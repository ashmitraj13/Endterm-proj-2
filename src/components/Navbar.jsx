// Navbar — Top navigation with links, theme toggle, and user info
// Demonstrates component composition, conditional rendering, context usage
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  // Don't show navbar on login/signup pages
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup';
  if (isAuthPage) return null;

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  // Check if a nav link is active
  const isActive = (path) => location.pathname === path;

  // Get user initials for avatar
  const getInitials = () => {
    if (!user?.email) return '?';
    return user.email.charAt(0).toUpperCase();
  };

  return (
    <>
      {/* Desktop Navbar */}
      <nav className="navbar" id="main-navbar">
        <Link to="/" className="navbar-brand">
          <span>🎬</span> CineVault
        </Link>

        {user && (
          <div className="navbar-links">
            <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
              Discover
            </Link>
            <Link to="/watchlist" className={`nav-link ${isActive('/watchlist') ? 'active' : ''}`}>
              Watchlist
            </Link>
            <Link to="/analytics" className={`nav-link ${isActive('/analytics') ? 'active' : ''}`}>
              Analytics
            </Link>
          </div>
        )}

        <div className="navbar-actions">
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

          {user && (
            <>
              <div className="nav-user-info">
                <div className="nav-avatar">{getInitials()}</div>
                <span className="nav-user-email">{user.email}</span>
              </div>
              <button className="btn-logout" onClick={handleLogout} id="logout-btn">
                Logout
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Mobile Bottom Nav */}
      {user && (
        <nav className="mobile-nav" id="mobile-navbar">
          <Link to="/" className={`mobile-nav-link ${isActive('/') ? 'active' : ''}`}>
            <span className="mobile-nav-icon">🏠</span>
            Discover
          </Link>
          <Link to="/watchlist" className={`mobile-nav-link ${isActive('/watchlist') ? 'active' : ''}`}>
            <span className="mobile-nav-icon">📋</span>
            Watchlist
          </Link>
          <Link to="/analytics" className={`mobile-nav-link ${isActive('/analytics') ? 'active' : ''}`}>
            <span className="mobile-nav-icon">📊</span>
            Analytics
          </Link>
          <button
            className={`mobile-nav-link`}
            onClick={handleLogout}
            style={{ background: 'none', border: 'none' }}
          >
            <span className="mobile-nav-icon">🚪</span>
            Logout
          </button>
        </nav>
      )}
    </>
  );
}

export default Navbar;
