# Gym Management & Access Control — Backend & Frontend Requirements

> **Stack**: Electron + React + **JavaScript** (`.js` / `.jsx`) + Vite + Local PostgreSQL 18  
> **Mode**: 100% Offline (no cloud, CDN, online fonts, telemetry, or external APIs)  
> **Currency**: Whole integer DZD (`BIGINT` in DB, zero floating point)  
> **Interface Language**: French (`fr`), with translation files structured for Arabic (`ar`, RTL-ready) and English (`en`)  
> **Workflow Order**: Phase A = Full Frontend UI + Interactive Mock Store + Hardware Simulator + UI Tests → Phase B = Electron Main Process + PostgreSQL + Encryption + Raw Input + Backup/Restore + Windows Installer.

---

## 1. Frontend Requirements (UI / Renderer)

<!--
  PAGES & COMPONENTS IMPLEMENTATION MAP (Phase A)
  Entry & Router: src/main.jsx -> src/App.jsx
  Windows (?view=):
    - Main Staff App (?view=main / default): src/App.jsx (Sidebar + Topbar + activeTab router)
    - Dedicated 2nd-Monitor Access Screen (?view=access): AccessScreenView (src/components/AccessScreenView.jsx)
    - 10s Scan Popup Overlay Window (?view=overlay): ScanOverlayCard (src/components/ScanOverlayCard.jsx)
  Pages & Components:
    1. Connexion (!currentUser) -> LoginView (src/components/LoginView.jsx)
    2. Membres (tab: "members") -> MembersView (src/components/MembersView.jsx)
    3. Écran d'Accès (tab: "access" or ?view=access) -> AccessScreenView (src/components/AccessScreenView.jsx)
    4. Overlay Scan 10s (floating in App.jsx or ?view=overlay) -> ScanOverlayCard (src/components/ScanOverlayCard.jsx)
    5. Ventes & Caisse (tab: "pos") -> PosAndProductsView mode="pos" (src/components/PosAndProductsView.jsx)
    6. Produits & Stock (tab: "products", Admin) -> PosAndProductsView mode="products" (src/components/PosAndProductsView.jsx)
    7. Formules, Offres & Entraînement (tab: "plans", Admin) -> PlansAndScheduleView mode="plans" (src/components/PlansAndScheduleView.jsx)
    8. Planning & Créneaux (tab: "schedule", Admin) -> PlansAndScheduleView mode="schedule" (src/components/PlansAndScheduleView.jsx)
    9. Tableau Financier (tab: "dashboard", Admin) -> DashboardAndExpensesView mode="dashboard" (src/components/DashboardAndExpensesView.jsx)
   10. Dépenses (tab: "expenses", Admin) -> DashboardAndExpensesView mode="expenses" (src/components/DashboardAndExpensesView.jsx)
   11. Matériel & Simulateur (tab: "hardware") -> HardwareAndAdminView mode="hardware" (src/components/HardwareAndAdminView.jsx)
   12. Comptes, Audit & Sauvegardes (tab: "admin", Admin) -> HardwareAndAdminView mode="admin" (src/components/HardwareAndAdminView.jsx)
-->

### 1.1 Global Architecture & Offline Assets
- Pure JavaScript (`.js` / `.jsx`) with React 18/19 and Vite.
- Bundled local CSS & local fonts/icons (`lucide-react`, no external URLs, strict offline CSP).
- Translation system (`src/i18n/fr.json`, plus `ar.json` / `en.json` placeholders) with `t(key, params)` helper and `dir` attribute support (`ltr` / `rtl`).
- Clean service/API abstraction (`src/services/api.js`) that runs against an interactive in-memory/localStorage mock engine during the UI phase and switches cleanly to `window.gymApi` IPC calls when the Electron backend is wired.

### 1.2 Authentication & Role-Based Views
- **Login Screen**: Username & password login for the 3 staff accounts:
  - `men_manager` (Responsable Hommes)
  - `women_manager` (Responsable Femmes)
  - `admin` (Administrateur / Propriétaire)
- Lockout warning banner when failed attempts exceed threshold.
- **Shift End Auto-Logout**:
  - Live shift status indicator in top bar when logged in as Men's or Women's manager (showing active scheduled period and exact auto-logout time = `period_end + 10 minutes`).
  - Automatic logout trigger at `end_time + 10 minutes` (e.g., Sunday Men `08:00–14:00` → auto-logout at `14:10`), resetting session state, logging out active manager view, and returning to the Login screen with a clear notification banner.
- **Clock Rollback Warning Banner**: Persistent alert if system clock is earlier than the latest recorded event.

