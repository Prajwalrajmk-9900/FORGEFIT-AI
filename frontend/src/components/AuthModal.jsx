import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, ArrowLeft, Lock } from 'lucide-react';
import { parseJsonSafe } from '../utils/safeJson';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const PROVIDER_META = {
  google: {
    label: 'Google',
    placeholder: 'you@gmail.com',
  },
  facebook: {
    label: 'Facebook',
    placeholder: 'you@example.com',
  },
  instagram: {
    label: 'Instagram',
    placeholder: 'you@example.com',
  },
};

function loadSavedAccounts() {
  try {
    const raw = localStorage.getItem('forgefit_saved_accounts');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAccountToStorage(account) {
  try {
    const existing = loadSavedAccounts().filter(
      (acc) => acc.email?.toLowerCase() !== account.email.toLowerCase()
    );
    const updated = [account, ...existing].slice(0, 5);
    localStorage.setItem('forgefit_saved_accounts', JSON.stringify(updated));
    return updated;
  } catch {
    return [account];
  }
}

export default function AuthModal({
  isOpen,
  onClose,
  onAuthSuccess,
  currentProfile,
  currentProgress,
}) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState(currentProfile?.name || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [socialProvider, setSocialProvider] = useState(null); // null | 'google' | 'facebook' | 'instagram'
  const [socialEmail, setSocialEmail] = useState('');
  const [socialName, setSocialName] = useState('');
  const [savedAccounts, setSavedAccounts] = useState(() => loadSavedAccounts());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSavedAccounts(loadSavedAccounts());
      setError('');
    } else {
      setSocialProvider(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint =
        mode === 'register'
          ? `${API_URL}/api/auth/register`
          : `${API_URL}/api/auth/login`;
      const payload =
        mode === 'register'
          ? {
              name: name.trim() || 'Athlete',
              email,
              password,
              profile: currentProfile,
              dailyProgress: currentProgress,
            }
          : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(
          data.error ||
            (res.status >= 500
              ? 'Backend server unavailable. Start it with "npm run dev:backend".'
              : 'Authentication failed.')
        );
      }
      if (!data.token || !data.user) {
        throw new Error('Unexpected empty response from authentication server.');
      }

      localStorage.setItem('forgefit_token', data.token);
      localStorage.setItem('forgefit_user', JSON.stringify(data.user));
      onAuthSuccess(data.user, data.token);
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to connect to authentication server.');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialAuth = async (provider, accountEmail, accountName) => {
    const trimmedEmail = (accountEmail || '').trim().toLowerCase();
    const trimmedName = (accountName || '').trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!trimmedName) {
      setError('Please enter your full name.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/oauth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider,
          email: trimmedEmail,
          name: trimmedName,
          profile: { ...currentProfile, name: trimmedName },
          dailyProgress: currentProgress,
        }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.error || 'Social sign-in failed.');
      }
      const nextSaved = saveAccountToStorage({
        email: data.user.email,
        name: data.user.name,
        provider,
      });
      setSavedAccounts(nextSaved);
      localStorage.setItem('forgefit_token', data.token);
      localStorage.setItem('forgefit_user', JSON.stringify(data.user));
      onAuthSuccess(data.user, data.token);
      setSocialProvider(null);
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to complete social sign-in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 120,
          background: 'rgba(0, 0, 0, 0.82)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 16 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="bento-card"
          style={{
            width: '100%',
            maxWidth: '440px',
            padding: '32px',
            position: 'relative',
          }}
        >
          <button
            onClick={onClose}
            aria-label="Close authentication modal"
            style={{
              position: 'absolute',
              top: '18px',
              right: '18px',
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              background: 'var(--bg-primary)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={15} />
          </button>

          <AnimatePresence mode="wait">
            {socialProvider ? (
              <motion.div
                key={`social-${socialProvider}`}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <Lock size={14} style={{ color: 'var(--accent-emerald-text)' }} />
                  <span className="label-kicker">
                    {PROVIDER_META[socialProvider]?.label.toUpperCase()} ACCOUNT
                  </span>
                </div>

                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '6px' }}>
                  Continue with {PROVIDER_META[socialProvider]?.label}
                </h2>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                  Choose a saved account or enter your email and name to sign in.
                </p>

                {savedAccounts.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '18px' }}>
                    <span
                      className="font-mono"
                      style={{ fontSize: '0.68rem', color: 'var(--text-muted)', letterSpacing: '0.08em' }}
                    >
                      SAVED ACCOUNTS
                    </span>
                    {savedAccounts.map((acc) => {
                      const initial = (acc.name || acc.email || 'A').charAt(0).toUpperCase();
                      return (
                        <button
                          key={acc.email}
                          type="button"
                          disabled={loading}
                          onClick={() => handleSocialAuth(socialProvider, acc.email, acc.name)}
                          className="bento-card-interactive"
                          style={{
                            width: '100%',
                            padding: '12px 14px',
                            borderRadius: '12px',
                            background: 'var(--bg-primary)',
                            border: '1px solid var(--border-subtle)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '12px',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            textAlign: 'left',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                            <span
                              style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '50%',
                                background: '#00E676',
                                color: '#000000',
                                fontWeight: 800,
                                fontSize: '0.82rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                              }}
                            >
                              {initial}
                            </span>
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)' }}>
                                {acc.name}
                              </div>
                              <div
                                style={{
                                  fontSize: '0.78rem',
                                  color: 'var(--text-secondary)',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {acc.email}
                              </div>
                            </div>
                          </div>
                          <ArrowRight size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                        </button>
                      );
                    })}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSocialAuth(socialProvider, socialEmail, socialName);
                  }}
                  style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
                >
                  <div>
                    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '6px' }}>
                      {socialProvider === 'google' ? 'Gmail / Email Address' : 'Email Address'}
                    </label>
                    <input
                      type="email"
                      required
                      autoFocus
                      placeholder={PROVIDER_META[socialProvider]?.placeholder || 'you@example.com'}
                      className="input-dark"
                      value={socialEmail}
                      onChange={(e) => setSocialEmail(e.target.value)}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Your full name"
                      className="input-dark"
                      value={socialName}
                      onChange={(e) => setSocialName(e.target.value)}
                    />
                  </div>

                  {error && (
                    <div
                      style={{
                        fontSize: '0.82rem',
                        color: '#FF5252',
                        background: 'rgba(255, 82, 82, 0.1)',
                        border: '1px solid rgba(255, 82, 82, 0.25)',
                        borderRadius: '10px',
                        padding: '10px 12px',
                      }}
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-emerald"
                    style={{ width: '100%', padding: '14px', marginTop: '4px', opacity: loading ? 0.7 : 1 }}
                  >
                    <span>{loading ? 'Connecting...' : 'Continue'}</span>
                    <ArrowRight size={16} />
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => {
                    setSocialProvider(null);
                    setError('');
                  }}
                  style={{
                    marginTop: '16px',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    fontSize: '0.82rem',
                    fontWeight: 500,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  <ArrowLeft size={14} />
                  <span>Back to Sign In</span>
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="standard-auth"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                  <Lock size={14} style={{ color: 'var(--accent-emerald-text)' }} />
                  <span className="label-kicker">FORGEFIT ACCOUNT</span>
                </div>

                <h2 style={{ fontSize: '1.55rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '6px' }}>
                  {mode === 'login' ? 'Welcome back.' : 'Create your athlete ID.'}
                </h2>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '22px' }}>
                  {mode === 'login'
                    ? 'Sign in to sync your assessment, workouts, and ForgeFuel progress.'
                    : 'Save your calibrated targets and daily progress across sessions.'}
                </p>

                {/* Segmented Mode Toggle */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    background: 'var(--bg-primary)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '9999px',
                    padding: '4px',
                    marginBottom: '20px',
                  }}
                >
                  {[
                    { id: 'login', label: 'Sign In' },
                    { id: 'register', label: 'Create Account' },
                  ].map((tab) => {
                    const active = mode === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setMode(tab.id);
                          setError('');
                        }}
                        style={{
                          padding: '8px',
                          borderRadius: '9999px',
                          border: 'none',
                          background: active ? '#00E676' : 'transparent',
                          color: active ? '#000000' : 'var(--text-secondary)',
                          fontWeight: active ? 700 : 500,
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                        }}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {mode === 'register' && (
                    <div>
                      <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '6px' }}>
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Alex Mercer"
                        className="input-dark"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                  )}

                  <div>
                    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="athlete@forgefit.ai"
                      className="input-dark"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '6px' }}>
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="Min. 6 characters"
                      className="input-dark"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>

                  {error && (
                    <div
                      style={{
                        fontSize: '0.82rem',
                        color: '#FF5252',
                        background: 'rgba(255, 82, 82, 0.1)',
                        border: '1px solid rgba(255, 82, 82, 0.25)',
                        borderRadius: '10px',
                        padding: '10px 12px',
                      }}
                    >
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-emerald"
                    style={{ width: '100%', padding: '14px', marginTop: '6px', opacity: loading ? 0.7 : 1 }}
                  >
                    <span>{loading ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                    <ArrowRight size={16} />
                  </button>
                </form>

                {/* Social OAuth Divider */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    margin: '20px 0 14px',
                  }}
                >
                  <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
                  <span
                    className="font-mono"
                    style={{
                      fontSize: '0.68rem',
                      letterSpacing: '0.1em',
                      color: 'var(--text-muted)',
                      fontWeight: 600,
                    }}
                  >
                    OR CONTINUE WITH
                  </span>
                  <div style={{ flex: 1, height: '1px', background: 'var(--border-subtle)' }} />
                </div>

                {/* 3-Column Social OAuth Row */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '10px' }}>
                  {[
                    {
                      id: 'google',
                      label: 'Google',
                      icon: (
                        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="#EA4335"
                            d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.5 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
                          />
                        </svg>
                      ),
                    },
                    {
                      id: 'facebook',
                      label: 'Facebook',
                      icon: (
                        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="#1877F2"
                            d="M22.7 12c0-5.9-4.8-10.7-10.7-10.7S1.3 6.1 1.3 12c0 5.3 3.9 9.7 9 10.5v-7.4H7.6V12h2.7V9.6c0-2.7 1.6-4.2 4-4.2 1.2 0 2.4.2 2.4.2v2.6h-1.3c-1.3 0-1.7.8-1.7 1.6V12h2.9l-.5 3.1h-2.4v7.4c5.1-.8 9-5.2 9-10.5z"
                          />
                        </svg>
                      ),
                    },
                    {
                      id: 'instagram',
                      label: 'Instagram',
                      icon: (
                        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                          <defs>
                            <linearGradient id="igGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#FD5949" />
                              <stop offset="50%" stopColor="#D6249F" />
                              <stop offset="100%" stopColor="#285AEB" />
                            </linearGradient>
                          </defs>
                          <path
                            fill="url(#igGrad)"
                            d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z"
                          />
                        </svg>
                      ),
                    },
                  ].map((social) => (
                    <button
                      key={social.id}
                      type="button"
                      disabled={loading}
                      onClick={() => {
                        setError('');
                        setSocialEmail('');
                        setSocialName('');
                        setSocialProvider(social.id);
                      }}
                      className="bento-card-interactive"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '7px',
                        padding: '11px 10px',
                        borderRadius: '12px',
                        background: '#161616',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        color: '#FFFFFF',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: loading ? 'not-allowed' : 'pointer',
                        opacity: loading ? 0.6 : 1,
                      }}
                    >
                      {social.icon}
                      <span>{social.label}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
