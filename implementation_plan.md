# Plating Production Control Dashboard

Build a web app to monitor and control plating production quantities with live data from Google Sheets, featuring an interactive dashboard with charts and filters by month, model, and line (plating type).

---

## Data Source Analysis

### Google Sheet Structure

**Spreadsheet ID**: `1emVKLvcWVGzo9PBSG1OBAm1LjAQbgChJL-Bmo6YqFTw`

Each month of 2026 is a separate sheet tab:

| Tab Name | Month | GID |
|----------|-------|-----|
| 1.26 | January 2026 | `1518554890` |
| 2.26 | February 2026 | `2068990069` |
| 3.26 | March 2026 | `1972410179` |
| 4.26 | April 2026 | `1293074337` |
| 5.26 | May 2026 | `1042126993` |
| 6.26 | June 2026 | `1385321975` |
| 7.26 | July 2026 | `301817315` |

### Column Schema (per sheet tab)

| Column | Field | Example Values |
|--------|-------|----------------|
| A | No (row index) | 1, 2, 3... |
| B | **Date** (day of month) | 2, 3, 4 ... 31 |
| C | **Sup/Leader** (Supervisor) | Đức, Cường, Điệp, Miên |
| D | **Model** | 692, 836, 693, NVI R1, NVI L1, NVI L2, NVI R2, 6893, 4241, 4242... |
| E | **Quantity (pcs)** | 4500, 3000, 1500... |
| F | **Line** = Plating Type | `Plating 1`, `Plating 2`, `Sealer`, `Remove`, `Degreasing`, `Clear Chromate` |
| G | NG mạ | numeric or empty |
| H | Phế | numeric or empty |
| I | Vết dập | numeric or empty |
| J | Dị vật | numeric or empty |
| K | NG sơn | numeric or empty |
| L | NG hở đồng | numeric or empty |
| M | Han gỉ | numeric or empty |
| N | Biến dạng (dập) | numeric or empty |
| O | Nứt bề mặt | numeric or empty |
| P | Kích thước | numeric or empty |

**Key observations:**
- ~577 rows/month across up to 31 working days
- 2 main supervisors: **Đức** and **Cường** (others appear occasionally)
- 70+ distinct model codes
- 6 distinct line/plating types
- Data rows start at row 4 (rows 1–3 are summary headers — skipped during parsing)

---

## Confirmed Decisions

| Question | Answer |
|----------|--------|
| Multi-month? | ✅ Yes — 6 tabs (Jan–Jun 2026). Month selector in UI. |
| "Line" definition | ✅ **Line = Plating Type** (Plating 1, Plating 2, Sealer, Remove, Degreasing, Clear Chromate) |
| Target/plan quantities | ❌ Not needed — actual quantities only |
| Auto-refresh interval | ⏱ Every 5 minutes |

---

## User Review Required

> [!IMPORTANT]
> **Google Sheet Access**: The app fetches data via the public CSV export URL (`/export?format=csv&gid=...`). The sheet must be shared as **"Anyone with the link can view"**. If it's currently private, please change the sharing settings before running the app.

> [!WARNING]
> **June 2026 data**: Since today is June 2026, the `6.26` tab may only have partial data. The app will handle this gracefully by showing available days.

---

## Proposed Changes

### Tech Stack

| Layer | Technology | Reason |
|-------|-----------|--------|
| Framework | **Next.js 14** (App Router) | Consistent with existing project style |
| Charts | **Chart.js + react-chartjs-2** | Lightweight, highly customizable |
| CSV parsing | **PapaParse** | Robust CSV handling |
| Styling | **Vanilla CSS** + CSS Modules | Dark glassmorphism theme, no framework bloat |
| Font | **Inter** (Google Fonts) | Modern, readable |

---

### Project Initialization

#### [NEW] Next.js scaffolding
- Initialize in `d:\4. Study\4. Study Code\13Platingproduction`
- Install dependencies: `react-chartjs-2`, `chart.js`, `papaparse`
- Configure `next.config.js` for public Google Sheets domain

---

### Data Layer

#### [NEW] [sheetConfig.js](file:///d:/4.%20Study/4.%20Study%20Code/13Platingproduction/src/lib/sheetConfig.js)
Centralized month → GID mapping:
```js
export const SHEET_CONFIG = {
  SPREADSHEET_ID: '1emVKLvcWVGzo9PBSG1OBAm1LjAQbgChJL-Bmo6YqFTw',
  MONTHS: [
    { label: 'January 2026',  tab: '1.26', gid: '1518554890' },
    { label: 'February 2026', tab: '2.26', gid: '2068990069' },
    { label: 'March 2026',    tab: '3.26', gid: '1972410179' },
    { label: 'April 2026',    tab: '4.26', gid: '1293074337' },
    { label: 'May 2026',      tab: '5.26', gid: '1042126993' },
    { label: 'June 2026',     tab: '6.26', gid: '1385321975' },
  ]
}
```

