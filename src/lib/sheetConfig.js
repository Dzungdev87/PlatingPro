export const SPREADSHEET_ID = '1emVKLvcWVGzo9PBSG1OBAm1LjAQbgChJL-Bmo6YqFTw';

export const MONTHS = [
  { label: 'January 2026',  tab: '1.26', gid: '1518554890', month: 1 },
  { label: 'February 2026', tab: '2.26', gid: '2068990069', month: 2 },
  { label: 'March 2026',    tab: '3.26', gid: '1972410179', month: 3 },
  { label: 'April 2026',    tab: '4.26', gid: '1293074337', month: 4 },
  { label: 'May 2026',      tab: '5.26', gid: '1042126993', month: 5 },
  { label: 'June 2026',     tab: '6.26', gid: '1385321975', month: 6 },
  { label: 'July 2026',     tab: '7.26', gid: '301817315',  month: 7 },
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
