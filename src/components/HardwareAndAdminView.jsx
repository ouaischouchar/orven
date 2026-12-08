import React, { useState } from 'react';
import {
  Barcode,
  Camera,
  Clock,
  Cpu,
  HardDriveDownload,
  KeyRound,
  Radio,
  RotateCcw,
  ShieldCheck,
  Unlock
} from 'lucide-react';
import { barcodeAdapter, rfidAdapter } from '../services/hardwareAdapters.js';
import { formatDateTimeFR } from '../utils/format.js';

export default function HardwareAndAdminView({
  api,
  currentUser,
  mode = 'hardware',
  onTriggerRfidScan,
  onForceShiftCheck,
  onDataChanged
}) {
  const [, setTick] = useState(0);
  const refresh = () => {
    setTick((n) => n + 1);
    onDataChanged?.();
  };

  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  // Hardware identification & test state
  const [rfidSimInput, setRfidSimInput] = useState('RFID-1001');
  const [barcodeSimInput, setBarcodeSimInput] = useState('613000100001');
  const [identifying, setIdentifying] = useState(null);
  const [lastHardwareTest, setLastHardwareTest] = useState('');

  // Admin state
  const [newPassUserId, setNewPassUserId] = useState('');
  const [newPassValue, setNewPassValue] = useState('');
  const [backupFolder, setBackupFolder] = useState(api.getSettings().backupFolder);
  const [dailyTime, setDailyTime] = useState(api.getSettings().dailyBackupTime);
  const [recoveryKeyInput, setRecoveryKeyInput] = useState('');

  const settings = api.getSettings();

  if (mode === 'hardware') {
    return (
      <div className="stack">
        {feedback && <div className="alert alert-success">{feedback}</div>}
        {error && <div className="alert alert-error">{error}</div>}

        <div className="grid grid-3">
          <div className="card stack">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h3 className="card-title">
                <Radio size={17} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
                Lecteur RFID USB
              </h3>
              <span className="badge badge-green">Adaptateur HID</span>
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>
              Périphérique lié : <code>{settings.rfidDeviceId}</code>
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setIdentifying('rfid');
                setLastHardwareTest('Scannez un badge RFID pour identifier ce périphérique...');
              }}
            >
              Identifier le lecteur RFID
            </button>
          </div>

          <div className="card stack">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h3 className="card-title">
                <Barcode size={17} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
                Douchette Code-Barres USB
              </h3>
              <span className="badge badge-green">Adaptateur HID</span>
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>
              Périphérique lié : <code>{settings.barcodeDeviceId}</code>
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setIdentifying('barcode');
                setLastHardwareTest('Scannez un code-barres produit pour identifier ce périphérique...');
              }}
            >
              Identifier le scanner code-barres
            </button>
          </div>

          <div className="card stack">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h3 className="card-title">
                <Camera size={17} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
                Webcam USB Logitech
              </h3>
              <span className="badge badge-blue">WebRTC / MediaDevices</span>
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>
              Caméra : <code>{settings.cameraDeviceId}</code>
            </div>
            <span style={{ fontSize: 12, color: '#94a3b8' }}>
              Testée en direct depuis la fenêtre d'inscription membre.
            </span>
          </div>
        </div>

        {lastHardwareTest && (
          <div className="alert alert-warning">
            <span>{lastHardwareTest}</span>
            {identifying && (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => {
                  setFeedback(
                    identifying === 'rfid'
                      ? 'Lecteur RFID isolé et vérifié (SIM-USB-RFID-HID).'
                      : 'Scanner code-barres isolé et vérifié (SIM-USB-BARCODE-HID).'
                  );
                  setIdentifying(null);
                  setLastHardwareTest('');
                }}
              >
                Valider test simulé
              </button>
            )}
          </div>
        )}

        {/* Built-in Hardware & Scenario Simulator */}
        <div className="card stack">
          <h3 className="card-title">
            <Cpu size={17} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
            Simulateur Matériel &amp; Scénarios (Tests sans matériel physique)
          </h3>

          <div className="grid grid-2">
            <div className="card" style={{ background: '#0d1424' }}>
              <div className="field">
                <label>Simuler un scan RFID (déclenche Overlay 10s + Écran d'Accès)</label>
                <div className="row">
                  <input
                    className="input"
                    style={{ flex: 1 }}
                    value={rfidSimInput}
                    onChange={(e) => setRfidSimInput(e.target.value.toUpperCase())}
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      if (onTriggerRfidScan) onTriggerRfidScan(rfidSimInput);
                      else rfidAdapter.emitScan(rfidSimInput, 'simulator');
                      setFeedback(`Scan RFID simulé envoyé : ${rfidSimInput}`);
                    }}
                  >
                    Émettre scan RFID
                  </button>
                </div>
              </div>
            </div>

            <div className="card" style={{ background: '#0d1424' }}>
              <div className="field">
                <label>Simuler un scan Code-Barres (Caisse / Produits)</label>
                <div className="row">
                  <input
                    className="input"
                    style={{ flex: 1 }}
                    value={barcodeSimInput}
                    onChange={(e) => setBarcodeSimInput(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => {
                      barcodeAdapter.emitScan(barcodeSimInput, 'simulator');
                      setFeedback(`Scan code-barres simulé envoyé : ${barcodeSimInput}`);
                    }}
                  >
                    Émettre scan Code-Barres
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="row">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                api.setClockOffsetMinutes(-120);
                setFeedback("Horloge reculée de 2h : l'alerte horloge PC est maintenant active.");
                refresh();
              }}
            >
              <Clock size={14} />
              Simuler recul d'horloge PC (-2h)
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                api.setSimulatedTime('14:10');
                setFeedback('Heure simulée à 14:10 (fin de créneau 14:00 + 10 min).');
                onForceShiftCheck?.();
                refresh();
              }}
            >
              Simuler 14:10 (Fin créneau +10 min)
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                api.resetClock();
                setFeedback('Horloge réinitialisée à l’heure réelle.');
                refresh();
              }}
            >
              <RotateCcw size={14} />
              Réinitialiser horloge
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Admin mode: Users, Backups, Recovery Key, Audit Logs
  const users = api.listUsers();
  const backups = api.listBackups();
  const auditLogs = api.listAuditLogs(40);

  return (
    <div className="stack">
      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Staff Accounts */}
      <div className="card stack">
        <h3 className="card-title">
          <ShieldCheck size={17} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
          Comptes Personnel (3 Comptes Uniquement)
        </h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Identifiant</th>
                <th>Rôle</th>
                <th>État</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <strong>{u.username}</strong>
                  </td>
                  <td>{u.displayName}</td>
                  <td>
                    {u.lockedUntil && new Date(u.lockedUntil) > api.getNow() ? (
                      <span className="badge badge-red">Verrouillé</span>
                    ) : (
                      <span className="badge badge-green">Actif</span>
                    )}
                  </td>
                  <td>
                    <div className="row">
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          setNewPassUserId(u.id);
                          setNewPassValue('');
                        }}
                      >
                        Changer mot de passe
                      </button>
                      {u.failedAttempts > 0 && (
                        <button
                          type="button"
                          className="btn btn-sm btn-success"
                          onClick={() => {
                            api.unlockUser(u.id);
                            setFeedback(`Compte ${u.username} déverrouillé.`);
                            refresh();
                          }}
                        >
                          <Unlock size={13} />
                          Déverrouiller
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {newPassUserId && (
          <div className="row card" style={{ background: '#0d1424' }}>
            <input
              type="password"
              className="input"
              style={{ maxWidth: 260 }}
              placeholder="Nouveau mot de passe (min 4 car.)"
              value={newPassValue}
              onChange={(e) => setNewPassValue(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setError('');
                try {
                  api.updateUserPassword(newPassUserId, newPassValue);
                  setNewPassUserId('');
                  setNewPassValue('');
                  setFeedback('Mot de passe mis à jour.');
                  refresh();
                } catch (err) {
                  setError(err.message);
                }
              }}
            >
              Enregistrer
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setNewPassUserId('')}
            >
              Annuler
            </button>
          </div>
        )}
      </div>

      {/* Backups & Recovery Key */}
      <div className="card stack">
        <div className="card-header" style={{ marginBottom: 0 }}>
          <h3 className="card-title">
            <HardDriveDownload size={17} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
            Sauvegardes Chiffrées Automatiques &amp; Restauration
          </h3>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              const bak = api.createBackup();
              setFeedback(`Sauvegarde chiffrée créée : ${bak.filename}`);
              refresh();
            }}
          >
            Lancer une sauvegarde maintenant
          </button>
        </div>

        <div className="grid grid-2">
          <div className="field">
            <label>Dossier ou clé USB de sauvegarde quotidienne</label>
            <div className="row">
              <input
                className="input"
                style={{ flex: 1 }}
                value={backupFolder}
                onChange={(e) => setBackupFolder(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  api.updateSettings({ backupFolder, dailyBackupTime: dailyTime });
                  setFeedback('Paramètres de sauvegarde mis à jour.');
                  refresh();
                }}
              >
                Enregistrer
              </button>
            </div>
          </div>
          <div className="field">
            <label>Heure de sauvegarde automatique quotidienne</label>
            <input
              type="time"
              className="input"
              value={dailyTime}
              onChange={(e) => setDailyTime(e.target.value)}
            />
          </div>
        </div>

        <div className="alert alert-warning">
          <KeyRound size={17} />
          <div>
            <strong>Clé de Récupération Administrateur (Nouveau PC) :</strong>{' '}
            <code>{settings.recoveryKey}</code>
          </div>
        </div>

        <div className="field">
          <label>Clé de récupération pour tester la restauration :</label>
          <input
            className="input"
            style={{ maxWidth: 420 }}
            value={recoveryKeyInput}
            onChange={(e) => setRecoveryKeyInput(e.target.value)}
            placeholder="Collez la clé de récupération ci-dessus pour restaurer"
          />
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Fichier</th>
                <th>Date</th>
                <th>Dossier cible</th>
                <th>Taille</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {backups.map((b) => (
                <tr key={b.id}>
                  <td>
                    <code>{b.filename}</code>
                  </td>
                  <td style={{ fontSize: 12 }}>{formatDateTimeFR(b.createdAt)}</td>
                  <td style={{ fontSize: 12 }}>{b.targetFolder}</td>
                  <td>{b.sizeLabel}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => {
                        setError('');
                        try {
                          api.restoreBackup(b.id, recoveryKeyInput);
                          setFeedback(`Restauration vérifiée depuis ${b.filename}.`);
                          refresh();
                        } catch (err) {
                          setError(err.message);
                        }
                      }}
                    >
                      Restaurer
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Log */}
      <div className="card stack">
        <div className="card-header" style={{ marginBottom: 0 }}>
          <h3 className="card-title">Journal d'Audit (Qui a fait quoi)</h3>
          <span style={{ fontSize: 12, color: '#94a3b8' }}>Connecté : {currentUser.username}</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Acteur</th>
                <th>Action</th>
                <th>Détails</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((a) => (
                <tr key={a.id}>
                  <td style={{ fontSize: 12 }}>{formatDateTimeFR(a.occurredAt)}</td>
                  <td>
                    <strong>{a.actorUsername}</strong>
                  </td>
                  <td>
                    <code>{a.action}</code>
                  </td>
                  <td style={{ fontSize: 13 }}>{a.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
