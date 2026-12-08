import React, { useState } from 'react';
import { Clock, Lock, LogIn, ShieldAlert } from 'lucide-react';
import { getTranslation } from '../i18n/index.js';
import appLogo from '../assets/app_logo.jpg';

export default function LoginView({
  api,
  locale = 'fr',
  logoutNotice,
  onLoginSuccess,
  onClearNotice
}) {
  const t = (key, vars) => getTranslation(locale, key, vars);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [simTime, setSimTime] = useState('');

  const clockWarning = api.getClockWarning();

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const res = api.login(username, password);
      onLoginSuccess(res);
    } catch (err) {
      setError(err.message);
    }
  }

  function quickFill(u, p) {
    setUsername(u);
    setPassword(p);
    setError('');
  }

  function applySimTime(val) {
    setSimTime(val);
    api.setSimulatedTime(val || null);
  }

  return (
    <div className="login-screen">
      <div className="login-card stack">
        <div>
          <div className="brand-title">
            <img src={appLogo} alt="ORVEN GYM" className="app-logo app-logo-lg" />
            <div>
              <div>{t('appTitle')}</div>
              <div className="brand-sub">{t('appSubtitle')}</div>
            </div>
          </div>
        </div>

        {logoutNotice && (
          <div className="alert alert-warning" role="alert">
            <span>{logoutNotice}</span>
            <button type="button" className="btn btn-sm" onClick={onClearNotice}>
              OK
            </button>
          </div>
        )}

        {clockWarning && (
          <div className="alert alert-error" role="alert">
            <ShieldAlert size={18} />
            <span>
              {t('clock.warning', {
                lastTime: new Date(clockWarning.latestRecordedIso).toLocaleString('fr-FR')
              })}
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="stack">
          <h2 style={{ margin: '4px 0 0', fontSize: 18 }}>{t('auth.loginTitle')}</h2>

          {error && (
            <div className="alert alert-error" role="alert">
              <span>{error}</span>
            </div>
          )}

          <div className="field">
            <label htmlFor="login-username">{t('auth.username')}</label>
            <input
              id="login-username"
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin / hommes / femmes"
              autoFocus
            />
          </div>

          <div className="field">
            <label htmlFor="login-password">{t('auth.password')}</label>
            <input
              id="login-password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
            <LogIn size={16} />
            {t('auth.submit')}
          </button>
        </form>

        <div className="card" style={{ background: '#0d1424', padding: 12 }}>
          <div className="kpi-label" style={{ marginBottom: 8 }}>
            <Lock size={12} style={{ verticalAlign: 'middle', marginInlineEnd: 4 }} />
            Comptes de démonstration (Phase UI)
          </div>
          <div className="row">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => quickFill('admin', 'admin123')}
            >
              Admin
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => quickFill('hommes', 'men123')}
            >
              Resp. Hommes
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => quickFill('femmes', 'women123')}
            >
              Resp. Femmes
            </button>
          </div>
          <div className="row" style={{ marginTop: 10 }}>
            <Clock size={14} color="#94a3b8" />
            <label htmlFor="sim-time-login" style={{ fontSize: 12, color: '#94a3b8' }}>
              Heure simulée (test créneaux) :
            </label>
            <input
              id="sim-time-login"
              type="time"
              className="input"
              style={{ width: 110, padding: '4px 8px' }}
              value={simTime}
              onChange={(e) => applySimTime(e.target.value)}
            />
            {simTime && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => applySimTime('')}
              >
                Réel
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