#### [NEW] [googleSheets.js](file:///d:/4.%20Study/4.%20Study%20Code/13Platingproduction/src/lib/googleSheets.js)
- Builds CSV export URL from spreadsheet ID + GID
- Fetches and parses CSV with PapaParse
- Skips header rows (rows 1–3 = title/summary/column headers)
- Cleans data: trims whitespace from model names, parses quantities to integers, maps empty NG cells to 0
- Returns typed array:
  ```ts
  { no: number, date: number, supervisor: string, model: string,
    quantity: number, line: string,  // "line" = plating type
    ng: { ngMa, phe, vetDap, diVat, ngSon, ngHoDong, hanGi, bienDang, nutBeMat, kichThuoc } }
  ```

#### [NEW] [dataUtils.js](file:///d:/4.%20Study/4.%20Study%20Code/13Platingproduction/src/lib/dataUtils.js)
Aggregation and filter functions:
- `applyFilters(data, { supervisor, model, line, dateRange })` → filtered subset
- `getQuantityByDay(data)` → `{ day: totalQty }` — for daily bar chart
- `getQuantityByDayAndSupervisor(data)` → stacked series (Đức / Cường) per day
- `getQuantityByModel(data, topN=15)` → top N models sorted by qty
- `getQuantityByLine(data)` → per plating-type totals (for doughnut chart)
- `getNGSummary(data)` → per-NG-category totals + percentages
- `getKPIs(data)` → `{ totalQty, totalNG, ngRate, workingDays, avgQtyPerDay, uniqueModels }`

---

### API Route

#### [NEW] [route.js](file:///d:/4.%20Study/4.%20Study%20Code/13Platingproduction/src/app/api/production/route.js)
```
GET /api/production?gid=1518554890
```
- Server-side fetch of Google Sheets CSV for the given GID
- Returns cleaned JSON array of production records
- Next.js `revalidate = 300` (5-minute cache)
- Error handling: returns `{ error, message }` with appropriate HTTP status

---

### UI Components

#### [NEW] [globals.css](file:///d:/4.%20Study/4.%20Study%20Code/13Platingproduction/src/app/globals.css)
Design system tokens:
- **Background**: deep slate `#0a0f1e` → `#111827`
- **Cards**: glassmorphism `rgba(255,255,255,0.05)` + `backdrop-filter: blur(12px)`
- **Accent palette**: cyan `#00d4ff`, violet `#7c3aed`, green `#10b981`, amber `#f59e0b`, rose `#f43f5e`
- **Typography**: Inter, size scale 12–32px
- **Transitions**: 200ms ease on all interactive elements
- **Chart colors**: 6 distinct vibrant colors for 6 plating lines

---

