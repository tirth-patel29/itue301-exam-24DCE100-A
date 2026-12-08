import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to={token ? (role === 'admin' ? '/admin' : role === 'agent' ? '/agent' : '/my-parcels') : '/'}
          className="brand"
        >
          <span>SwiftParcel</span>
          <span className="brand-badge">Courier</span>
        </Link>

        <nav className="nav-links">
          {!token ? (
            <Link
              to="/"
              className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
            >
              Sign In
            </Link>
          ) : (
            <>
              {role === 'customer' && (
                <>
                  <Link
                    to="/book"
                    className={`nav-link ${location.pathname === '/book' ? 'active' : ''}`}
                  >
                    Book Parcel
                  </Link>
                  <Link
                    to="/my-parcels"
                    className={`nav-link ${location.pathname === '/my-parcels' ? 'active' : ''}`}
                  >
                    My Parcels
                  </Link>
                </>
              )}

              {role === 'agent' && (
                <Link
                  to="/agent"
                  className={`nav-link ${location.pathname === '/agent' ? 'active' : ''}`}
                >
                  Agent Panel
                </Link>
              )}

              {role === 'admin' && (
                <Link
                  to="/admin"
                  className={`nav-link ${location.pathname === '/admin' ? 'active' : ''}`}
                >
                  Admin Panel
                </Link>
              )}

              <span className="user-chip">
                {customer?.name || 'User'} ({role})
              </span>

              <button type="button" onClick={handleLogout} className="btn btn-outline">
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
