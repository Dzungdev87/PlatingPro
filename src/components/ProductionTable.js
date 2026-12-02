'use client';
import { useState, useMemo } from 'react';
import styles from './ProductionTable.module.css';
import { LINE_COLORS } from '@/lib/sheetConfig';

const PAGE_SIZE = 50;

export default function ProductionTable({
  data = [],
  lineColLabel = 'Line',
  tableState,
  onTableStateChange,
}) {
  const [localSearch, setLocalSearch] = useState('');
  const [localSortKey, setLocalSortKey] = useState('no');
  const [localSortDir, setLocalSortDir] = useState('asc');
  const [localPage, setLocalPage] = useState(1);

  const search  = tableState ? tableState.search  : localSearch;
  const sortKey = tableState ? tableState.sortKey : localSortKey;
  const sortDir = tableState ? tableState.sortDir : localSortDir;
  const page    = tableState ? tableState.page    : localPage;

  const updateTable = (patch) => {
    if (onTableStateChange) {
      onTableStateChange(patch);
    } else {
      if ('search' in patch)  setLocalSearch(patch.search);
      if ('sortKey' in patch) setLocalSortKey(patch.sortKey);
      if ('sortDir' in patch) setLocalSortDir(patch.sortDir);
      if ('page' in patch)    setLocalPage(patch.page);
    }
  };

  const colDefs = useMemo(() => [
    { key: 'no',         label: 'No',           sortable: true },
    { key: 'date',       label: 'Day',          sortable: true },
    { key: 'supervisor', label: 'Supervisor',   sortable: true },
    { key: 'model',      label: 'Model',        sortable: true },
    { key: 'quantity',   label: 'Qty (pcs)',    sortable: true },
    { key: 'line',       label: lineColLabel,   sortable: true },
    { key: 'totalNG',    label: 'Total NG',     sortable: true },
  ], [lineColLabel]);

  const toggleSort = (key) => {
    if (sortKey === key) {
      updateTable({ sortDir: sortDir === 'asc' ? 'desc' : 'asc', page: 1 });
    } else {
      updateTable({ sortKey: key, sortDir: 'asc', page: 1 });
    }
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
  const safePage = Math.min(page, totalPages);
  const paged = sorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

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
          placeholder={`🔍 Search model, supervisor, ${lineColLabel.toLowerCase()}...`}
          value={search}
          onChange={e => updateTable({ search: e.target.value, page: 1 })}
        />
        <span className={styles.count}>{filtered.length} records</span>
      </div>

      <div className={styles.wrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              {colDefs.map(col => (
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
        <span>Page {safePage} of {totalPages}</span>
        <div className={styles.pageButtons}>
          <button className={styles.pageBtn} onClick={() => updateTable({ page: 1 })} disabled={safePage === 1}>«</button>
          <button className={styles.pageBtn} onClick={() => updateTable({ page: safePage - 1 })} disabled={safePage === 1}>‹</button>
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            const p = Math.max(1, Math.min(safePage - 2, totalPages - 4)) + i;
            return (
              <button
                key={p}
                className={`${styles.pageBtn} ${p === safePage ? styles.pageBtnActive : ''}`}
                onClick={() => updateTable({ page: p })}
              >{p}</button>
            );
          })}
          <button className={styles.pageBtn} onClick={() => updateTable({ page: safePage + 1 })} disabled={safePage === totalPages}>›</button>
          <button className={styles.pageBtn} onClick={() => updateTable({ page: totalPages })} disabled={safePage === totalPages}>»</button>
        </div>
      </div>
    </div>
  );
}
