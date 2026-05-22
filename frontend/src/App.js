import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Button, Modal, Toast, ToastContainer } from 'react-bootstrap';
import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import AppNav from './components/AppNav';
import TrackExercise from './components/trackExercise';
import Statistics from './components/statistics';
import Footer from './components/footer';
import Login from './components/login';
import Signup from './components/signup';
import Journal from './components/journal';
import Profile from './components/profile';
import BMIPage from './components/bmi/BMIPage';

const THEME_STORAGE_KEY = 'mumfit-theme';

const canUseMatchMedia = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function';

const getSystemPreferredTheme = () => {
  if (!canUseMatchMedia()) {
    return 'light';
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const getInitialTheme = () => {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme;
  }

  return getSystemPreferredTheme();
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState('');
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showLogoutToast, setShowLogoutToast] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const savedUsername = localStorage.getItem('username');

    if (token) {
      setIsLoggedIn(true);
      setCurrentUser(savedUsername || '');
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    if (!canUseMatchMedia()) {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleSystemThemeChange = (event) => {
      const persistedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (persistedTheme === 'light' || persistedTheme === 'dark') {
        return;
      }
      setTheme(event.matches ? 'dark' : 'light');
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);

    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange);
    };
  }, []);

  const handleLogoutRequest = () => {
    setShowLogoutModal(true);
  };

  const handleLogoutCancel = () => {
    setShowLogoutModal(false);
  };

  const handleLogoutConfirm = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
    setIsLoggedIn(false);
    setCurrentUser('');
    setShowLogoutModal(false);
    setShowLogoutToast(true);
  };

  const handleLogin = (username) => {
    setIsLoggedIn(true);
    setCurrentUser(username);
  };

  const handleThemeToggle = () => {
    setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'));
  };

  return (
    <div className="App">
      <Router>
        <AppNav
          isLoggedIn={isLoggedIn}
          onLogout={handleLogoutRequest}
          currentUser={currentUser}
          theme={theme}
          onThemeToggle={handleThemeToggle}
        />

        <Modal
          show={showLogoutModal}
          onHide={handleLogoutCancel}
          centered
          className="logout-modal"
          aria-labelledby="logout-confirmation-title"
          aria-describedby="logout-confirmation-description"
        >
          <Modal.Header closeButton className="logout-modal__header">
            <Modal.Title id="logout-confirmation-title" className="logout-modal__title">
              Log Out?
            </Modal.Title>
          </Modal.Header>
          <Modal.Body id="logout-confirmation-description" className="logout-modal__body">
            Are you sure you want to log out? Any unsaved changes may be lost.
          </Modal.Body>
          <Modal.Footer className="logout-modal__footer">
            <Button
              variant="outline-secondary"
              className="logout-modal__cancel"
              onClick={handleLogoutCancel}
            >
              Stay Logged In
            </Button>
            <Button
              variant="danger"
              className="logout-modal__confirm"
              onClick={handleLogoutConfirm}
              autoFocus
            >
              Log Out
            </Button>
          </Modal.Footer>
        </Modal>

        <ToastContainer position="top-center" className="logout-toast-container">
          <Toast
            show={showLogoutToast}
            onClose={() => setShowLogoutToast(false)}
            delay={3000}
            autohide
            className="logout-toast"
          >
            <Toast.Body className="logout-toast-body">Successfully logged out</Toast.Body>
          </Toast>
        </ToastContainer>

        <div className="componentContainer">
          <Routes>
            <Route path="/login" element={isLoggedIn ? <Navigate to="/" /> : <Login onLogin={handleLogin} />} />
            <Route
              path="/signup"
              element={
                isLoggedIn ? (
                  <Navigate to="/" />
                ) : (
                  <Signup
                    onSignup={(username) => {
                      setIsLoggedIn(true);
                      setCurrentUser(username);
                    }}
                  />
                )
              }
            />
            <Route path="/bmi" element={isLoggedIn ? <BMIPage currentUser={currentUser} /> : <Navigate to="/login" />} />
            <Route path="/profile" element={isLoggedIn ? <Profile currentUser={currentUser} /> : <Navigate to="/login" />} />
            <Route path="/trackExercise" element={isLoggedIn ? <TrackExercise currentUser={currentUser} /> : <Navigate to="/login" />} />
            <Route path="/statistics" element={isLoggedIn ? <Statistics currentUser={currentUser} /> : <Navigate to="/login" />} />
            <Route path="/journal" element={isLoggedIn ? <Journal currentUser={currentUser} /> : <Navigate to="/login" />} />
            <Route path="/" element={isLoggedIn ? <Navigate to="/trackExercise" /> : <Navigate to="/login" />} />
          </Routes>
        </div>
        <Footer />
      </Router>
    </div>
  );
}

export default App;
