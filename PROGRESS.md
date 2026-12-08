# PROGRESS.md

## Current Phase
**Phase A — UI & Interactive Prototype (JavaScript + React + Electron Shell)**

## Done
- [x] Agreed architecture, database schema, JavaScript stack, DZD integer currency, weekly shift auto-logout (+10 min), and UI-first workflow.
- [x] Created `REQUIREMENTS.md` with full Frontend and Backend specifications.

## In Progress
- **File**: `package.json` / project scaffold
- **Exact Next Action**: Initialize Git repository and scaffold the JavaScript + React + Vite + Electron project structure with offline assets and French i18n.

## Remaining

### Phase A — Frontend UI & Interactive Mock Engine (Current Focus)
- [ ] Initialize Git & JavaScript project (`package.json`, Vite, React, Electron JS entry, Vitest/Testing Library)
- [ ] Offline CSS design system, local fonts/icons (`lucide-react`), French i18n dictionary (`fr.json`) + `ar`/`en` stubs
- [ ] Interactive Mock Data & State Engine (`src/services/mockBackend.js`) + `src/services/api.js` abstraction
- [ ] Login screen + Shift Auto-Logout Engine (`end_time + 10 min` auto-logout for Men's/Women's managers) + Clock Rollback banner
- [ ] Members UI: Registration (name, auto-gender, phone, plan, start date, USB webcam capture + retake, RFID scan + conflict check), Directory & Search (tag/name/`0001`), Profile, Lost Tag replace/unassign, Renewals
- [ ] Plans, Offers, Training Plans (day/time/training type) & Weekly Gender Schedule UI (Admin)
- [ ] Access Screen (2nd monitor full-screen) + 10-second auto-dismiss / manually closable Scan Popup Overlay
- [ ] Products Catalog, POS Sales (menu + barcode scan, quantity, optional member link, void with reason)
- [ ] Expenses & Financial Dashboard (DZD, day/month/custom range, Men/Women & Memberships/Products splits, best sellers, low stock, expiring memberships, CSV export)
- [ ] Hardware Setup & Simulator panel, Staff/Audit UI, Backup/Restore & Recovery Key UI
- [ ] Run automated UI tests + production build verification & manual Electron UI check

### Phase B — Backend & Packaging
- [ ] Electron main process security (`contextIsolation`, `sandbox`, `nodeIntegration: false`, offline CSP, Zod IPC validation, RBAC enforcement)
- [ ] Local PostgreSQL 18 cluster setup, SQL migrations, seed script
- [ ] Cryptography (`safeStorage`, HKDF, AES-256-GCM for PII & `.enc` photos, HMAC tag index, encrypted name search tokens, Admin Recovery Key, Argon2id + lockout)
- [ ] Windows Raw Input USB HID adapter (RFID vs Barcode vs Keyboard discrimination) + real 2nd-monitor & `alwaysOnTop` Scan Overlay Electron windows
- [ ] Real backend wiring for Members, Plans/Offers/Training/Schedule + shift auto-logout, Access Screen, POS/Expenses/Dashboard
- [ ] Automatic daily encrypted backup + tested restore (including recovery key)
- [ ] Offline Windows Installer + PostgreSQL offline setup + `README.md` + final test suite

## Decisions Made
- **Language**: JavaScript (`.js` / `.jsx`), no TypeScript.
- **Currency**: Whole integer DZD directly (`BIGINT` in PostgreSQL, zero floating point).
- **Shifts & Auto-Logout**: Admin defines weekly Men/Women time slots by day & time; at `end_time + 10 minutes`, the active manager session and member shift state automatically log out and return to the Login screen.
- **Training Plans**: Include training type, special day(s) & time slot, optional coach & price in DZD, assignable to members.
- **Scan Overlay**: RFID tag scan displays a dedicated overlay window that auto-closes after 10 seconds and can be closed manually.
- **Build Order**: Build and test the full UI first using a clean service abstraction + simulator/mock store, then build and wire the PostgreSQL + Electron backend.

## Known Bugs
- None yet.

## How to Run and Test
- *(Will be updated as soon as `package.json` and test scripts are created.)*