### 1.3 Members Management
- **Registration Form**:
  - Full name, gender (locked/auto-selected for `men_manager` = male, `women_manager` = female; selectable for `admin`), phone (optional), membership plan, start date.
  - **Webcam Photo Capture**: Live preview from Logitech USB webcam (`getUserMedia`) + Capture + Retake + Simulator mock photo option.
  - **RFID Tag Assignment**: Dedicated "Scan tag" capture button using RFID adapter/simulator; displays conflict modal showing current holder (`#0012 - Nom`) if tag is already assigned.
- **Member Directory & Search**:
  - Instant search by RFID tag scan, member name, or sequential member number (`0001`, `0002`, ...).
  - Strictly filtered by gender for managers.
- **Member Profile**:
  - Photo, sequential number, details, current membership status & days left.
  - Full membership history (showing snapshot price paid in DZD).
  - Early renewal (extends from current `end_date`) vs. post-expiry renewal (starts `today`).
  - Optional Offer & Training Plan assignment.
  - Lost tag actions: Replace tag (scan new tag) or Unassign tag.

### 1.4 Plans, Offers, Training Plans & Schedule (Admin)
- **Membership Plans**: Create, edit, archive; fields: name, duration (`days` or `months`), price in DZD, type (`full_access`, `assisted_training`, `custom`).
- **Offers**: Create/toggle discounts (`%` or fixed `DZD`) or `bonus_days`, validity dates.
- **Training Plans**: Create, edit, archive; fields: name, **training type** (Musculation, Cardio, CrossFit, Boxe, Coaching, etc.), **special day(s) & time slot**, optional coach name, optional price in DZD, notes. Assignable to members.
- **Weekly Gender Schedule**:
  - Admin configures time slots by **day of week** (Dimanche → Samedi), `start_time`, `end_time`, and assigned section (`male` / `female`).
  - Displays auto-logout time (`end_time + 10 min`) for each shift.

### 1.5 Access Control Screen & 10-Second Scan Overlay
- **Dedicated Access Screen** (full-screen mode usable on a second monitor):
  - Idle ready state with current scheduled section (`Hommes` / `Femmes`), clock, and recent entry log feed.
  - On RFID scan:
    - **GREEN**: Member photo, name, member number, plan name, days remaining.
    - **RED**: Clear denial reason (`Expiré`, `Badge inconnu`, `Mauvaise section / Hors créneau`).
  - Prominent warning if PC clock rollback is detected.
- **10-Second Scan Popup Overlay Window**:
  - Whenever an RFID tag is scanned (outside tag-capture/setup inputs), displays an on-top overlay window with the same GREEN/RED member card, a manual **Fermer** button, and a 10-second countdown bar that automatically dismisses the overlay after 10 seconds.

