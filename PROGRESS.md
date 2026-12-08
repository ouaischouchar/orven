# PROGRESS.md

## Current Phase
**Phase A — Frontend UI & Interactive Mock Engine (COMPLETED & TESTED)**
Next phase: **Phase B — Electron Main Process Backend, PostgreSQL 18, Encryption & Raw Input** (awaiting user UI review before backend implementation).

## Done
- [x] Created `REQUIREMENTS.md` with full Frontend and Backend requirements.
- [x] Initialized Git repository and JavaScript + React + Vite + Electron project (`package.json`, `vite.config.js`, `index.html`, `electron/main.js`, `electron/preload.js`).
- [x] Created offline styling (`src/styles/app.css`), French i18n dictionary (`src/i18n/fr.json`) + `ar.json`/`en.json` stubs + RTL direction helper (`src/i18n/index.js`).
- [x] Built integer DZD formatting, date/renewal arithmetic, CSV export, and offline SVG avatar utilities (`src/utils/format.js`).
- [x] Built hardware adapter interfaces + browser prefix listener (`src/services/hardwareAdapters.js`).
- [x] Built interactive mock backend & domain store (`src/services/mockBackend.js`) covering RBAC gender isolation, weekly Men/Women schedule + `+10 min` shift auto-logout, sequential `0001+` members, unique RFID conflict checks, snapshot membership history, early/expired renewals, training plans (day/time/type), access evaluation + clock rollback detection, integer DZD POS/void/expenses/dashboard, and recovery-key backup/restore simulation.
- [x] Built all React UI views (`LoginView.jsx`, `MembersView.jsx`, `PlansAndScheduleView.jsx`, `AccessScreenView.jsx`, `PosAndProductsView.jsx`, `DashboardAndExpensesView.jsx`, `HardwareAndAdminView.jsx`, `ScanOverlayCard.jsx`, `App.jsx`).
- [x] Added automated domain & UI integration tests (`src/test/mockBackend.test.js`, `src/test/ui.test.jsx`) — 10/10 passing.
- [x] Verified production Vite bundle (`npm run build`) and Electron main/preload syntax (`node -c`).

## In Progress
- **File**: Awaiting UI verification from user
- **Exact Next Action**: Begin Phase B — Local PostgreSQL 18 cluster setup, SQL migrations (`migrations/001_init.sql`), `pg` connection pool, Argon2id auth, and `safeStorage` + AES-256-GCM crypto module in Electron main process.

## Remaining

### Phase B — Backend, Security & Packaging
- [ ] Local PostgreSQL 18 dedicated cluster/service setup (`127.0.0.1`, random generated password) & SQL migration runner (`migrations/001_init.sql`)
- [ ] Crypto engine in Electron main process (`safeStorage`, HKDF, AES-256-GCM for PII & `.enc` photos, HMAC tag index, encrypted name search tokens, Admin Recovery Key)
- [ ] Argon2id authentication + persistent lockout + main-process RBAC enforcement + Zod IPC schemas + Shift Auto-Logout timer in main process
- [ ] Windows Raw Input USB HID discriminator (RFID vs Barcode vs Keyboard) behind adapters
- [ ] Wire all UI views to Electron IPC (`window.gymApi`) instead of `mockBackend.js`
- [ ] Real encrypted daily automatic backup (`pg_dump` + encrypted photos) & tested restore on fresh DB with recovery key
- [ ] Offline Windows installer (app + PostgreSQL 18 runtime without internet) + `README.md` + final test suite

## Decisions Made
- **Language**: Pure JavaScript (`.js` / `.jsx`), no TypeScript.
- **Currency**: Whole integer DZD directly (`BIGINT` in PostgreSQL, zero floating point).
- **Shifts & Auto-Logout**: Admin configures weekly Men/Women time slots by day & time; at `end_time + 10 minutes`, the active manager account auto-logs out and returns to the Login screen.
- **Training Plans**: Include `trainingType`, `scheduleDay`, `scheduleTime`, optional `coachName`, and `priceDzd`.
- **Scan Overlay**: RFID tag scan opens a dedicated overlay card/window (`?view=overlay` in Electron, floating overlay in browser) that auto-closes after 10 seconds and has a manual `Fermer` button.
- **Hardware Status**: Physical USB RFID reader, barcode scanner, and Logitech webcam are **untested on real hardware** in Phase A and verified via the built-in Simulator.
- **Git / GitHub Rule**: Never override `user.name`/`user.email` or user commit messages, and never interact with GitHub (`git push`/`git fetch`/`remote` commands); the user handles all GitHub interactions directly.

## Known Bugs
- None observed in Phase A UI/mock tests.

## How to Run and Test
- Run automated tests: `npm test`
- Build production frontend: `npm run build`
- Run in browser (UI preview): `npm run dev` (open `http://localhost:5173`)
- Run in Electron window (dev): `npm run electron:dev`
- Run built Electron app: `npm run electron:start`
- Demo accounts (UI phase only): `admin` / `admin123`, `hommes` / `men123`, `femmes` / `women123`
