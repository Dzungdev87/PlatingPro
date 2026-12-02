'use client';
import styles from './FilterBar.module.css';
import { MONTHS, PLATING_LINES } from '@/lib/sheetConfig';

export default function FilterBar({
  filters,
  onFilterChange,
  models = [],
  months = MONTHS,
  supervisors = ['Đức', 'Cường'],
  availableLines = PLATING_LINES,
  lineGroupLabel = 'Line',
}) {
  const { selectedMonth, supervisor, lines, dateFrom, dateTo, model } = filters;
  const supOptions = ['All', ...supervisors];

  const toggleLine = (line) => {
    const next = lines.includes(line)
      ? lines.filter(l => l !== line)
      : [...lines, line];
    onFilterChange({ lines: next });
  };

  const reset = () => {
    onFilterChange({
      supervisor: 'All',
      lines: [],
      dateFrom: 1,
      dateTo: 31,
      model: '',
    });
  };

  return (
    <div className={styles.bar}>
      {/* Month */}
      <div className={styles.group}>
        <span className={styles.groupLabel}>Month</span>
        <select
          className={styles.select}
          value={selectedMonth}
          onChange={e => onFilterChange({ selectedMonth: e.target.value })}
        >
          {months.map(m => (
            <option key={m.gid} value={m.gid}>{m.label}</option>
          ))}
        </select>
      </div>

      {/* Supervisor */}
      <div className={styles.group}>
        <span className={styles.groupLabel}>Supervisor</span>
        <div className={styles.supToggle}>
          {supOptions.map(s => (
            <button
              key={s}
              className={`${styles.supBtn} ${supervisor === s ? styles.supBtnActive : ''}`}
              onClick={() => onFilterChange({ supervisor: s })}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Line / Coat Type */}
      <div className={styles.group}>
        <span className={styles.groupLabel}>{lineGroupLabel}</span>
        <div className={styles.checkboxGroup}>
          {availableLines.map(line => (
            <button
              key={line}
              className={`${styles.chip} ${lines.includes(line) ? styles.chipActive : ''}`}
              onClick={() => toggleLine(line)}
            >
              {line}
            </button>
          ))}
        </div>
      </div>

      {/* Model */}
      <div className={styles.group}>
        <span className={styles.groupLabel}>Model</span>
        <select
          className={styles.select}
          value={model}
          onChange={e => onFilterChange({ model: e.target.value })}
        >
          <option value="">All Models</option>
          {models.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      {/* Day range */}
      <div className={styles.group}>
        <span className={styles.groupLabel}>Day range</span>
        <div className={styles.dayRange}>
          <div className={styles.dayRangeRow}>
            <span>From</span>
            <input
              type="range" min={1} max={31}
              value={dateFrom}
              onChange={e => onFilterChange({ dateFrom: Number(e.target.value) })}
            />
            <span className={styles.dayVal}>{dateFrom}</span>
          </div>
          <div className={styles.dayRangeRow}>
            <span>To</span>
            <input
              type="range" min={1} max={31}
              value={dateTo}
              onChange={e => onFilterChange({ dateTo: Number(e.target.value) })}
            />
            <span className={styles.dayVal}>{dateTo}</span>
          </div>
        </div>
      </div>

      {/* Reset */}
      <button className={styles.resetBtn} onClick={reset}>↺ Reset</button>
    </div>
  );
}
