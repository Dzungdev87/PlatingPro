'use client';
import { useEffect, useRef } from 'react';
import styles from './KPICard.module.css';

function formatNumber(num) {
  if (num === undefined || num === null) return '—';
  return Number(num).toLocaleString('vi-VN');
}

export default function KPICard({ icon, label, value, sub, colorVariant = 'cyan', unit = '' }) {
  const valueRef = useRef(null);

  useEffect(() => {
    if (!valueRef.current) return;
    const target = parseFloat(String(value).replace(/[^0-9.]/g, '')) || 0;
    const isFloat = String(value).includes('.');
    let start = 0;
    const duration = 600;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (target - start) * eased;

      if (valueRef.current) {
        valueRef.current.textContent = isFloat
          ? current.toFixed(2) + (unit ? ` ${unit}` : '')
          : formatNumber(Math.round(current)) + (unit ? ` ${unit}` : '');
      }

      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [value, unit]);

  return (
    <div className={`glass-card fade-in ${styles.card} ${styles[colorVariant]}`}>
      <div className={styles.iconRow}>
        <div className={styles.icon}>{icon}</div>
      </div>
      <div ref={valueRef} className={styles.value}>
        {typeof value === 'number' ? formatNumber(value) + (unit ? ` ${unit}` : '') : value}
      </div>
      <div className={styles.label}>{label}</div>
      {sub && <div className={styles.sub}>{sub}</div>}
      <div className={styles.glow} />
    </div>
  );
}
