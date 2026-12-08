import React, { useEffect, useState } from 'react';
import { CheckCircle2, ShieldAlert, X, XCircle } from 'lucide-react';
import { getTranslation } from '../i18n/index.js';

export default function ScanOverlayCard({
  scanEvent,
  standaloneWindow = false,
  locale = 'fr',
  onClose
}) {
  const t = (key, vars) => getTranslation(locale, key, vars);
  const [secondsLeft, setSecondsLeft] = useState(10);

  useEffect(() => {
    if (!scanEvent) return;
    setSecondsLeft(10);

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onClose?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [scanEvent, onClose]);

  if (!scanEvent) return null;

  const isGranted = scanEvent.result === 'granted';
  const statusClass = isGranted ? 'granted' : 'denied';
  const containerClass = standaloneWindow
    ? `scan-overlay-window ${statusClass}`
    : `scan-overlay-float ${statusClass}`;

  const reasonLabel = scanEvent.reason
    ? t(`overlay.reasons.${scanEvent.reason}`)
    : '';

  return (
    <div className={containerClass} role="dialog" aria-label="Résultat scan RFID">
      <div className={`scan-overlay-header ${statusClass}`}>
        <div className="row" style={{ gap: 8 }}>
          {isGranted ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
          <span>{isGranted ? t('overlay.granted') : t('overlay.denied')}</span>
        </div>
        <button
          type="button"
          className="btn btn-sm"
          style={{ background: 'rgba(0,0,0,0.28)', borderColor: 'rgba(255,255,255,0.25)', color: '#fff' }}
          onClick={onClose}
          aria-label={t('overlay.close')}
        >
          <X size={14} />
          {t('overlay.close')}
        </button>
      </div>

      <div style={{ padding: 16 }}>
        <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap', gap: 14 }}>
          {scanEvent.photoDataUrl ? (
            <img
              src={scanEvent.photoDataUrl}
              alt={scanEvent.memberName || 'Membre'}
              className="avatar-lg"
              style={{ width: 88, height: 88 }}
            />
          ) : (
            <div
              className="avatar-lg"
              style={{
                width: 88,
                height: 88,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#1e293b',
                color: '#94a3b8',
                fontWeight: 700
              }}
            >
              RFID
            </div>
          )}

          <div className="stack" style={{ gap: 4, flex: 1 }}>
            <div style={{ fontSize: 18, fontWeight: 800 }}>
              {scanEvent.memberName || 'Badge inconnu'}
            </div>
            {scanEvent.memberNumber && (
              <div style={{ fontSize: 13, color: '#94a3b8' }}>
                Membre #{scanEvent.memberNumber} • Badge {scanEvent.rfidTag}
              </div>
            )}
            {!scanEvent.memberNumber && (
              <div style={{ fontSize: 13, color: '#94a3b8' }}>Badge : {scanEvent.rfidTag}</div>
            )}
            {scanEvent.planName && (
              <div style={{ fontSize: 13, marginTop: 2 }}>
                Formule : <strong>{scanEvent.planName}</strong>
              </div>
            )}
            <div style={{ marginTop: 4 }}>
              {isGranted ? (
                <span className="badge badge-green">
                  {t('overlay.daysLeft', { days: scanEvent.daysLeft })}
                </span>
              ) : (
                <span className="badge badge-red">{reasonLabel}</span>
              )}
            </div>
          </div>
        </div>

        {scanEvent.clockWarning && (
          <div className="alert alert-warning" style={{ marginTop: 12, padding: '6px 10px', fontSize: 12 }}>
            <ShieldAlert size={15} />
            <span>Alerte horloge PC détectée !</span>
          </div>
        )}
      </div>

      <div>
        <div
          style={{
            padding: '0 16px 8px',
            fontSize: 12,
            color: '#94a3b8',
            display: 'flex',
            justifyContent: 'space-between'
          }}
        >
          <span>{t('overlay.autoClose', { seconds: secondsLeft })}</span>
          <span>ESC / {t('overlay.close')}</span>
        </div>
        <div className="scan-overlay-progress">
          <div
            className="scan-overlay-progress-bar"
            style={{ width: `${(secondsLeft / 10) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
