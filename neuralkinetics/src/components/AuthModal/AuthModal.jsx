import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { EASE } from '../../animations/variants.js';
import './AuthModal.css';

export default function AuthModal() {
  const { authOpen, closeAuth, login, signup } = useAuth();

  // "mode" toggles the form between login and signup.
  const [mode, setMode] = useState('login');

  // One state object holds every field the user types.
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Reset the form each time the modal opens fresh.
  useEffect(() => {
    if (authOpen) {
      setForm({ name: '', email: '', password: '' });
      setError('');
      setMode('login');
    }
  }, [authOpen]);

  // Close on Escape + lock background scroll while open.
  useEffect(() => {
    if (!authOpen) return;
    const onKey = (e) => e.key === 'Escape' && closeAuth();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [authOpen, closeAuth]);

  // Updates one field as the user types. e.target.name matches the state key.
  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  // Basic validation, then call the right context function.
  const handleSubmit = async () => {
    const { name, email, password } = form;

    if (mode === 'signup' && name.trim().length < 2) {
      return setError('Please enter your name.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return setError('Please enter a valid email address.');
    }
    if (password.length < 6) {
      return setError('Password must be at least 6 characters.');
    }

    setSubmitting(true);
    const result =
      mode === 'signup'
        ? await signup({ name: name.trim(), email, password })
        : await login({ email, password });
    setSubmitting(false);

    if (!result.ok) setError(result.error);
  };

  const isSignup = mode === 'signup';

  return (
    <AnimatePresence>
      {authOpen && (
        <motion.div
          className="auth"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: EASE }}
          onClick={closeAuth}
          role="dialog"
          aria-modal="true"
          aria-label={isSignup ? 'Sign up' : 'Log in'}
        >
          <motion.div
            className="auth__card"
            initial={{ y: 24, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 24, scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="auth__close"
              type="button"
              onClick={closeAuth}
              aria-label="Close"
            >
              <X size={16} strokeWidth={2} aria-hidden="true" />
            </button>

            <h2 className="auth__title">
              {isSignup ? 'Create your workspace' : 'Welcome back'}
            </h2>
            <p className="auth__subtitle">
              {isSignup
                ? 'Sign up to launch NeuralKinetics.'
                : 'Log in to your NeuralKinetics workspace.'}
            </p>

            <div className="auth__fields">
              {isSignup && (
                <div className="auth__field">
                  <label className="auth__label" htmlFor="name">
                    Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    className="auth__input"
                    placeholder="Devang"
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                  />
                </div>
              )}

              <div className="auth__field">
                <label className="auth__label" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className="auth__input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
              </div>

              <div className="auth__field">
                <label className="auth__label" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  className="auth__input"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                />
              </div>

              {error && <p className="auth__error">{error}</p>}

              <button className="auth__submit" type="button" onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}
              </button>
            </div>

            <p className="auth__switch">
              {isSignup ? 'Already have an account?' : "Don't have an account?"}
              <button
                type="button"
                className="auth__switch-btn"
                onClick={() => {
                  setMode(isSignup ? 'login' : 'signup');
                  setError('');
                }}
              >
                {isSignup ? 'Log in' : 'Sign up'}
              </button>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
