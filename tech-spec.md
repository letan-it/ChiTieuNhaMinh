# Family Expense Tracker — Technical Specification

## Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| @angular/cli | ^20.0.0 | Angular CLI for project scaffolding |
| @angular/core | ^20.0.0 | Angular framework core |
| @angular/common | ^20.0.0 | Common directives/pipes |
| @angular/router | ^20.0.0 | Routing with guards |
| @angular/forms | ^20.0.0 | Template-driven and reactive forms |
| @angular/platform-browser | ^20.0.0 | Browser bootstrap |
| primeng | ^20.0.0 | UI component library |
| primeicons | ^7.0.0 | Icon set for PrimeNG |
| primeflex | ^4.0.0 | CSS layout utilities |
| chart.js | ^4.4.0 | Charting library |
| @types/chart.js | ^2.9.0 | TypeScript types for Chart.js |
| tslib | ^2.6.0 | TypeScript runtime helpers |
| rxjs | ^7.8.0 | Reactive programming |
| typescript | ~5.6.0 | TypeScript compiler |
| sass | ^1.80.0 | SCSS compilation |

**Fonts (loaded via Google Fonts CDN in index.html)**:
- Nunito: 400, 600, 700 weights

---

## Component Inventory

### PrimeNG Components

| Component | Source | Usage |
|-----------|--------|-------|
| p-inputText | primeng/inputtext | Username, title inputs |
| p-password | primeng/password | Password input with toggle |
| p-inputNumber | primeng/inputnumber | Amount input with currency format |
| p-textarea | primeng/textarea | Note input |
| p-calendar | primeng/calendar | Date and time pickers |
| p-button | primeng/button | All buttons |
| p-card | primeng/card | Content cards |
| p-table | primeng/table | Summary data tables |
| p-tabView / p-tabPanel | primeng/tabview | Report user tabs, Summary view tabs |
| p-toast | primeng/toast | Notifications |
| p-confirmDialog | primeng/confirmdialog | Delete confirmations |
| p-chart | primeng/chart | Chart.js wrapper (Pie, Line, Bar) |
| p-skeleton | primeng/skeleton | Loading placeholders |
| p-chip | primeng/chip | User role tags, category labels |
| p-divider | primeng/divider | Section separators |
| p-scrollPanel | primeng/scrollpanel | Scrollable areas |
| p-fileUpload | primeng/fileupload | Image upload (receipt capture) |
| p-dialog | primeng/dialog | Password change modal |
| p-toolbar | primeng/toolbar | Page headers |

### Custom Components

| Component | File | Description |
|-----------|------|-------------|
| MainLayout | layouts/main-layout/ | Shell with router outlet + bottom nav |
| BottomNav | shared/components/bottom-nav/ | Fixed bottom navigation bar |
| TransactionCard | shared/components/transaction-card/ | Reusable transaction list item |
| EmptyState | shared/components/empty-state/ | No-data display with icon + text |
| StatCard | shared/components/stat-card/ | Dashboard stat mini-card |
| CurrencyFormatPipe | shared/pipes/currency-format.pipe.ts | Vietnamese đ currency formatting |

---

## Animation Implementation

| Animation | Library | Approach | Complexity |
|-----------|---------|----------|------------|
| Page transitions (slide/fade) | CSS + Angular animations | Route enter/leave with opacity + translateX | Low |
| Bottom nav tap feedback | CSS | `:active` transform scale(0.95) + transition | Low |
| Card hover lift | CSS | `transform: translateY(-2px)` + shadow increase | Low |
| Toast slide-in | PrimeNG built-in | p-toast position top-center, PrimeNG handles animation | Low |
| Chart data load | Chart.js | Animation config: duration 800ms, easing easeOutQuart | Low |
| Skeleton shimmer | PrimeNG p-skeleton | Built-in animation, no custom code | Low |
| Dialog open/close | PrimeNG built-in | p-dialog and p-confirmDialog have built-in animations | Low |
| Image upload preview fade | CSS | Opacity transition 0.3s on preview appear | Low |
| Form save button loading | PrimeNG p-button | `[loading]` property with spinner | Low |
| Number count-up on stats | CSS + JS | Animate number from 0 to final value over 600ms | Low |
| Tab switch content | CSS | Fade opacity 0.2s on tab content change | Low |

