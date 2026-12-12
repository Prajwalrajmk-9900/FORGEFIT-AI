import React from 'react';
import { motion } from 'framer-motion';

/**
 * WHOOP-style SVG Metric Ring with smooth Framer Motion stroke animation.
 */
export function MetricRing({
  value = 0,
  max = 100,
  size = 132,
  strokeWidth = 10,
  color = '#00E676',
  trackColor = 'var(--ring-track)',
  label,
  unit = '%',
  sublabel,
  displayValue,
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(1, value / max));
  const targetOffset = circumference * (1 - pct);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px',
      }}
    >
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: targetOffset }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>

        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span
            className="font-mono tabular-nums"
            style={{
              fontSize: size >= 130 ? '1.65rem' : '1.25rem',
              fontWeight: 700,
              color: 'var(--text-primary)',
              lineHeight: 1,
              letterSpacing: '-0.03em',
            }}
          >
            {displayValue !== undefined ? displayValue : `${Math.round(value)}${unit}`}
          </span>
          {sublabel && (
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 600,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginTop: '4px',
              }}
            >
              {sublabel}
            </span>
          )}
        </div>
      </div>

      {label && (
        <span
          style={{
            fontSize: '0.8rem',
            fontWeight: 600,
            color: 'var(--text-secondary)',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}
        >
          {label}
        </span>
      )}
    </div>
  );
}

/**
 * Concentric WHOOP / Apple Fitness style triple ring summary for compact hero/overview cards.
 */
export function TripleMetricRings({
  recovery = 92,
  strain = 14.8,
  sleep = 88,
  size = 168,
}) {
  const rings = [
    { value: recovery, max: 100, color: '#00E676', radiusOffset: 0, stroke: 11 },
    { value: strain, max: 21, color: 'var(--text-primary)', radiusOffset: 16, stroke: 10 },
    { value: sleep, max: 100, color: 'var(--text-muted)', radiusOffset: 31, stroke: 9 },
  ];

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {rings.map((ring, idx) => {
          const r = (size - ring.stroke) / 2 - ring.radiusOffset;
          const circ = 2 * Math.PI * r;
          const pct = Math.max(0, Math.min(1, ring.value / ring.max));
          const offset = circ * (1 - pct);

          return (
            <g key={idx}>
              <circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke="var(--ring-track)"
                strokeWidth={ring.stroke}
              />
              <motion.circle
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={ring.color}
                strokeWidth={ring.stroke}
                strokeLinecap="round"
                strokeDasharray={circ}
                initial={{ strokeDashoffset: circ }}
                animate={{ strokeDashoffset: offset }}
                transition={{ duration: 1.2, delay: idx * 0.12, ease: [0.16, 1, 0.3, 1] }}
              />
            </g>
          );
        })}
      </svg>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span
          className="font-mono tabular-nums"
          style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--accent-emerald-text)', lineHeight: 1 }}
        >
          {recovery}%
        </span>
        <span
          style={{
            fontSize: '0.62rem',
            fontWeight: 600,
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            marginTop: '3px',
          }}
        >
          READY
        </span>
      </div>
    </div>
  );
}

export default MetricRing;
