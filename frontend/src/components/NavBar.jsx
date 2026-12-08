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
          <span className="brand-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
              <path d="m3.3 7 8.7 5 8.7-5" />
              <path d="M12 22V12" />
            </svg>
          </span>
          <span>SwiftParcel</span>
          <span className="brand-badge">Courier</span>
        </Link>

        <nav className="nav-links">
          {!token ? (
            <Link to="/" className="nav-signin-pill">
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
