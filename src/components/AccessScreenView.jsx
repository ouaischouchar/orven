import React, { useState } from 'react';
import { CheckCircle2, Monitor, Radio, ShieldAlert, XCircle } from 'lucide-react';
import { rfidAdapter } from '../services/hardwareAdapters.js';
import { getTranslation } from '../i18n/index.js';
import { formatDateTimeFR } from '../utils/format.js';
import appLogo from '../assets/app_logo.jpg';

export default function AccessScreenView({
  api,
  lastScan,
  standalone = false,
  onTriggerScan,
  locale = 'fr'
}) {
  const t = (key, vars) => getTranslation(locale, key, vars);
  const [manualTag, setManualTag] = useState('');

  const logs = api.listAccessLogs(15);
  const clockWarning = api.getClockWarning();
  const now = api.getNow();
  const shiftStatus = api.getShiftStatus();

  const isGranted = lastScan?.result === 'granted';
  const heroClass = lastScan ? (isGranted ? 'granted' : 'denied') : '';
  const reasonText = lastScan?.reason ? t(`overlay.reasons.${lastScan.reason}`) : '';

  function simulateScan(uid) {
    if (onTriggerScan) {
      onTriggerScan(uid);
    } else {
      rfidAdapter.emitScan(uid, 'simulator');
    }
  }

  return (
    <div className={standalone ? 'access-fullscreen' : 'stack'}>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div className="row">
          <img src={appLogo} alt="ORVEN GYM" className="app-logo" />
          <div>
            <h2 style={{ margin: 0, fontSize: standalone ? 24 : 18 }}>
              Contrôle d'Accès en Temps Réel
            </h2>
            <div style={{ fontSize: 13, color: '#94a3b8' }}>
              Heure système : {now.toLocaleTimeString('fr-FR')} •{' '}
              {shiftStatus?.slot
                ? `Créneau actif : ${shiftStatus.slot.label} (${shiftStatus.slot.startTime} - ${shiftStatus.slot.endTime})`
                : 'Mode Administrateur / Supervision'}
            </div>
          </div>
        </div>

        {!standalone && (
          <div className="row">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                if (window.gymElectron?.openAccessWindow) {
                  window.gymElectron.openAccessWindow();
                } else {
                  window.open(`${window.location.pathname}?view=access`, '_blank');
                }
              }}
            >
              <Monitor size={15} />
              Ouvrir sur 2ᵉ écran (Plein écran)
            </button>
          </div>
        )}
      </div>

      {clockWarning && (
        <div className="alert alert-error">
          <ShieldAlert size={18} />
          <span>
            {t('clock.warning', {
              lastTime: new Date(clockWarning.latestRecordedIso).toLocaleString('fr-FR')
            })}
          </span>
        </div>
      )}

      {/* Main Status Card */}
      <div className={`access-hero ${heroClass}`} style={{ minHeight: standalone ? 340 : 230 }}>
        {!lastScan ? (
          <div className="stack" style={{ alignItems: 'center', textAlign: 'center' }}>
            <Radio size={48} color="#3b82f6" />
            <div style={{ fontSize: 22, fontWeight: 800 }}>En attente d'un badge RFID...</div>
            <div style={{ color: '#94a3b8' }}>
              Présentez le badge devant le lecteur USB pour vérifier l'abonnement.
            </div>
          </div>
        ) : (
          <div className="row" style={{ gap: 28, alignItems: 'center', justifyContent: 'center' }}>
            {lastScan.photoDataUrl && (
              <img
                src={lastScan.photoDataUrl}
                alt={lastScan.memberName || 'Membre'}
                className="avatar-lg"
                style={{ width: 140, height: 140 }}
              />
            )}
            <div className="stack" style={{ gap: 8 }}>
              <div
                className="row"
                style={{
                  fontSize: 28,
                  fontWeight: 900,
                  color: isGranted ? '#4ade80' : '#f87171'
                }}
              >
                {isGranted ? <CheckCircle2 size={32} /> : <XCircle size={32} />}
                <span>{isGranted ? t('overlay.granted') : t('overlay.denied')}</span>
              </div>

              <div style={{ fontSize: 24, fontWeight: 800 }}>
                {lastScan.memberName || 'Badge inconnu'}
              </div>

              {lastScan.memberNumber && (
                <div style={{ fontSize: 15, color: '#cbd5e1' }}>
                  Membre #{lastScan.memberNumber} • {lastScan.planName}
                </div>
              )}

              <div>
                {isGranted ? (
                  <span className="badge badge-green" style={{ fontSize: 15, padding: '6px 14px' }}>
                    {t('overlay.daysLeft', { days: lastScan.daysLeft })}
                  </span>
                ) : (
                  <span className="badge badge-red" style={{ fontSize: 15, padding: '6px 14px' }}>
                    {reasonText}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Simulator Controls for UI testing */}
      <div className="card">
        <div className="card-header" style={{ marginBottom: 10 }}>
          <h4 className="card-title" style={{ fontSize: 14 }}>
            Test Rapide / Simulation Scan RFID (déclenche aussi la fenêtre Overlay 10s)
          </h4>
        </div>
        <div className="row">
          <button
            type="button"
            className="btn btn-success btn-sm"
            onClick={() => simulateScan('RFID-1001')}
          >
            Scan #0001 Amine (Valide)
          </button>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => simulateScan('RFID-1003')}
          >
            Scan #0003 Mehdi (Expiré)
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => simulateScan('RFID-2001')}
          >
            Scan #0004 Meriem (Femme)
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => simulateScan('RFID-9999')}
          >
            Scan Badge Inconnu
          </button>
          <div className="row" style={{ marginInlineStart: 'auto' }}>
            <input
              className="input"
              style={{ width: 160 }}
              placeholder="Tag manuel..."
              value={manualTag}
              onChange={(e) => setManualTag(e.target.value.toUpperCase())}
            />
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                if (manualTag.trim()) simulateScan(manualTag);
              }}
            >
              Simuler
            </button>
          </div>
        </div>
      </div>

      {/* Access Logs */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Derniers Passages Enregistrés</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Heure</th>
                <th>Membre</th>
                <th>Badge</th>
                <th>Résultat</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td style={{ fontSize: 12 }}>{formatDateTimeFR(l.occurredAt)}</td>
                  <td>
                    {l.memberName ? `#${l.memberNumber} — ${l.memberName}` : 'Inconnu'}
                  </td>
                  <td>
                    <code>{l.rfidTag}</code>
                  </td>
                  <td>
                    {l.result === 'granted' ? (
                      <span className="badge badge-green">Autorisé ({l.daysLeft} j)</span>
                    ) : (
                      <span className="badge badge-red">
                        {t(`overlay.reasons.${l.reason || 'unknown_tag'}`)}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
