import { SPREADSHEET_ID, NG_CATEGORIES, MONTHS, parseTabToMonth } from './sheetConfig.js';

/**
 * Dynamically fetch all month tabs and their GIDs from Google Sheets HTML metadata.
 */
export async function fetchDynamicMonths() {
  try {
    const url = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit`;
    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) return MONTHS;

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

    if (monthList.length === 0) return MONTHS;

    monthList.sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.month - b.month;
    });

    return monthList;
  } catch (err) {
    console.error('Error in fetchDynamicMonths:', err);
    return MONTHS;
  }
}

/**
 * Build the public CSV export URL for a given sheet GID.
 */
export function buildCsvUrl(gid) {
  return `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${gid}`;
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
 * Fetch and parse production records from a Google Sheet tab.
 * Rows 1–3 are headers/summaries — skipped.
 * Returns array of clean record objects.
 */
export async function fetchProductionData(gid) {
  const url = buildCsvUrl(gid);
  const response = await fetch(url, { next: { revalidate: 300 } });

  if (!response.ok) {
    throw new Error(`Failed to fetch sheet GID ${gid}: ${response.status}`);
  }

  const text = await response.text();
  const rows = parseCSV(text);

  const records = [];
  // Skip first 3 rows (title row, NG summary row, column header row)
  for (let i = 3; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length < 5) continue;

    const no       = parseNum(row[0]);
    const date     = parseNum(row[1]);
    const supervisor = (row[2] || '').trim();
    const model    = (row[3] || '').trim();
    const quantity = parseNum(row[4]);
    const line     = (row[5] || '').trim(); // "Line" = Plating Type

    // Skip rows without a valid row number or date
    if (!no || !date || !model || !quantity) continue;

    const ng = {};
    NG_CATEGORIES.forEach((cat, idx) => {
      ng[cat.key] = parseNum(row[6 + idx]);
    });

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
  // Normalize line endings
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
