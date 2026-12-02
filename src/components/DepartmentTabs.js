'use client';
import { useState, useEffect } from 'react';
import styles from './DepartmentTabs.module.css';
import Dashboard, { useDepartmentState } from './Dashboard';
import { DEPARTMENTS } from '@/lib/sheetConfig';

export default function DepartmentTabs({ initialTab = 'plating', initialPayloads = {} }) {
  const [activeDept, setActiveDept] = useState(
    DEPARTMENTS[initialTab] ? initialTab : 'plating'
  );

  // Initialize two completely independent state containers so switching tabs
  // preserves each department's selected month, filters, table state, and data.
  const platingState = useDepartmentState('plating', initialPayloads.plating);
  const powderState  = useDepartmentState('powder', initialPayloads.powder);

  const states = {
    plating: platingState,
    powder: powderState,
  };

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get('tab');
      if (tab && DEPARTMENTS[tab]) {
        setActiveDept(tab);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const handleSelectTab = (deptId) => {
    setActiveDept(deptId);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('tab', deptId);
      window.history.replaceState({}, '', url.toString());
    } catch (_) {}
  };

  const getTabMeta = (deptState) => {
    const monthObj = deptState.months.find(m => m.gid === deptState.filters.selectedMonth);
    const totalQty = deptState.rawData.reduce((s, r) => s + r.quantity, 0);
    return {
      monthLabel: monthObj ? monthObj.label : '—',
      totalQty,
      recordsCount: deptState.rawData.length,
    };
  };

  return (
    <div className={styles.shell}>
      {/* ── Top Department Tab Bar ── */}
      <div className={styles.tabBarWrapper}>
        <div className={styles.tabBar} role="tablist" aria-label="Production Departments">
          {Object.values(DEPARTMENTS).map(dept => {
            const isActive = activeDept === dept.id;
            const deptState = states[dept.id];
            const meta = getTabMeta(deptState);

            return (
              <button
                key={dept.id}
                role="tab"
                aria-selected={isActive}
                className={`${styles.tabBtn} ${isActive ? styles.tabBtnActive : ''} ${dept.id === 'powder' ? styles.tabPowder : styles.tabPlating}`}
                onClick={() => handleSelectTab(dept.id)}
              >
                <span className={styles.tabIcon}>{dept.icon}</span>
                <span className={styles.tabText}>
                  <span className={styles.tabName}>{dept.shortLabel} Report</span>
                  <span className={styles.tabSub}>
                    {meta.monthLabel} • {meta.totalQty.toLocaleString('vi-VN')} pcs
                  </span>
                </span>
                {isActive && <span className={styles.activeBadge}>Active</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Active Department Independent Report ── */}
      <Dashboard
        key={activeDept}
        dept={activeDept}
        state={states[activeDept]}
      />
    </div>
  );
}
