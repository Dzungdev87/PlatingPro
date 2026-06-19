'use client';
import { useState, useMemo } from 'react';
import styles from './ProductionTable.module.css';
import { LINE_COLORS } from '@/lib/sheetConfig';

const PAGE_SIZE = 50;

const COL_DEFS = [
  { key: 'no',         label: 'No',         sortable: true },
  { key: 'date',       label: 'Day',         sortable: true },
  { key: 'supervisor', label: 'Supervisor',  sortable: true },
  { key: 'model',      label: 'Model',       sortable: true },
  { key: 'quantity',   label: 'Qty (pcs)',   sortable: true },
  { key: 'line',       label: 'Line',        sortable: true },
  { key: 'totalNG',    label: 'Total NG',    sortable: true },
];

export default function ProductionTable({ data = [] }) {
  const [search, setSearch]     = useState('');
  const [sortKey, setSortKey]   = useState('no');
  const [sortDir, setSortDir]   = useState('asc');
  const [page, setPage]         = useState(1);

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
    setPage(1);
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return data.filter(r =>
      !q ||
      r.model.toLowerCase().includes(q) ||
      r.supervisor.toLowerCase().includes(q) ||
      r.line.toLowerCase().includes(q) ||
      String(r.date).includes(q)
    );
  }, [data, search]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const va = a[sortKey]; const vb = b[sortKey];
      if (typeof va === 'number') return sortDir === 'asc' ? va - vb : vb - va;
      return sortDir === 'asc'
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va));
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const paged = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const SortIcon = ({ col }) => {
    if (sortKey !== col) return <span className={styles.sortIcon}>↕</span>;
    return <span className={`${styles.sortIcon} ${styles.sortActive}`}>{sortDir === 'asc' ? '↑' : '↓'}</span>;
  };

  const lineStyle = (line) => {
    const color = LINE_COLORS[line] || '#8b9bb4';
    return { background: color + '22', color, border: `1px solid ${color}55` };
  };

  return (
    <div>
      <div className={styles.searchRow}>
        <input
          className={styles.searchInput}
          placeholder="🔍 Search model, supervisor, line..."
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
        />
        <span className={styles.count}>{filtered.length} records</span>
      </div>

      <div className={styles.wrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              {COL_DEFS.map(col => (
                <th key={col.key} onClick={() => col.sortable && toggleSort(col.key)}>
                  {col.label}{col.sortable && <SortIcon col={col.key} />}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map((row, i) => (
              <tr key={i} className={row.totalNG > 0 ? styles.rowNG : ''}>
                <td>{row.no}</td>
                <td>{row.date}</td>
                <td>{row.supervisor}</td>
                <td><strong>{row.model}</strong></td>
                <td>{row.quantity.toLocaleString('vi-VN')}</td>
                <td>
                  <span className={styles.lineBadge} style={lineStyle(row.line)}>
                    {row.line}
                  </span>
                </td>
                <td>
                  {row.totalNG > 0
                    ? <span className={styles.ngBadge}>⚠ {row.totalNG.toLocaleString('vi-VN')}</span>
                    : <span style={{ color: 'var(--text-muted)' }}>—</span>
                  }
                </td>
              </tr>
            ))}
            {paged.length === 0 && (
              <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 24 }}>No records</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.pagination}>
        <span>Page {page} of {totalPages}</span>
        <div className={styles.pageButtons}>
          <button className={styles.pageBtn} onClick={() => setPage(1)} disabled={page === 1}>«</button>
          <button className={styles.pageBtn} onClick={() => setPage(p => p - 1)} disabled={page === 1}>‹</button>
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
            return (
              <button
                key={p}
                className={`${styles.pageBtn} ${p === page ? styles.pageBtnActive : ''}`}
                onClick={() => setPage(p)}
              >{p}</button>
            );
          })}
          <button className={styles.pageBtn} onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>›</button>
          <button className={styles.pageBtn} onClick={() => setPage(totalPages)} disabled={page === totalPages}>»</button>
        </div>
      </div>
    </div>
  );
}