#### [NEW] Dashboard (main container)
**[Dashboard.js](file:///d:/4.%20Study/4.%20Study%20Code/13Platingproduction/src/components/Dashboard.js)** + CSS module

Layout (top → bottom):
1. **Header Bar**: Logo + "Plating Production Control" title + live clock + "Last updated" timestamp + refresh button
2. **Filter Bar**: Month selector | Model selector | Line (Plating Type) multi-select | Supervisor toggle | Day-range slider
3. **KPI Strip** (5 cards): Total Qty · Total NG · NG Rate % · Working Days · Avg Qty/Day
4. **Charts Grid** (2×2):
   - Top-left: Daily Quantity (stacked bar by supervisor)
   - Top-right: Model Breakdown (horizontal bar, top 15)
   - Bottom-left: Line Distribution (doughnut by plating type)
   - Bottom-right: NG Category Analysis (grouped bar)
5. **Production Log Table**: Full record table with sort, search, pagination

---

#### [NEW] [FilterBar.js](file:///d:/4.%20Study/4.%20Study%20Code/13Platingproduction/src/components/FilterBar.js)
Filters available:
| Filter | Type | Options |
|--------|------|---------|
| **Month** | Dropdown | Jan–Jun 2026 (from `SHEET_CONFIG`) |
| **Model** | Searchable multi-select | All unique model codes |
| **Line** | Checkbox group | Plating 1, Plating 2, Sealer, Remove, Degreasing, Clear Chromate |
| **Supervisor** | Toggle buttons | All / Đức / Cường |
| **Day range** | Dual-handle slider | 1–31 |
- Reset All button clears to defaults

---

#### [NEW] [KPICard.js](file:///d:/4.%20Study/4.%20Study%20Code/13Platingproduction/src/components/KPICard.js)
- Glassmorphism card: icon + animated counter value + label + unit
- Color-coded: cyan (total), green (days/avg), rose (NG), amber (rate)
- Count-up animation on mount and filter change

---

#### [NEW] [DailyChart.js](file:///d:/4.%20Study/4.%20Study%20Code/13Platingproduction/src/components/DailyChart.js)
- **Stacked bar chart** — X: day of month, Y: quantity
- Two stacks: Đức (cyan) and Cường (violet)
- Tooltip: shows each supervisor's qty + total
- Click a bar → highlights that day in the table

---

#### [NEW] [ModelChart.js](file:///d:/4.%20Study/4.%20Study%20Code/13Platingproduction/src/components/ModelChart.js)
- **Horizontal bar chart** — top 15 models by total quantity
- Gradient bars (cyan → violet)
- Click → filters table to that model

---

#### [NEW] [LineChart.js](file:///d:/4.%20Study/4.%20Study%20Code/13Platingproduction/src/components/LineChart.js)
- **Doughnut chart** — proportion of each plating line/type
- 6 distinct vibrant colors (one per line type)
- Center text: total pcs
- Legend below with qty + %
- Click segment → filter to that line

---

#### [NEW] [NGChart.js](file:///d:/4.%20Study/4.%20Study%20Code/13Platingproduction/src/components/NGChart.js)
- **Grouped bar chart** — all 10 NG categories
- Rose/red color scheme
- Tooltip: count + % of total qty
- Shows zero-valued categories as greyed out

---

#### [NEW] [ProductionTable.js](file:///d:/4.%20Study/4.%20Study%20Code/13Platingproduction/src/components/ProductionTable.js)
- Responsive table showing: No · Date · Supervisor · Model · Qty · Line · NG total · NG breakdown
- Sortable by any column (click header)
- Row search box (filter by model or supervisor text)
- Paginated: 50 rows/page with prev/next
- Row hover highlight; NG > 0 rows subtly highlighted in rose

---

### Pages

#### [NEW] [page.js](file:///d:/4.%20Study/4.%20Study%20Code/13Platingproduction/src/app/page.js)
- Server component: fetches initial month data (defaults to current month's GID)
- Passes data to `<Dashboard>` client component
- Client polling: `setInterval` every 5 min re-fetches `/api/production?gid=...`

#### [NEW] [layout.js](file:///d:/4.%20Study/4.%20Study%20Code/13Platingproduction/src/app/layout.js)
- Inter font from Google Fonts
- Dark `<body>` background
- SEO: `<title>Plating Production Dashboard</title>`, meta description

---

## Architecture Diagram

```mermaid
graph TD
    GS["Google Sheets<br/>6 tabs (Jan–Jun 2026)"]
    API["API Route<br/>/api/production?gid=..."]
    PAGE["Dashboard Page<br/>(Client Component)"]
    FB["FilterBar<br/>(Month/Model/Line/Supervisor)"]
    KPI["KPI Strip<br/>(5 cards)"]
    DC["DailyChart<br/>(stacked bar)"]
    MC["ModelChart<br/>(horizontal bar)"]
    LC["LineChart<br/>(doughnut)"]
    NG["NGChart<br/>(grouped bar)"]
    TBL["ProductionTable<br/>(sortable, paginated)"]

    GS -->|CSV export, 5-min cache| API
    API -->|JSON array| PAGE
    PAGE --> FB
    FB -->|filter state| KPI
    FB -->|filter state| DC
    FB -->|filter state| MC
    FB -->|filter state| LC
    FB -->|filter state| NG
    FB -->|filter state| TBL
    DC -->|click → day filter| TBL
    MC -->|click → model filter| TBL
    LC -->|click → line filter| TBL
```

---

## File Structure

```
13Platingproduction/
├── src/
│   ├── app/
│   │   ├── api/production/route.js   ← CSV fetch + cache
│   │   ├── globals.css               ← Design system
│   │   ├── layout.js                 ← Root layout + SEO
│   │   └── page.js                   ← Main page
│   ├── components/
│   │   ├── Dashboard.js + .module.css
│   │   ├── FilterBar.js + .module.css
│   │   ├── KPICard.js + .module.css
│   │   ├── DailyChart.js
│   │   ├── ModelChart.js
│   │   ├── LineChart.js              ← "Line" = Plating Type doughnut
│   │   ├── NGChart.js
│   │   └── ProductionTable.js + .module.css
│   └── lib/
│       ├── sheetConfig.js            ← Month → GID mapping
│       ├── googleSheets.js           ← Fetch + parse CSV
│       └── dataUtils.js              ← Aggregation + filter logic
├── package.json
└── next.config.js
```

---

## Verification Plan

### Build
```bash
npm run build    # No TypeScript/ESLint errors
npm run dev      # Verify at http://localhost:3000
```

### Manual Checks
- [ ] Month selector switches correctly between 6 tabs/GIDs
- [ ] Data values match Google Sheet spot-checks (5–10 records)
- [ ] Filter by Line (Plating Type) shows correct subsets
- [ ] Supervisor toggle (All / Đức / Cường) filters all charts + table
- [ ] Daily chart stacks correctly by supervisor
- [ ] Model chart shows correct top 15
- [ ] Line doughnut sums to total = KPI total qty
- [ ] NG chart shows correct category breakdown
- [ ] Auto-refresh fires every 5 min (check network tab)
- [ ] Responsive layout on 1920px, 1366px, 768px
