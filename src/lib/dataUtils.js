import { NG_CATEGORIES } from './sheetConfig';

/**
 * Apply all active filters to the raw records array.
 */
export function applyFilters(data, filters = {}) {
  let result = data;

  if (filters.supervisor && filters.supervisor !== 'All') {
    result = result.filter(r => r.supervisor === filters.supervisor);
  }

  if (filters.models && filters.models.length > 0) {
    const set = new Set(filters.models);
    result = result.filter(r => set.has(r.model));
  }

  if (filters.lines && filters.lines.length > 0) {
    const set = new Set(filters.lines);
    result = result.filter(r => set.has(r.line));
  }

  if (filters.dateFrom) {
    result = result.filter(r => r.date >= filters.dateFrom);
  }

  if (filters.dateTo) {
    result = result.filter(r => r.date <= filters.dateTo);
  }

  return result;
}

/**
 * Get KPI summary from filtered data.
 */
export function getKPIs(data) {
  const totalQty = data.reduce((s, r) => s + r.quantity, 0);
  const totalNG  = data.reduce((s, r) => s + r.totalNG, 0);
  const ngRate   = totalQty > 0 ? ((totalNG / totalQty) * 100).toFixed(2) : '0.00';
  const days     = new Set(data.map(r => r.date)).size;
  const avgQty   = days > 0 ? Math.round(totalQty / days) : 0;
  const uniqueModels = new Set(data.map(r => r.model)).size;

  return { totalQty, totalNG, ngRate, workingDays: days, avgQtyPerDay: avgQty, uniqueModels };
}

/**
 * Daily quantity, stacked by supervisor.
 * Returns { days: number[], supervisors: { [sup]: number[] } }
 */
export function getQuantityByDayAndSupervisor(data) {
  const daySet = new Set(data.map(r => r.date));
  const days   = Array.from(daySet).sort((a, b) => a - b);

  const supSet = new Set(data.map(r => r.supervisor || 'Other'));
  const supervisors = {};
  supSet.forEach(sup => { supervisors[sup] = new Array(days.length).fill(0); });

  data.forEach(r => {
    const idx = days.indexOf(r.date);
    const sup = r.supervisor || 'Other';
    if (!supervisors[sup]) supervisors[sup] = new Array(days.length).fill(0);
    supervisors[sup][idx] += r.quantity;
  });

  return { days, supervisors };
}

/**
 * Top N models by total quantity.
 * Returns [{ model, quantity }] sorted descending.
 */
export function getQuantityByModel(data, topN = 15) {
  const map = {};
  data.forEach(r => {
    map[r.model] = (map[r.model] || 0) + r.quantity;
  });
  return Object.entries(map)
    .map(([model, quantity]) => ({ model, quantity }))
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, topN);
}

/**
 * Quantity by line / coat type.
 * Returns [{ line, quantity, pct }]
 */
export function getQuantityByLine(data) {
  const map = {};
  data.forEach(r => {
    if (!r.line) return;
    map[r.line] = (map[r.line] || 0) + r.quantity;
  });
  const total = Object.values(map).reduce((s, v) => s + v, 0);
  return Object.entries(map)
    .map(([line, quantity]) => ({
      line,
      quantity,
      pct: total > 0 ? ((quantity / total) * 100).toFixed(1) : '0.0',
    }))
    .sort((a, b) => b.quantity - a.quantity);
}

/**
 * NG breakdown by category.
 * Aggregates dynamic NG keys from records, falling back to department categories.
 * Returns [{ key, label, count, pct }]
 */
export function getNGSummary(data, categories = NG_CATEGORIES) {
  const totalQty = data.reduce((s, r) => s + r.quantity, 0);
  const labelMap = new Map();

  if (data.length > 0) {
    data.forEach(r => {
      Object.entries(r.ng || {}).forEach(([label, val]) => {
        labelMap.set(label, (labelMap.get(label) || 0) + (val || 0));
      });
    });
  } else {
    categories.forEach(cat => labelMap.set(cat.label, 0));
  }

  return Array.from(labelMap.entries())
    .map(([label, count]) => ({
      key: label,
      label,
      count,
      pct: totalQty > 0 ? ((count / totalQty) * 100).toFixed(3) : '0.000',
    }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Get all unique models from data.
 */
export function getUniqueModels(data) {
  const set = new Set(data.map(r => r.model));
  return Array.from(set).sort();
}

/**
 * Get all unique supervisors from data.
 */
export function getUniqueSupervisors(data) {
  const set = new Set(data.map(r => r.supervisor).filter(Boolean));
  return Array.from(set).sort();
}
