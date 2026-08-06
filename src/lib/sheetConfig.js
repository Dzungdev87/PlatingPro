export const SPREADSHEET_ID = '1emVKLvcWVGzo9PBSG1OBAm1LjAQbgChJL-Bmo6YqFTw';

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function parseTabToMonth(tab, gid) {
  const parts = (tab || '').trim().split('.');
  if (parts.length === 2) {
    const m = parseInt(parts[0], 10);
    const y = parseInt(parts[1], 10);
    if (m >= 1 && m <= 12 && !isNaN(y)) {
      const year = y < 100 ? 2000 + y : y;
      const label = `${MONTH_NAMES[m - 1]} ${year}`;
      return { label, tab, gid: String(gid), month: m, year };
    }
  }
  return { label: tab, tab, gid: String(gid), month: 0, year: 0 };
}

export const MONTHS = [
  { label: 'January 2026',  tab: '1.26', gid: '1518554890', month: 1, year: 2026 },
  { label: 'February 2026', tab: '2.26', gid: '2068990069', month: 2, year: 2026 },
  { label: 'March 2026',    tab: '3.26', gid: '1972410179', month: 3, year: 2026 },
  { label: 'April 2026',    tab: '4.26', gid: '1293074337', month: 4, year: 2026 },
  { label: 'May 2026',      tab: '5.26', gid: '1042126993', month: 5, year: 2026 },
  { label: 'June 2026',     tab: '6.26', gid: '1385321975', month: 6, year: 2026 },
  { label: 'July 2026',     tab: '7.26', gid: '301817315',  month: 7, year: 2026 },
  { label: 'August 2026',   tab: '8.26', gid: '1262694736', month: 8, year: 2026 },
];

export const PLATING_LINES = [
  'Plating 1',
  'Plating 2',
  'Sealer',
  'Remove',
  'Degreasing',
  'Clear Chromate',
];

export const LINE_COLORS = {
  'Plating 1':      '#00d4ff',
  'Plating 2':      '#7c3aed',
  'Sealer':         '#10b981',
  'Remove':         '#f59e0b',
  'Degreasing':     '#f43f5e',
  'Clear Chromate': '#06b6d4',
};

export const SUPERVISOR_COLORS = {
  'Đức':   '#00d4ff',
  'Cường': '#7c3aed',
  'Other': '#10b981',
};

export const NG_CATEGORIES = [
  { key: 'ngMa',      label: 'NG mạ' },
  { key: 'phe',       label: 'Phế' },
  { key: 'vetDap',    label: 'Vết dập' },
  { key: 'diVat',     label: 'Dị vật' },
  { key: 'ngSon',     label: 'NG sơn' },
  { key: 'ngHoDong',  label: 'NG hở đồng' },
  { key: 'hanGi',     label: 'Han gỉ' },
  { key: 'bienDang',  label: 'Biến dạng' },
  { key: 'nutBeMat',  label: 'Nứt bề mặt' },
  { key: 'kichThuoc', label: 'Kích thước' },
];

export const REFRESH_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
