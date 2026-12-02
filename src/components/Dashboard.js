'use client';
import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import styles from './Dashboard.module.css';
import { getDepartmentConfig, REFRESH_INTERVAL_MS } from '@/lib/sheetConfig';
import {
  applyFilters, getKPIs, getQuantityByDayAndSupervisor,
  getQuantityByModel, getQuantityByLine, getNGSummary,
  getUniqueModels, getUniqueSupervisors,
} from '@/lib/dataUtils';

import FilterBar from './FilterBar';
import KPICard from './KPICard';
import DailyChart from './DailyChart';
import ModelChart from './ModelChart';
import LineChart from './LineChart';
import NGChart from './NGChart';
import ProductionTable from './ProductionTable';

function createDefaultFilters(initialGid) {
  return {
    selectedMonth: initialGid,
    supervisor: 'All',
    lines: [],
    dateFrom: 1,
    dateTo: 31,
    model: '',
  };
}

/**
 * Independent state hook for a single department ('plating' | 'powder').
 */
export function useDepartmentState(dept, {
  initialData = [],
  initialGid,
  initialMonths,
  initialLoaded = false,
  initialFetchedAt = null,
} = {}) {
  const config = getDepartmentConfig(dept);
  const fallbackMonths = initialMonths && initialMonths.length > 0 ? initialMonths : config.fallbackMonths;
  const startGid = initialGid || fallbackMonths[fallbackMonths.length - 1].gid;

  const [months, setMonths]           = useState(fallbackMonths);
  const [rawData, setRawData]         = useState(initialData);
  const [loading, setLoading]         = useState(!initialLoaded && initialData.length === 0);
  const [error, setError]             = useState(null);
  const [lastUpdated, setLastUpdated] = useState(() => (initialFetchedAt ? new Date(initialFetchedAt) : null));
  const [refreshing, setRefreshing]   = useState(false);
  const [filters, setFilters]         = useState(() => createDefaultFilters(startGid));
  const [tableState, setTableState]   = useState({
    search: '',
    sortKey: 'no',
    sortDir: 'asc',
    page: 1,
  });

  const loadedGidRef = useRef(initialLoaded ? startGid : null);

  const fetchMonths = useCallback(async () => {
    try {
      const res = await fetch(`/api/months?dept=${dept}`);
      if (res.ok) {
        const json = await res.json();
        if (json.months && Array.isArray(json.months) && json.months.length > 0) {
          setMonths(json.months);
        }
      }
    } catch (e) {
      console.error(`Failed to refresh months (${dept}):`, e);
    }
  }, [dept]);

  const fetchData = useCallback(async (gid, silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    setError(null);
    try {
      const res = await fetch(`/api/production?dept=${dept}&gid=${gid}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Fetch failed');
      setRawData(json.data || []);
      loadedGidRef.current = gid;
      setLastUpdated(new Date());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [dept]);

  // Fetch when selectedMonth changes
  useEffect(() => {
    if (loadedGidRef.current === filters.selectedMonth) return;
    loadedGidRef.current = filters.selectedMonth;
    fetchData(filters.selectedMonth);
  }, [filters.selectedMonth, fetchData]);

  // Auto-refresh data and month list every 5 minutes
  useEffect(() => {
    const id = setInterval(() => {
      fetchMonths();
      fetchData(filters.selectedMonth, true);
    }, REFRESH_INTERVAL_MS);
    return () => clearInterval(id);
  }, [filters.selectedMonth, fetchData, fetchMonths]);

  const handleFilterChange = useCallback((patch) => {
    setFilters(prev => ({ ...prev, ...patch }));
    setTableState(prev => ({ ...prev, page: 1 }));
  }, []);

  const handleTableStateChange = useCallback((patch) => {
    setTableState(prev => ({ ...prev, ...patch }));
  }, []);

  const handleManualRefresh = useCallback(() => {
    fetchMonths();
    fetchData(filters.selectedMonth, true);
  }, [fetchMonths, fetchData, filters.selectedMonth]);

  return {
    dept,
    config,
    months,
    rawData,
    loading,
    error,
    lastUpdated,
    refreshing,
    filters,
    tableState,
    handleFilterChange,
    handleTableStateChange,
    handleManualRefresh,
  };
}

export default function Dashboard({
  dept = 'plating',
  state: externalState,
  initialData = [],
  initialGid,
  initialMonths,
  initialLoaded = false,
}) {
  // Allow standalone usage or controlled usage from DepartmentTabs
  const internalState = useDepartmentState(dept, {
    initialData,
    initialGid,
    initialMonths,
    initialLoaded: externalState ? true : initialLoaded,
  });

  const activeState = externalState || internalState;
  const {
    config,
    months,
    rawData,
    loading,
    error,
    lastUpdated,
    refreshing,
    filters,
    tableState,
    handleFilterChange,
    handleTableStateChange,
    handleManualRefresh,
  } = activeState;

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
  const ngData    = useMemo(() => getNGSummary(filteredData, config.ngCategories), [filteredData, config.ngCategories]);
  const allModels = useMemo(() => getUniqueModels(rawData), [rawData]);

  // Merge configured supervisors & lines with any dynamic ones discovered in rawData
  const availableSupervisors = useMemo(() => {
    const dataSups = getUniqueSupervisors(rawData);
    return Array.from(new Set([...config.supervisors, ...dataSups]));
  }, [config.supervisors, rawData]);

  const availableLines = useMemo(() => {
    const dataLines = Array.from(new Set(rawData.map(r => r.line).filter(Boolean)));
    return Array.from(new Set([...config.lines, ...dataLines]));
  }, [config.lines, rawData]);

  const currentMonth = months.find(m => m.gid === filters.selectedMonth)
    || config.fallbackMonths.find(m => m.gid === filters.selectedMonth);

  const handleDayClick   = (day)   => handleFilterChange({ dateFrom: day, dateTo: day });
  const handleModelClick = (model) => handleFilterChange({ model });
  const handleLineClick  = (line)  => handleFilterChange({ lines: [line] });

  const formatTime = (d) => d ? d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—';

  if (loading) {
    return (
      <div className={styles.dashboard}>
        <div className={styles.loadingBox}>
          <div className="spinner" />
          <span>Loading {config.shortLabel} production data…</span>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.dashboard}>
      {/* ── Header ── */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={`${styles.logo} ${dept === 'powder' ? styles.logoPowder : ''}`}>{config.icon}</div>
          <div className={styles.titleBlock}>
            <h1 className={`${styles.title} gradient-text`}>{config.title}</h1>
            <div className={styles.subtitle}>{currentMonth?.label || '—'} — Live Dashboard</div>
          </div>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.liveInfo}>
            <span className="live-dot" />
            <span suppressHydrationWarning>Updated: {formatTime(lastUpdated)}</span>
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
      <FilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        models={allModels}
        months={months}
        supervisors={availableSupervisors}
        availableLines={availableLines}
        lineGroupLabel={config.filterLineLabel}
      />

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

        {/* Line / Coat Type distribution */}
        <div className={`glass-card ${styles.chartCard}`}>
          <div className={styles.chartTitle}>
            <span className={styles.dot} style={{ background: 'var(--green)' }} />
            {config.chartLineTitle}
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
          <h2 className={styles.tableTitle}>📋 {config.shortLabel} Production Log</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {filteredData.length} / {rawData.length} records shown
          </span>
        </div>
        <ProductionTable
          data={filteredData}
          lineColLabel={config.tableLineLabel}
          tableState={tableState}
          onTableStateChange={handleTableStateChange}
        />
      </div>
    </div>
  );
}
