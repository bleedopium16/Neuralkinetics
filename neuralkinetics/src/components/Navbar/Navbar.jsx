import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut } from 'lucide-react';
import Logo from '../Logo/Logo.jsx';
import { navbarMotion, EASE } from '../../animations/variants.js';
import { useAuth } from '../../context/AuthContext.jsx';
import './Navbar.css';

/** 4-dot grid icon used in the workspace launcher / account button. */
function GridDots() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none"
      xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="2.5" cy="2.5" r="1.5" fill="#ffffff" />
      <circle cx="7.5" cy="2.5" r="1.5" fill="#ffffff" />
      <circle cx="2.5" cy="7.5" r="1.5" fill="#ffffff" />
      <circle cx="7.5" cy="7.5" r="1.5" fill="#ffffff" />
    </svg>
  );
}

/** First name only, for the "Welcome, X" greeting. */
function firstName(name) {
  return name?.trim().split(' ')[0] || '';
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const { user, openAuth, logout } = useAuth();

  // Dropdown open/close for the logged-in account menu.
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the account dropdown when clicking outside it.
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onClick);
    return () => window.removeEventListener('mousedown', onClick);
  }, [menuOpen]);

  // Close the dropdown if the user logs out.
  useEffect(() => {
    if (!user) setMenuOpen(false);
  }, [user]);

  useEffect(() => {
    if (!menuOpen) setConfirmingLogout(false);
  }, [menuOpen]);

  return (
    <motion.nav
      className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}
      {...navbarMotion}
    >
      <div className="navbar__inner">
        <div className="navbar__left">
          <Logo />

          <div className="nav-info" aria-hidden="true">
            <span className="nav-info__dot" />
            <span className="nav-info__text">3 AI Workspaces</span>
          </div>
        </div>

        <div className="navbar__right">
          {user ? (
            /* --- Logged in: account pill + dropdown --- */
            <div className="account" ref={menuRef}>
              <div className="launch-pill">
                <button
                  className="launch-pill__circle"
                  type="button"
                  aria-label="Account menu"
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen((o) => !o)}
                >
                  <GridDots />
                </button>
                <span className="launch-pill__label">
                  Welcome, {firstName(user.name)}
                </span>
              </div>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    className="account__menu"
                    initial={{ y: -8, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -8, opacity: 0 }}
                    transition={{ duration: 0.2, ease: EASE }}
                  >
                    <div className="account__info">
                      <span className="account__name">{user.name}</span>
                      <span className="account__email">{user.email}</span>
                    </div>
                    <div className="account__divider" />
                    {confirmingLogout ? (
                      <div className="account__confirm">
                        <span className="account__confirm-text">Log out?</span>
                        <div className="account__confirm-actions">
                          <button className="account__confirm-yes" onClick={logout}>Yes, log out</button>
                          <button className="account__confirm-no" onClick={() => setConfirmingLogout(false)}>Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <button
                        className="account__logout"
                        type="button"
                        onClick={() => setConfirmingLogout(true)}
                      >
                        <LogOut size={14} strokeWidth={2} aria-hidden="true" />
                        Log out
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            /* --- Logged out: login / signup --- */
            <button className="login-btn" type="button" onClick={openAuth}>
              Login / Signup
            </button>
          )}
        </div>
      </div>
    </motion.nav>
  );
}
