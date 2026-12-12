import React from 'react';
import { ArrowRight, Activity, Sun, Moon, User } from 'lucide-react';
import ProfileMenu from './common/ProfileMenu';

export default function Navbar({
  onStartAssessment,
  onOpenDashboard,
  theme = 'dark',
  onToggleTheme,
  user,
  profile,
  onOpenAuth,
  onLogout,
}) {
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 50,
        width: '100%',
        background: 'var(--bg-header)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid var(--border-subtle)',
        transition: 'background-color 0.25s ease, border-color 0.25s ease',
      }}
    >
      <div
        className="full-bleed-pad"
        style={{
          height: '72px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Brand */}
        <a
          href="#"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            textDecoration: 'none',
            color: 'var(--text-primary)',
          }}
        >
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#00E676',
              display: 'inline-block',
            }}
          />
          <span
            style={{
              fontWeight: 900,
              fontSize: '1.1rem',
              letterSpacing: '-0.03em',
            }}
          >
            FORGEFIT
          </span>
          <span
            className="font-mono hide-mobile"
            style={{
              fontSize: '0.7rem',
              color: 'var(--text-muted)',
              letterSpacing: '0.08em',
              marginLeft: '4px',
            }}
          >
            OS 4.0
          </span>
        </a>

        {/* Minimal Nav Links */}
        <nav className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '36px' }}>
          <a
            href="#overview"
            style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', fontWeight: 500, textDecoration: 'none' }}
          >
            Telemetry
          </a>
          <a
            href="#training"
            style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', fontWeight: 500, textDecoration: 'none' }}
          >
            Training
          </a>
          <a
            href="#nutrition"
            style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', fontWeight: 500, textDecoration: 'none' }}
          >
            ForgeFuel
          </a>
        </nav>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {user ? (
            <ProfileMenu user={user} profile={profile} onLogout={onLogout} />
          ) : (
            <button
              onClick={onOpenAuth}
              className="btn btn-outline hide-mobile"
              style={{ padding: '9px 14px', fontSize: '0.82rem' }}
            >
              <User size={14} />
              <span>Sign In</span>
            </button>
          )}

          <button
            onClick={onOpenDashboard}
            className="btn btn-outline hide-mobile"
            style={{ padding: '9px 16px', fontSize: '0.84rem' }}
          >
            <Activity size={14} style={{ color: 'var(--accent-emerald-text)' }} />
            <span>Dashboard</span>
          </button>
          <button
            onClick={onStartAssessment}
            className="btn btn-emerald"
            style={{ padding: '9px 18px', fontSize: '0.84rem' }}
          >
            <span>Start Assessment</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </header>
  );
}