### 1.6 Products, POS Sales & Expenses
- **Products Catalog (Admin)**: Create/edit/archive products with name, sale price (DZD), cost price (DZD), stock quantity, low-stock threshold, and optional unique barcode (assignable/editable later).
- **Point of Sale (All Staff, scoped by role)**:
  - Add items by clicking product cards OR scanning a barcode.
  - Adjust quantities, optionally link sale to a member (filtered by manager's gender).
  - Complete sale (decrements stock, records income in DZD).
  - Sales history + **Void sale** action with mandatory recorded reason (restores stock; never hard-deletes).
- **Expenses (Admin)**: Record expenses by category (`Loyer`, `Salaires`, `Réapprovisionnement`, `Charges`, `Entretien`, `Autre`), amount in DZD, date, optional section scope (`shared`, `male`, `female`), description, and voiding with reason.

### 1.7 Financial Dashboard (Admin)
- Filters: Today, Current Month, Custom Date Range.
- KPIs in DZD: Total Income, Total Costs (product COGS + expenses), Net Profit.
- Breakdowns: Men vs. Women, Memberships vs. Products.
- Operational widgets: Best-selling products, Low-stock alerts, Expiring memberships (next 7 days / expired recently).
- **Export to CSV** (UTF-8 with BOM for Excel compatibility in French).

### 1.8 Hardware Setup, Simulator, Settings, Audit & Backup UI
- **Device Setup Screen**: Identify and test USB RFID reader and USB Barcode scanner separately, plus Webcam test and **Hardware Simulator** controls (simulate RFID scan by tag/member, simulate barcode scan, simulate camera snapshot, simulate clock rollback / shift end).
- **Staff Accounts & Audit Log (Admin)**: Reset passwords/unlock accounts, view immutable audit trail.
- **Backup & Restore UI (Admin)**: Choose backup directory/USB drive, configure daily automatic backup time, run manual backup, restore from backup + Admin Recovery Key modal.

### 1.9 Pages & Components Map (Where Each Page Lives)
All pages are routed inside `src/App.jsx` (bootstrapped by `src/main.jsx`, styled by `src/styles/app.css`). Multi-window Electron entry points live in `electron/main.js` and `electron/preload.js`.

| Page / Window | Route / Tab / Condition | File Location | Components, Icons & Services Used |
|---|---|---|---|
| **Connexion** | `!currentUser` | `src/components/LoginView.jsx` | `LoginView`, `lucide-react` (`Clock`, `Lock`, `LogIn`, `ShieldAlert`, `UserCheck`), `getTranslation`, `api.login`, `api.setSimulatedTime` |
| **Membres** | `activeTab === 'members'` | `src/components/MembersView.jsx` | `MembersView` (Directory table, Profile card, Renewal box, Lost Tag box, Training Plan assignment, Registration Modal with Webcam + RFID check), `lucide-react` (`Camera`, `CreditCard`, `Dumbbell`, `Plus`, `RefreshCw`, `RotateCcw`, `Search`, `Unlink`, `UserPlus`), `cameraAdapter`, `rfidAdapter`, `formatDZD`, `formatDateFR`, `makeSvgAvatar` |
| **Écran d'Accès** | `activeTab === 'access'` or `?view=access` | `src/components/AccessScreenView.jsx` | `AccessScreenView` (GREEN/RED hero card, Quick Simulator bar, Access Logs table), `lucide-react` (`CheckCircle2`, `Monitor`, `Radio`, `ShieldAlert`, `XCircle`), `rfidAdapter`, `formatDateTimeFR` |
| **Overlay Scan 10s** | Floating in `src/App.jsx` or `?view=overlay` | `src/components/ScanOverlayCard.jsx` | `ScanOverlayCard` (10s auto-close countdown bar + manual `Fermer` button, GREEN/RED card), `lucide-react` (`CheckCircle2`, `ShieldAlert`, `X`, `XCircle`), `getTranslation` |
| **Ventes & Caisse (POS)** | `activeTab === 'pos'` | `src/components/PosAndProductsView.jsx` (`mode="pos"`) | `PosAndProductsView` (Product menu, Barcode input/simulator, Cart panel, Member link selector, Sales History table, Void Sale modal), `lucide-react` (`Barcode`, `Plus`, `ShoppingCart`, `Trash2`, `Undo2`), `barcodeAdapter`, `formatDZD`, `formatDateTimeFR` |
| **Produits & Stock** | `activeTab === 'products'` (Admin) | `src/components/PosAndProductsView.jsx` (`mode="products"`) | `PosAndProductsView` (Add/Edit product + barcode form, Products Catalog table), `formatDZD` |
| **Formules, Offres & Entraînement** | `activeTab === 'plans'` (Admin) | `src/components/PlansAndScheduleView.jsx` (`mode="plans"`) | `PlansAndScheduleView` (Plans CRUD/Archive, Offers CRUD/Toggle, Training Plans CRUD with day/time/type), `lucide-react` (`Dumbbell`, `Plus`, `Tag`), `formatDZD` |
| **Planning & Créneaux** | `activeTab === 'schedule'` (Admin) | `src/components/PlansAndScheduleView.jsx` (`mode="schedule"`) | `PlansAndScheduleView` (Strict shift toggle, Add slot form, Weekly Schedule table with `+10 min` auto-logout badge), `lucide-react` (`CalendarClock`, `Plus`, `Trash2`), `DAYS_FR`, `minutesToTime`, `timeToMinutes` |
| **Tableau Financier** | `activeTab === 'dashboard'` (Admin) | `src/components/DashboardAndExpensesView.jsx` (`mode="dashboard"`) | `DashboardAndExpensesView` (Day/Month/Custom date filters, CSV Export, 3 KPI cards, Best Sellers, Low Stock, Expiring 7j widgets), `lucide-react` (`Download`, `TrendingDown`, `TrendingUp`), `exportRowsToCsv`, `formatDZD` |
| **Dépenses** | `activeTab === 'expenses'` (Admin) | `src/components/DashboardAndExpensesView.jsx` (`mode="expenses"`) | `DashboardAndExpensesView` (Add expense form, Expenses journal table with void), `lucide-react` (`Plus`, `Undo2`), `formatDZD`, `formatDateFR` |
| **Matériel & Simulateur** | `activeTab === 'hardware'` | `src/components/HardwareAndAdminView.jsx` (`mode="hardware"`) | `HardwareAndAdminView` (USB RFID/Barcode/Webcam setup cards + Hardware & Shift/Clock simulator), `lucide-react` (`Barcode`, `Camera`, `Clock`, `Cpu`, `Radio`, `RotateCcw`), `rfidAdapter`, `barcodeAdapter` |
| **Comptes, Audit & Sauvegardes** | `activeTab === 'admin'` (Admin) | `src/components/HardwareAndAdminView.jsx` (`mode="admin"`) | `HardwareAndAdminView` (3 Staff accounts table + password/unlock, Backup folder/time + Recovery Key + Restore table, Audit Log table), `lucide-react` (`HardDriveDownload`, `KeyRound`, `ShieldCheck`, `Unlock`), `formatDateTimeFR` |

---

## 2. Backend Requirements (Electron Main Process, Security & PostgreSQL)

### 2.1 Electron Main Process & Security
- `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` on all `BrowserWindow`s (Main, Access Monitor, Scan Overlay).
- Strict `webRequest` blocker rejecting non-local network requests.
- Narrow `preload.js` bridge + runtime **Joi/Zod** schema validation on every IPC channel.
- Main-process session & **RBAC enforcement**: every query/mutation checks authenticated `role` and enforces `gender = 'male'` / `gender = 'female'` for managers; blocks unauthorized access to admin routes and opposite-gender photos.
- **Shift End Auto-Logout Engine** in main process: checks active weekly schedule every few seconds; at `shift_end + 10 minutes`, destroys manager session, logs audit event (`auto_logout_shift_end`), emits IPC event to force Login screen, and logs out all active shift state.

### 2.2 PostgreSQL 18 Database & Migrations
- Local PostgreSQL 18 cluster listening strictly on `127.0.0.1` (dedicated port, e.g. `5433`), `scram-sha-256` with random generated password sealed by `safeStorage`.
- Versioned SQL migration runner (`migrations/001_init.sql`, ...) + idempotent dev seed script.
- Tables:
  - `users` (Argon2id `password_hash`, `role`, `failed_attempts`, `locked_until`)
  - `gym_schedule` (day of week `0..6`, `start_time`, `end_time`, `gender`, `is_active`)
  - `members` (`member_number` sequence `0001+`, `gender`, `full_name_enc`, `phone_enc`, `photo_path`, `rfid_tag_hmac` UNIQUE, `rfid_tag_enc`)
  - `member_search_tokens` (HMAC blind-index prefix/word tokens for searching encrypted names)
  - `plans`, `offers`, `training_plans` (with `training_type`, `schedule_day`, `schedule_time`, `coach_name`, `price_dzd`), `member_training_plans`
  - `memberships` (snapshot `price_paid_dzd`, `plan_name_snapshot`, `start_date`, `end_date`, `bonus_days`, `status`)
  - `membership_payments` (immutable/void-only `BIGINT` DZD)
  - `access_logs` (`member_id`, `gender`, `rfid_tag_hmac`, `result`, `clock_warning`, `occurred_at`)
  - `products` (`sale_price_dzd`, `cost_price_dzd`, `stock_qty`, `barcode` UNIQUE NULL)
  - `sales` & `sale_items` (voidable with reason + stock restore in transaction)
  - `expenses` (voidable with reason)
  - `audit_logs`, `app_settings`
- DB-level rules/triggers preventing `DELETE` on financial ledger tables.

### 2.3 Cryptography & Key Management
- Master Key generated on first run; subkeys derived via HKDF-SHA256 (`encKey`, `hmacKey`, `searchKey`).
- Master Key + DB password encrypted via Electron `safeStorage` (Windows DPAPI).
- **Admin Recovery Key**: Generated at setup, wraps Master Key using Argon2id for offline recovery on a new PC.
- **AES-256-GCM** encryption for member PII fields (`full_name`, `phone`, `notes`, `rfid_tag`) and member photo files (`<userData>/photos/<uuid>.enc`).
- **Argon2id** password hashing + persistent login lockout.

### 2.4 Hardware Adapters (USB HID Discrimination)
- Separate `RfidReaderAdapter`, `BarcodeScannerAdapter`, and `CameraAdapter` interfaces so serial/SDK drivers can be swapped in later.
- Windows **Raw Input (`WM_INPUT` / `RIDEV_INPUTSINK`)** native/helper bridge capturing `hDevice` hardware IDs so USB RFID reader, USB barcode scanner, and manual keyboard typing are never confused, even when staff type in another input or window.

### 2.5 Clock Rollback, Backup/Restore & Windows Installer
- **Clock Guard**: Compare current timestamp against `MAX(occurred_at)` across logs/sales/memberships on startup and every scan.
- **Automatic Daily Encrypted Backup**: Scheduled daily + manual trigger producing an encrypted archive (`pg_dump` custom/SQL + encrypted photos + key metadata) to a chosen local folder or USB drive, plus full verified restore flow (including recovery-key unlock).
- **Offline Windows Installer**: Packages Electron app + PostgreSQL 18 binaries + offline cluster init script (`initdb`, random password, migrations) with zero internet access required.
