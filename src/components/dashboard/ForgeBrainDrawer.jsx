import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Sparkles } from 'lucide-react';
import { parseJsonSafe } from '../../utils/safeJson';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const QUICK_PROMPTS = [
  'Adjust my daily macros',
  'Alternative exercise for shoulder pain',
  'Pre-workout meal idea',
];

export default function ForgeBrainDrawer({ isOpen, onClose, profile, token }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `ForgeBrain online. Calibrated for ${profile?.name || 'Athlete'} (${profile?.goal || 'hypertrophy'}, ${profile?.weightKg || 78}kg, ${profile?.dietType === 'veg' ? 'Veg' : 'Non-Veg'}). What should we optimize today?`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const sendMessage = async (text) => {
    const trimmed = (text || input).trim();
    if (!trimmed || loading) return;

    const userMsg = { role: 'user', content: trimmed };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          message: trimmed,
          history: nextMessages.slice(-8),
          userProfile: {
            name: profile?.name,
            goal: profile?.goal,
            weightKg: profile?.weightKg,
            restingHr: profile?.restingHr,
            dietType: profile?.dietType,
            daysPerWeek: profile?.daysPerWeek,
            sleepTarget: profile?.sleepTarget,
          },
        }),
      });

      const data = await parseJsonSafe(res);
      if (!res.ok) {
        throw new Error(data.error || 'ForgeBrain request failed.');
      }

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply || 'No response received from ForgeBrain.' },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Connection error: ${err.message}. Ensure the backend is running on port 5000.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 110,
              background: 'rgba(0, 0, 0, 0.2)',
              backdropFilter: 'none',
            }}
          />

          {/* Slide-over Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'fixed',
              top: 0,
              right: 0,
              bottom: 0,
              width: '100%',
              maxWidth: '28rem',
              zIndex: 115,
              pointerEvents: 'auto',
              background: 'var(--bg-primary)',
              borderLeft: '1px solid rgba(255, 255, 255, 0.12)',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.65)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: '20px 24px',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={15} style={{ color: 'var(--accent-emerald-text)' }} />
                  <span className="label-kicker">FORGEBRAIN AI COACH</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }} className="font-mono">
                  GEMINI 2.5 FLASH • {profile?.dietType === 'veg' ? 'VEG' : 'NON-VEG'} CONTEXT
                </div>
              </div>

              <button
                onClick={onClose}
                aria-label="Close ForgeBrain drawer"
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '50%',
                  background: 'var(--bg-card)',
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
            </div>

            {/* Messages */}
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '20px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              {messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={idx}
                    style={{
                      alignSelf: isUser ? 'flex-end' : 'flex-start',
                      maxWidth: '86%',
                      padding: '12px 16px',
                      borderRadius: '16px',
                      background: isUser ? '#00E676' : 'var(--bg-card)',
                      color: isUser ? '#000000' : 'var(--text-primary)',
                      border: isUser ? 'none' : '1px solid var(--border-subtle)',
                      fontSize: '0.88rem',
                      lineHeight: 1.55,
                      fontWeight: isUser ? 600 : 400,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {msg.content}
                  </div>
                );
              })}

              {loading && (
                <div
                  style={{
                    alignSelf: 'flex-start',
                    padding: '10px 14px',
                    borderRadius: '14px',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.82rem',
                    color: 'var(--text-muted)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                  className="font-mono"
                >
                  <span style={{ display: 'inline-flex', gap: '4px', alignItems: 'center' }}>
                    {[0, 1, 2].map((dot) => (
                      <motion.span
                        key={dot}
                        animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: dot * 0.16 }}
                        style={{
                          width: '5px',
                          height: '5px',
                          borderRadius: '50%',
                          background: '#00E676',
                          display: 'inline-block',
                        }}
                      />
                    ))}
                  </span>
                  <span>Synthesizing protocol...</span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Quick Prompts */}
            <div style={{ padding: '0 24px 12px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  style={{
                    fontSize: '0.74rem',
                    padding: '6px 11px',
                    borderRadius: '9999px',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                  }}
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              style={{
                padding: '16px 24px 20px',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                gap: '10px',
              }}
            >
              <input
                type="text"
                placeholder="Ask ForgeBrain about training or diet..."
                className="input-dark"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                style={{ padding: '12px 14px' }}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: '#00E676',
                  border: 'none',
                  color: '#000000',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  flexShrink: 0,
                  opacity: loading || !input.trim() ? 0.5 : 1,
                }}
              >
                <Send size={16} />
              </button>
            </form>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
