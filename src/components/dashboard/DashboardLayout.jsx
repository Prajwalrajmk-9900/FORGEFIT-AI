import React from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Dumbbell,
  Utensils,
  SlidersHorizontal,
  ArrowLeft,
  Sun,
  Moon,
  Sparkles,
  User,
} from 'lucide-react';
import ProfileMenu from '../common/ProfileMenu';

export default function DashboardLayout({
  activeTab,
  onSelectTab,
  profile,
  onRetakeAssessment,
  onBackToLanding,
  theme = 'dark',
  onToggleTheme,
  user,
  onOpenAuth,
  onLogout,
  onOpenCoach,
  children,
}) {
  const tabs = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'workout', label: 'ForgeTrain', icon: Dumbbell },
    { id: 'nutrition', label: 'ForgeFuel', icon: Utensils },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      {/* Top Navigation */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: 'var(--bg-header)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <div
          className="full-bleed-pad"
          style={{
            height: '68px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          {/* Left: Brand & Back */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button
              onClick={onBackToLanding}
              aria-label="Back to Landing"
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={15} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: '#00E676',
                }}
              />
              <span className="hide-mobile" style={{ fontWeight: 800, fontSize: '1rem', letterSpacing: '-0.03em' }}>
                FORGEFIT
              </span>
            </div>
          </div>

          {/* Center: Segmented Tab Switcher */}
          <nav
            style={{
              display: 'flex',
              alignItems: 'center',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '9999px',
              padding: '4px',
              gap: '4px',
            }}
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onSelectTab(tab.id)}
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    padding: '8px 14px',
                    borderRadius: '9999px',
                    border: 'none',
                    background: isActive ? '#00E676' : 'transparent',
                    color: isActive ? '#000000' : 'var(--text-secondary)',
                    fontWeight: isActive ? 700 : 500,
                    fontSize: '0.84rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: ForgeBrain Coach, Theme Toggle, Auth & Recalibrate */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={onOpenCoach}
              className="btn btn-emerald"
              style={{ padding: '8px 14px', fontSize: '0.8rem' }}
            >
              <Sparkles size={13} />
              <span>ForgeBrain</span>
            </button>

            <button
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              style={{
                width: '34px',
                height: '34px',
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
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            </button>

            {user ? (
              <ProfileMenu user={user} profile={profile} onLogout={onLogout} />
            ) : (
              <button
                onClick={onOpenAuth}
                className="btn btn-outline hide-mobile"
                style={{ padding: '8px 12px', fontSize: '0.8rem' }}
              >
                <User size={13} />
                <span>Sign In</span>
              </button>
            )}

            <button
              onClick={onRetakeAssessment}
              className="btn btn-outline hide-mobile"
              style={{ padding: '8px 12px', fontSize: '0.8rem' }}
              title="Recalibrate Assessment"
            >
              <SlidersHorizontal size={13} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="full-bleed-pad" style={{ paddingTop: '32px', paddingBottom: '64px' }}>
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
