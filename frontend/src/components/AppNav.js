import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import MumfitLogo from './MumfitLogo';
import './AppNav.css';

const NAV_LINKS = [
  { to: '/trackExercise', label: 'Log Activity' },
  { to: '/statistics', label: 'Statistics' },
  { to: '/journal', label: 'Weekly Journal' },
  { to: '/bmi', label: 'BMI & Nutrition' },
];

const linkClass = ({ isActive }) =>
  'app-nav__link' + (isActive ? ' app-nav__link--active' : '');

const ProfileIcon = () => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M12 12.5a4.25 4.25 0 1 0 0-8.5 4.25 4.25 0 0 0 0 8.5Zm0 1.75c-3.18 0-9.5 1.6-9.5 4.75V21h19v-2c0-3.15-6.32-4.75-9.5-4.75Z"
      fill="#E942A2"
    />
  </svg>
);

const AppNav = ({ onLogout, currentUser = '' }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    setMenuOpen(false);
    if (typeof onLogout === 'function') {
      onLogout();
    }
  };

  const initial = (currentUser || '').trim().charAt(0).toUpperCase();

  return (
    <header className="app-nav">
      <div className="app-nav__inner">
        <NavLink to="/trackExercise" className="app-nav__brand" aria-label="Mumfit home">
          <MumfitLogo variant="full" size="md" color="white" />
        </NavLink>

        <nav className="app-nav__links" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass} end={false}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="app-nav__right">
          <button type="button" className="app-nav__logout" onClick={handleLogout}>
            Logout
          </button>
          <NavLink to="/profile" className="app-nav__avatar" aria-label="View profile">
            {initial ? (
              <span className="app-nav__avatar-initial">{initial}</span>
            ) : (
              <ProfileIcon />
            )}
          </NavLink>
          <button
            type="button"
            className="app-nav__toggle"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="app-nav-mobile-panel"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="app-nav__toggle-bar" />
            <span className="app-nav__toggle-bar" />
            <span className="app-nav__toggle-bar" />
          </button>
        </div>
      </div>

      <div
        id="app-nav-mobile-panel"
        className={'app-nav__panel' + (menuOpen ? ' app-nav__panel--open' : '')}
        hidden={!menuOpen}
      >
        {NAV_LINKS.map((link) => (
          <NavLink key={link.to} to={link.to} className={linkClass} end={false}>
            {link.label}
          </NavLink>
        ))}
        <button type="button" className="app-nav__panel-logout" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
};

export default AppNav;