**No high-complexity animations required** — this is a functional data-entry app with a clean, efficient UX. All animations are subtle feedback cues.

---

## State & Logic

### Angular Services Architecture

```
AuthService          — Login/logout, session management, auth guard support
ExpenseService       — CRUD operations, filtering by date/user, aggregations
StorageService       — localStorage abstraction, JSON serialize/deserialize
BackupService        — Export/import JSON backup files
```

### Data Flow

1. **Auth flow**: Login form → AuthService.validate() → localStorage.setItem('currentUser') → route guard allows navigation → AuthGuard checks currentUser on each protected route
2. **Expense CRUD**: Form input → ExpenseService.add/update/delete() → auto-save to localStorage → emit BehaviorSubject update → subscribers (Dashboard, Report, Summary) refresh
3. **Charts**: ExpenseService exposes computed observables (aggregations by day/month/year, totals by user) → Dashboard/Report subscribe → Chart.js data binding
4. **Backup/Restore**: BackupService.export() creates JSON blob download → BackupService.import() reads File, validates schema, replaces localStorage, page reload

### Routing

```
/login     — LoginComponent (no guard)
/dashboard — DashboardComponent (AuthGuard)
/expense   — ExpenseComponent (AuthGuard)
/report    — ReportComponent (AuthGuard)
/summary   — SummaryComponent (AuthGuard)
/profile   — ProfileComponent (AuthGuard)
```

Redirect: `''` → `/dashboard`, unauthenticated → `/login`

### localStorage Schema

```typescript
// currentUser
{ id: number, username: string, displayName: string, avatar?: string }

// expenses — Expense[]
[{ id, userId, title, amount, note, image, expenseDate, expenseTime, createdAt, updatedAt }]

// settings
{ currency: 'VND', dateFormat: 'dd/MM/yyyy' }

// theme
{ primary: '#FF7AA2', ... }
```

---

## Chart Configuration

### Pie/Doughnut Chart (Dashboard — Spending Split)
- Type: doughnut
- Colors: ['#FF7AA2', '#7BC8F6'] (Wife, Husband)
- Legend: bottom, custom labels with amounts

### Line Chart (Dashboard — 30-Day Trend)
- Type: line
- X-axis: dates (last 30 days)
- Two datasets: Wife (#FF7AA2), Husband (#7BC8F6)
- Smooth curves (tension: 0.4)

### Bar Chart (Report — Daily Spending)
- Type: bar
- X-axis: day labels
- Two datasets side by side
- Same color scheme

---

## Responsive Strategy

Using SCSS media queries with a container-wrapper approach:

```scss
// Mobile first (default)
.app-container { width: 100%; min-height: 100vh; }

// Tablet + Desktop
@media (min-width: 768px) {
  .app-wrapper {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    background: var(--background);
  }
  .app-container {
    width: 414px;
    max-width: 414px;
    min-height: 100vh;
    box-shadow: 0 0 40px rgba(0,0,0,0.1);
    position: relative;
  }
}
```

Bottom nav, toasts, and dialogs constrained to `.app-container` width.

---

## Build & Deploy

```bash
ng build --configuration production --base-href "/"
```

Output: `dist/family-expense-tracker/` — deployable to any static host (GitHub Pages, Netlify, Vercel, Nginx, Apache).

---

## SCSS Theme Setup

PrimeNG theme customized via CSS variables in `styles.scss`:

```scss
:root {
  --primary: #FF7AA2;
  --secondary: #7BC8F6;
  --success: #74D99F;
  --warning: #FFD166;
  --background: #FFF8F5;
  --surface: #FFFFFF;
  --text-primary: #2D2D2D;
  --text-secondary: #8A8A8A;
  --border: #FFE0E9;
}
```

Override PrimeNG component tokens for consistent theming.
