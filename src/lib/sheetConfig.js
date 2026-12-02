export const SPREADSHEET_ID = '1emVKLvcWVGzo9PBSG1OBAm1LjAQbgChJL-Bmo6YqFTw';
export const POWDER_SPREADSHEET_ID = '1uS5jMS0C2Ygiarpwzsm7KBVGNK4IIWgfehFc8FbQ7_E';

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
  { label: 'January 2026',  tab: '1.26',  gid: '1518554890', month: 1,  year: 2026 },
  { label: 'February 2026', tab: '2.26',  gid: '2068990069', month: 2,  year: 2026 },
  { label: 'March 2026',    tab: '3.26',  gid: '1972410179', month: 3,  year: 2026 },
  { label: 'April 2026',    tab: '4.26',  gid: '1293074337', month: 4,  year: 2026 },
  { label: 'May 2026',      tab: '5.26',  gid: '1042126993', month: 5,  year: 2026 },
  { label: 'June 2026',     tab: '6.26',  gid: '1385321975', month: 6,  year: 2026 },
  { label: 'July 2026',     tab: '7.26',  gid: '301817315',  month: 7,  year: 2026 },
  { label: 'August 2026',   tab: '8.26',  gid: '1262694736', month: 8,  year: 2026 },
  { label: 'September 2026',tab: '9.26',  gid: '233443736',  month: 9,  year: 2026 },
  { label: 'October 2026',  tab: '10.26', gid: '1164439820', month: 10, year: 2026 },
  { label: 'November 2026', tab: '11.26', gid: '534276502',  month: 11, year: 2026 },
  { label: 'December 2026', tab: '12.26', gid: '844210822',  month: 12, year: 2026 },
];

export const POWDER_MONTHS = [
  { label: 'December 2026', tab: '12.26', gid: '534276502', month: 12, year: 2026 },
];

export const PLATING_LINES = [
  'Plating 1',
  'Plating 2',
  'Sealer',
  'Remove',
  'Degreasing',
  'Clear Chromate',
];

export const POWDER_LINES = [
  'Auto oven',
  'Silk Screen Auto',
  'Manual oven',
  'Silk Screen Manual',
  'Polishing',
];

export const LINE_COLORS = {
  // Plating lines
  'Plating 1':          '#00d4ff',
  'Plating 2':          '#7c3aed',
  'Sealer':             '#10b981',
  'Remove':             '#f59e0b',
  'Degreasing':         '#f43f5e',
  'Clear Chromate':     '#06b6d4',
  // Powder coat types
  'Auto oven':          '#00d4ff',
  'Silk Screen Auto':   '#7c3aed',
  'Manual oven':        '#f59e0b',
  'Silk Screen Manual': '#10b981',
  'Polishing':          '#f43f5e',
};

export const SUPERVISOR_COLORS = {
  // Plating supervisors
  'Đức':   '#00d4ff',
  'Cường': '#7c3aed',
  'Điệp':  '#f59e0b',
  'Miên':  '#10b981',
  // Powder supervisors
  'Linh':  '#00d4ff',
  'Nam':   '#f59e0b',
  'Khôi':  '#7c3aed',
  'Vân':   '#10b981',
  'Other': '#64748b',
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

export const POWDER_NG_CATEGORIES = [
  { key: 'diVat',         label: 'Dị vật' },
  { key: 'inLuaNg',       label: 'In lụa NG' },
  { key: 'xuoc',          label: 'Xước' },
  { key: 'keoChuaSayKho', label: 'Keo chưa sấy khô' },
  { key: 'vetKhuon',      label: 'Vết khuôn' },
  { key: 'setupHang',     label: 'Setup hàng mas.prod' },
  { key: 'doDayThap',     label: 'Độ dầy dưới tiêu chuẩn' },
  { key: 'vetO',          label: 'Vết ố' },
];

export const DEPARTMENTS = {
  plating: {
    id: 'plating',
    tabLabel: 'Plating Department',
    shortLabel: 'Plating',
    icon: '🏭',
    title: 'Plating Production Control',
    spreadsheetId: SPREADSHEET_ID,
    fallbackMonths: MONTHS,
    supervisors: ['Đức', 'Cường'],
    lines: PLATING_LINES,
    filterLineLabel: 'Line',
    chartLineTitle: 'Line (Plating Type) Distribution',
    tableLineLabel: 'Line',
    ngCategories: NG_CATEGORIES,
  },
  powder: {
    id: 'powder',
    tabLabel: 'Powder Department',
    shortLabel: 'Powder',
    icon: '🎨',
    title: 'Powder Production Control',
    spreadsheetId: POWDER_SPREADSHEET_ID,
    fallbackMonths: POWDER_MONTHS,
    supervisors: ['Linh', 'Nam', 'Khôi', 'Vân'],
    lines: POWDER_LINES,
    filterLineLabel: 'Coat Type',
    chartLineTitle: 'Powder Coat Type Distribution',
    tableLineLabel: 'Coat Type',
    ngCategories: POWDER_NG_CATEGORIES,
  },
};

export function getDepartmentConfig(dept = 'plating') {
  return DEPARTMENTS[dept] || DEPARTMENTS.plating;
}

export const REFRESH_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
