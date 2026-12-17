import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, ArrowLeft, Lock } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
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
  const [socialProvider, setSocialProvider] = useState(null); // null | 'facebook' | 'instagram'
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

  // Verified Google OAuth 2.0 Handler (real Gmail verification via backend)
  const handleGoogleSuccess = async (credentialResponse) => {
    if (!credentialResponse?.credential) {
      setError('Google did not return a valid credential token.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          credential: credentialResponse.credential,
          profile: currentProfile,
          dailyProgress: currentProgress,
        }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.error || 'Google sign-in verification failed.');
      }

      const nextSaved = saveAccountToStorage({
        email: data.user.email,
        name: data.user.name,
        provider: 'google',
      });
      setSavedAccounts(nextSaved);
      localStorage.setItem('forgefit_token', data.token);
      localStorage.setItem('forgefit_user', JSON.stringify(data.user));
      onAuthSuccess(data.user, data.token);
      setSocialProvider(null);
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to verify Google sign-in.');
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
                      Email Address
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
                        background: 'rgba(255,