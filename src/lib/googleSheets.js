import { getDepartmentConfig, parseTabToMonth } from './sheetConfig.js';

/**
 * Dynamically fetch all month tabs and their GIDs from Google Sheets HTML metadata
 * for a given department ('plating' | 'powder').
 */
export async function fetchDynamicMonths(dept = 'plating') {
  const config = getDepartmentConfig(dept);
  try {
    const url = `https://docs.google.com/spreadsheets/d/${config.spreadsheetId}/edit`;
    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) return config.fallbackMonths;

    const html = await res.text();

    const escapedRegex = /\\"(\d+)\\",\[\{\\"1\\":\[\[\d+,\d+,\\"([^"\\]+)\\"/g;
    const rawRegex = /"(\d+)",\[\{"1":\[\[\d+,\d+,"([^"]+)"/g;

    const discovered = new Map();

    let match;
    while ((match = escapedRegex.exec(html)) !== null) {
      const gid = match[1];
      const tab = match[2];
      discovered.set(gid, parseTabToMonth(tab, gid));
    }

    while ((match = rawRegex.exec(html)) !== null) {
      const gid = match[1];
      const tab = match[2];
      if (!discovered.has(gid)) {
        discovered.set(gid, parseTabToMonth(tab, gid));
      }
    }

    const monthList = Array.from(discovered.values()).filter(m => m.month > 0);

    if (monthList.length === 0) return config.fallbackMonths;

    monthList.sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.month - b.month;
    });

    return monthList;
  } catch (err) {
    console.error(`Error in fetchDynamicMonths (${dept}):`, err);
    return config.fallbackMonths;
  }
}

/**
 * Build the public CSV export URL for a given sheet GID and department.
 */
export function buildCsvUrl(gid, dept = 'plating') {
  const config = getDepartmentConfig(dept);
  return `https://docs.google.com/spreadsheets/d/${config.spreadsheetId}/export?format=csv&gid=${gid}`;
}

/**
 * Parse a numeric cell value (empty/whitespace → 0).
 */
function parseNum(val) {
  if (!val || typeof val !== 'string') return 0;
  const cleaned = val.trim().replace(/,/g, '');
  const n = parseInt(cleaned, 10);
  return isNaN(n) ? 0 : n;
}

/**
 * Normalize minor header typos from sheets while keeping Vietnamese labels readable.
 */
function normalizeNgLabel(raw) {
  const label = (raw || '').trim();
  if (label === 'Độ dầy dưới tiêu chẩn') return 'Độ dầy dưới tiêu chuẩn';
  return label;
}

/**
 * Fetch and parse production records from a Google Sheet tab for a department.
 * Automatically locates header row ("No,Date,...") and extracts NG defect columns.
 * Returns array of clean record objects.
 */
export async function fetchProductionData(gid, dept = 'plating') {
  const config = getDepartmentConfig(dept);
  const url = buildCsvUrl(gid, dept);
  const response = await fetch(url, { next: { revalidate: 300 } });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${config.shortLabel} sheet GID ${gid}: ${response.status}`);
  }

  const text = await response.text();
  const rows = parseCSV(text);

  let headerIdx = -1;
  for (let i = 0; i < Math.min(10, rows.length); i++) {
    if ((rows[i][0] || '').trim().toLowerCase() === 'no') {
      headerIdx = i;
      break;
    }
  }

  // Extract NG column definitions dynamically from header row (col 6 until blank or reference section)
  let ngCols = [];
  if (headerIdx >= 0) {
    const headerRow = rows[headerIdx];
    for (let c = 6; c < headerRow.length; c++) {
      const cell = (headerRow[c] || '').trim();
      if (!cell || /^sup\s*\/?\s*leader$/i.test(cell)) break;
      const label = normalizeNgLabel(cell);
      ngCols.push({ colIndex: c, key: label, label });
    }
  }

  if (ngCols.length === 0) {
    ngCols = config.ngCategories.map((cat, idx) => ({
      colIndex: 6 + idx,
      key: cat.label,
      label: cat.label,
    }));
  }

  const startIdx = headerIdx >= 0 ? headerIdx + 1 : 3;
  const records = [];

  for (let i = startIdx; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length < 5) continue;

    const no         = parseNum(row[0]);
    const date       = parseNum(row[1]);
    const supervisor = (row[2] || '').trim();
    const model      = (row[3] || '').trim();
    const quantity   = parseNum(row[4]);
    const line       = (row[5] || '').trim();

    if (!no || !date || !model || !quantity) continue;

    const ng = {};
    for (const col of ngCols) {
      ng[col.key] = parseNum(row[col.colIndex]);
    }

    const totalNG = Object.values(ng).reduce((sum, v) => sum + v, 0);

    records.push({ no, date, supervisor, model, quantity, line, ng, totalNG });
  }

  return records;
}

/**
 * Simple CSV parser that handles quoted fields with commas inside.
 */
function parseCSV(text) {
  const rows = [];
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');

  for (const line of lines) {
    if (!line.trim()) continue;
    rows.push(splitCSVLine(line));
  }

  return rows;
}

function splitCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}
