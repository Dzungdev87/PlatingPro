'use client';
import { useState, useEffect, useCallback, useMemo } from 'react';
import styles from './Dashboard.module.css';
import { MONTHS, REFRESH_INTERVAL_MS } from '@/lib/sheetConfig';
import {
  applyFilters, getKPIs, getQuantityByDayAndSupervisor,
  getQuantityByModel, getQuantityByLine, getNGSummary, getUniqueModels,
} from '@/lib/dataUtils';

import FilterBar from './FilterBar';
import KPICard from './KPICard';
import DailyChart from './DailyChart';
import ModelChart from './ModelChart';
import LineChart from './LineChart';
import NGChart from './NGChart';
import ProductionTable from './ProductionTable';

// Default to current month or June 2026
const defaultMonth = MONTHS[MONTHS.length - 1].gid;

const defaultFilters = {
  selectedMonth: defaultMonth,
  supervisor: 'All',
  lines: [],
  dateFrom: 1,
  dateTo: 31,
  model: '',
};

export default function Dashboard({ initialData = [], initialGid = defaultMonth }) {
  const [rawData, setRawData]       = useState(initialData);
  const [loading, setLoading]       = useState(initialData.length === 0);
  const [error, setError]           = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [filters, setFilters]       = useState({ ...defaultFilters, selectedMonth: initialGid });

  const fetchData = useCallback(async (gid, silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    setError(null);
    try {
      const res = await fetch(`/api/production?gid=${gid}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Fetch failed');
      setRawData(json.data || []);
      setLastUpdated(new Date());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Fetch when month changes
  useEffect(() => {
    fetchData(filters.selectedMonth);
  }, [filters.selectedMonth, fetchData]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const id = setInterval(() => fetchData(filters.selectedMonth, true), REFRESH_INTERVAL_MS);
    return () => clearInterval(id);
  }, [filters.selectedMonth, fetchData]);

  const handleFilterChange = (patch) => {
    setFilters(prev => ({ ...prev, ...patch }));
  };

  // Apply filters
  const filteredData = useMemo(() => {
    const f = {
      supervisor: filters.supervisor,
      models: filters.model ? [filters.model] : [],
      lines: filters.lines,
      dateFrom: filters.dateFrom,
      dateTo: filters.dateTo,
    };
    return applyFilters(rawData, f);
  }, [rawData, filters]);

  const kpis      = useMemo(() => getKPIs(filteredData), [filteredData]);
  const dailyData = useMemo(() => getQuantityByDayAndSupervisor(filteredData), [filteredData]);
  const modelData = useMemo(() => getQuantityByModel(filteredData, 15), [filteredData]);
  const lineData  = useMemo(() => getQuantityByLine(filteredData), [filteredData]);
  const ngData    = useMemo(() => getNGSummary(filteredData), [filteredData]);
  const allModels = useMemo(() => getUniqueModels(rawData), [rawData]);

  const currentMonth = MONTHS.find(m => m.gid === filters.selectedMonth);

  const handleManualRefresh = () => fetchData(filters.selectedMonth, true);

  const handleDayClick   = (day)   => handleFilterChange({ dateFrom: day, dateTo: day });
  const handleModelClick = (model) => handleFilterChange({ model });
  const handleLineClick  = (line)  => handleFilterChange({ lines: [line] });

  const formatTime = (d) => d ? d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';

  if (loading) {
    return (
      <div className={styles.dashboard}>
        <div className={styles.loadingBox}>
          <div className="spinner" />
          <span>Loading production data…</span>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.dashboard}>
      {/* ── Header ── */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.logo}>🏭</div>
          <div className={styles.titleBlock}>
            <h1 className={`${styles.title} gradient-text`}>Plating Production Control</h1>
            <div className={styles.subtitle}>{currentMonth?.label} — Live Dashboard</div>
          </div>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.liveInfo}>
            <span className="live-dot" />
            <span>Updated: {formatTime(lastUpdated)}</span>
          </div>
          <button
            className={styles.refreshBtn}
            onClick={handleManualRefresh}
            disabled={refreshing}
          >
            <span className={refreshing ? styles.spinning : ''}>⟳</span>
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* ── Filters ── */}
      <FilterBar filters={filters} onFilterChange={handleFilterChange} models={allModels} />

      {error && <div className={styles.errorBox}>⚠ {error}</div>}

      {/* ── KPI Strip ── */}
      <div className={styles.kpiStrip}>
        <KPICard icon="📦" label="Total Production" value={kpis.totalQty} unit="pcs" colorVariant="cyan" />
        <KPICard icon="⚠️" label="Total NG" value={kpis.totalNG} unit="pcs" colorVariant="rose" />
        <KPICard icon="📉" label="NG Rate" value={Number(kpis.ngRate)} unit="%" colorVariant="amber" />
        <KPICard icon="📅" label="Working Days" value={kpis.workingDays} colorVariant="green" />
        <KPICard icon="📊" label="Avg / Day" value={kpis.avgQtyPerDay} unit="pcs" colorVariant="violet" />
      </div>

      {/* ── Charts 2×2 ── */}
      <div className={styles.chartsGrid}>
        {/* Daily quantity */}
        <div className={`glass-card ${styles.chartCard}`}>
          <div className={styles.chartTitle}>
            <span className={styles.dot} style={{ background: 'var(--cyan)' }} />
            Daily Production Quantity
            <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-muted)' }}>click bar to filter day</span>
          </div>
          <div className={styles.chartBody}>
            <DailyChart dailyData={dailyData} onDayClick={handleDayClick} />
          </div>
        </div>

        {/* Model breakdown */}
        <div className={`glass-card ${styles.chartCard}`}>
          <div className={styles.chartTitle}>
            <span className={styles.dot} style={{ background: 'var(--violet)' }} />
            Top 15 Models by Quantity
            <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-muted)' }}>click to filter</span>
          </div>
          <div className={styles.chartBody}>
            <ModelChart modelData={modelData} onModelClick={handleModelClick} />
          </div>
        </div>

        {/* Line distribution */}
        <div className={`glass-card ${styles.chartCard}`}>
          <div className={styles.chartTitle}>
            <span className={styles.dot} style={{ background: 'var(--green)' }} />
            Line (Plating Type) Distribution
            <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--text-muted)' }}>click to filter</span>
          </div>
          <div className={styles.chartBody}>
            <LineChart lineData={lineData} onLineClick={handleLineClick} />
          </div>
        </div>

        {/* NG analysis */}
        <div className={`glass-card ${styles.chartCard}`}>
          <div className={styles.chartTitle}>
            <span className={styles.dot} style={{ background: 'var(--rose)' }} />
            NG Defect Analysis
          </div>
          <div className={styles.chartBody}>
            <NGChart ngData={ngData} />
          </div>
        </div>
      </div>

      {/* ── Production Log Table ── */}
      <div className={`glass-card ${styles.tableCard}`}>
        <div className={styles.tableHeader}>
          <h2 className={styles.tableTitle}>📋 Production Log</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {filteredData.length} / {rawData.length} records shown
          </span>
        </div>
        <ProductionTable data={filteredData} />
      </div>
    </div>
  );
}
