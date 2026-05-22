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

const GUEST_LINKS = [
  { to: '/login', label: 'Login' },
  { to: '/signup', label: 'Sign Up' },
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

const SunIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
    <path d="M12 2V5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M12 19V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M2 12H5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M19 12H22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M4.93 4.93L7.05 7.05" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M16.95 16.95L19.07 19.07" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M16.95 7.05L19.07 4.93" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M4.93 19.07L7.05 16.95" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const MoonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
    <path
      d="M21 13.04A9 9 0 1 1 10.96 3C10.96 3 10.24 8.72 14.4 12.87C18.58 17.04 21 13.04 21 13.04Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

const AppNav = ({ onLogout, currentUser = '', isLoggedIn = false, theme = 'light', onThemeToggle }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    if (!isLoggedIn) {
      return;
    }

    setMenuOpen(false);
    if (typeof onLogout === 'function') {
      onLogout();
    }
  };

  const initial = (currentUser || '').trim().charAt(0).toUpperCase();
  const links = isLoggedIn ? NAV_LINKS : GUEST_LINKS;
  const themeToggleLabel = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <header className="app-nav">
      <div className="app-nav__inner">
        <NavLink to="/trackExercise" className="app-nav__brand" aria-label="Mumfit home">
          <MumfitLogo variant="full" size="md" color="white" />
        </NavLink>

        <nav className="app-nav__links" aria-label="Primary">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass} end={false}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="app-nav__right">
          {isLoggedIn && (
            <button type="button" className="app-nav__logout" onClick={handleLogout}>
              Logout
            </button>
          )}
          {isLoggedIn && (
            <NavLink to="/profile" className="app-nav__avatar" aria-label="View profile">
              {initial ? (
                <span className="app-nav__avatar-initial">{initial}</span>
              ) : (
                <ProfileIcon />
              )}
            </NavLink>
          )}
          <button
            type="button"
            className="app-nav__theme-toggle"
            aria-label={themeToggleLabel}
            title={themeToggleLabel}
            onClick={onThemeToggle}
            aria-pressed={theme === 'dark'}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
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
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} className={linkClass} end={false}>
            {link.label}
          </NavLink>
        ))}
        {isLoggedIn && (
          <button type="button" className="app-nav__panel-logout" onClick={handleLogout}>
            Logout
          </button>
        )}
      </div>
    </header>
  );
};

export default AppNav;
