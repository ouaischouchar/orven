import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  CalendarClock,
  Cpu,
  LogOut,
  Package,
  Radio,
  Receipt,
  Settings,
  ShieldAlert,
  ShoppingCart,
  Tag,
  Users
} from 'lucide-react';
import appLogo from './assets/app_logo.jpg';
import { api as defaultApi } from './services/mockBackend.js';
import {
  attachBrowserScannerListener,
  barcodeAdapter,
  rfidAdapter
} from './services/hardwareAdapters.js';
import { getDirection, getTranslation } from './i18n/index.js';
import LoginView from './components/LoginView.jsx';
import MembersView from './components/MembersView.jsx';
import AccessScreenView from './components/AccessScreenView.jsx';
import PlansAndScheduleView from './components/PlansAndScheduleView.jsx';
import PosAndProductsView from './components/PosAndProductsView.jsx';
import DashboardAndExpensesView from './components/DashboardAndExpensesView.jsx';
import HardwareAndAdminView from './components/HardwareAndAdminView.jsx';
import ScanOverlayCard from './components/ScanOverlayCard.jsx';

export default function App({ api = defaultApi }) {
  const queryParams = useMemo(
    () => new URLSearchParams(typeof window !== 'undefined' ? window.location.search : ''),
    []
  );
  const windowView = queryParams.get('view') || 'main';

  const [locale, setLocale] = useState('fr');
  const [currentUser, setCurrentUser] = useState(() => api.getCurrentUser());
  const [activeTab, setActiveTab] = useState('members');
  const [logoutNotice, setLogoutNotice] = useState('');
  const [lastScan, setLastScan] = useState(null);
  const [overlayScan, setOverlayScan] = useState(null);
  const [, setTick] = useState(0);

  const channelRef = useRef(null);
  const t = (key, vars) => getTranslation(locale, key, vars);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = getDirection(locale);
  }, [locale]);

  // Multi-window BroadcastChannel + Electron IPC listener for overlay window
  useEffect(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      channelRef.current = new BroadcastChannel('orven_gym_channel');
      channelRef.current.onmessage = (e) => {
        if (e.data?.type === 'ACCESS_SCAN') {
          setLastScan(e.data.payload);
          if (windowView === 'main') {
            setOverlayScan(e.data.payload);
          }
        }
      };
    }

    let unsubOverlay = null;
    if (windowView === 'overlay' && window.gymElectron?.onOverlayData) {
      unsubOverlay = window.gymElectron.onOverlayData((data) => {
        setOverlayScan(data);
      });
    }

    return () => {
      channelRef.current?.close();
      unsubOverlay?.();
    };
  }, [windowView]);

  const handleRfidAccessScan = useCallback(
    (uid) => {
      const result = api.scanAccessTag(uid);
      setLastScan(result);
      setOverlayScan(result);
      channelRef.current?.postMessage({ type: 'ACCESS_SCAN', payload: result });
      if (window.gymElectron?.showScanOverlay) {
        window.gymElectron.showScanOverlay(result);
      }
      setTick((n) => n + 1);
      return result;
    },
    [api]
  );

  // Global scanner adapters (only trigger access overlay when not editing inside an explicit input)
  useEffect(() => {
    if (windowView === 'overlay') return;

    const unsubRfid = rfidAdapter.subscribe((evt) => {
      if (evt.source === 'hardware') {
        handleRfidAccessScan(evt.uid);
      }
    });

    const detachKeyboard = attachBrowserScannerListener({
      onRfid: (uid) => rfidAdapter.emitScan(uid, 'hardware'),
      onBarcode: (code) => barcodeAdapter.emitScan(code, 'hardware'),
      isCaptureDisabled: () => false
    });

    return () => {
      unsubRfid();
      detachKeyboard();
    };
  }, [windowView, handleRfidAccessScan]);

  // Shift-end auto-logout (+10 min) polling
  const runShiftCheck = useCallback(() => {
    if (!currentUser) return;
    const res = api.checkAutoLogout();
    if (res.shouldLogout) {
      setCurrentUser(null);
      setLogoutNotice(t('auth.shiftAutoLoggedOut'));
    } else {
      setTick((n) => n + 1);
    }
  }, [api, currentUser, locale]);

  useEffect(() => {
    if (!currentUser || currentUser.role === 'admin') return;
    const id = setInterval(runShiftCheck, 15000);
    return () => clearInterval(id);
  }, [currentUser, runShiftCheck]);

  // Dedicated standalone Electron Overlay window (?view=overlay)
  if (windowView === 'overlay') {
    return (
      <ScanOverlayCard
        scanEvent={overlayScan}
        standaloneWindow
        locale={locale}
        onClose={() => {
          if (window.gymElectron?.closeScanOverlay) {
            window.gymElectron.closeScanOverlay();
          } else {
            window.close();
          }
        }}
      />
    );
  }

  // Dedicated standalone 2nd-monitor Access Screen (?view=access)
  if (windowView === 'access') {
    return (
      <AccessScreenView
        api={api}
        lastScan={lastScan}
        standalone
        locale={locale}
        onTriggerScan={handleRfidAccessScan}
      />
    );
  }

  if (!currentUser) {
    return (
      <LoginView
        api={api}
        locale={locale}
        logoutNotice={logoutNotice}
        onClearNotice={() => setLogoutNotice('')}
        onLoginSuccess={({ user }) => {
          setCurrentUser(user);
          setLogoutNotice('');
          setActiveTab(user.role === 'admin' ? 'dashboard' : 'members');
        }}
      />
    );
  }

  const isAdmin = currentUser.role === 'admin';
  const shiftStatus = api.getShiftStatus();
  const clockWarning = api.getClockWarning();

  const navItems = [
    ...(isAdmin
      ? [{ id: 'dashboard', label: t('nav.dashboard'), icon: BarChart3 }]
      : []),
    { id: 'members', label: t('nav.members'), icon: Users },
    { id: 'access', label: t('nav.access'), icon: Radio },
    { id: 'pos', label: t('nav.pos'), icon: ShoppingCart },
    ...(isAdmin
      ? [
          { id: 'plans', label: t('nav.plans'), icon: Tag },
          { id: 'schedule', label: t('nav.schedule'), icon: CalendarClock },
          { id: 'products', label: t('nav.products'), icon: Package },
          { id: 'expenses', label: t('nav.expenses'), icon: Receipt }
        ]
      : []),
    { id: 'hardware', label: t('nav.hardware'), icon: Cpu },
    ...(isAdmin
      ? [{ id: 'admin', label: t('nav.admin'), icon: Settings }]
      : [])
  ];

  const resolvedTab = navItems.some((n) => n.id === activeTab) ? activeTab : navItems[0].id;

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand-box">
          <div className="brand-title">
            <img src={appLogo} alt="ORVEN GYM" className="app-logo" />
            <span>{t('appTitle')}</span>
          </div>
          <div className="brand-sub">{t('roles.' + currentUser.role)}</div>
        </div>

        <nav className="stack" style={{ gap: 4, flex: 1 }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-btn ${resolvedTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="stack" style={{ gap: 8, paddingTop: 10, borderTop: '1px solid #2b3850' }}>
          <select
            aria-label="Langue"
            className="select"
            value={locale}
            onChange={(e) => setLocale(e.target.value)}
          >
            <option value="fr">Français (FR)</option>
            <option value="ar">العربية (AR - Aperçu)</option>
            <option value="en">English (EN - Preview)</option>
          </select>

          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              api.logout('manual');
              setCurrentUser(null);
            }}
          >
            <LogOut size={16} />
            {t('auth.logout')}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-area">
        <header className="topbar">
          <div className="row">
            <strong>{navItems.find((n) => n.id === resolvedTab)?.label}</strong>
            {currentUser.role === 'men_manager' && (
              <span className="badge badge-blue">Section Hommes uniquement</span>
            )}
            {currentUser.role === 'women_manager' && (
              <span className="badge badge-pink">Section Femmes uniquement</span>
            )}
            {currentUser.role === 'admin' && (
              <span className="badge badge-green">Accès complet Administrateur</span>
            )}
          </div>

          <div className="row" style={{ fontSize: 12, color: '#94a3b8' }}>
            {shiftStatus?.slot && (
              <span className="badge badge-amber">
                {t('auth.shiftStatus', {
                  section: shiftStatus.slot.gender === 'male' ? 'Hommes' : 'Femmes',
                  start: shiftStatus.slot.startTime,
                  end: shiftStatus.slot.endTime,
                  logoutAt: shiftStatus.logoutAt
                })}
              </span>
            )}
            <span>{api.getNow().toLocaleTimeString('fr-FR')}</span>
          </div>
        </header>

        <main className="page-content">
          {clockWarning && (
            <div className="alert alert-error" style={{ marginBottom: 16 }}>
              <ShieldAlert size={18} />
              <span>
                {t('clock.warning', {
                  lastTime: new Date(clockWarning.latestRecordedIso).toLocaleString('fr-FR')
                })}
              </span>
            </div>
          )}

          {resolvedTab === 'members' && (
            <MembersView
              api={api}
              currentUser={currentUser}
              onDataChanged={() => setTick((n) => n + 1)}
            />
          )}
          {resolvedTab === 'access' && (
            <AccessScreenView
              api={api}
              lastScan={lastScan}
              locale={locale}
              onTriggerScan={handleRfidAccessScan}
            />
          )}
          {resolvedTab === 'pos' && (
            <PosAndProductsView
              api={api}
              currentUser={currentUser}
              mode="pos"
              onDataChanged={() => setTick((n) => n + 1)}
            />
          )}
          {resolvedTab === 'plans' && isAdmin && (
            <PlansAndScheduleView
              api={api}
              mode="plans"
              onDataChanged={() => setTick((n) => n + 1)}
            />
          )}
          {resolvedTab === 'schedule' && isAdmin && (
            <PlansAndScheduleView
              api={api}
              mode="schedule"
              onDataChanged={() => setTick((n) => n + 1)}
            />
          )}
          {resolvedTab === 'products' && isAdmin && (
            <PosAndProductsView
              api={api}
              currentUser={currentUser}
              mode="products"
              onDataChanged={() => setTick((n) => n + 1)}
            />
          )}
          {resolvedTab === 'expenses' && isAdmin && (
            <DashboardAndExpensesView
              api={api}
              mode="expenses"
              onDataChanged={() => setTick((n) => n + 1)}
            />
          )}
          {resolvedTab === 'dashboard' && isAdmin && (
            <DashboardAndExpensesView
              api={api}
              mode="dashboard"
              onDataChanged={() => setTick((n) => n + 1)}
            />
          )}
          {resolvedTab === 'hardware' && (
            <HardwareAndAdminView
              api={api}
              currentUser={currentUser}
              mode="hardware"
              onTriggerRfidScan={handleRfidAccessScan}
              onForceShiftCheck={runShiftCheck}
              onDataChanged={() => setTick((n) => n + 1)}
            />
          )}
          {resolvedTab === 'admin' && isAdmin && (
            <HardwareAndAdminView
              api={api}
              currentUser={currentUser}
              mode="admin"
              onDataChanged={() => setTick((n) => n + 1)}
            />
          )}
        </main>
      </div>

      {/* 10-second closable Scan Popup Overlay */}
      {overlayScan && !window.gymElectron?.isElectron && (
        <ScanOverlayCard
          scanEvent={overlayScan}
          locale={locale}
          onClose={() => setOverlayScan(null)}
        />
      )}
    </div>
  );
}
