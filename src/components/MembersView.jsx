import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CreditCard,
  Dumbbell,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Unlink,
  UserPlus
} from 'lucide-react';
import { cameraAdapter, rfidAdapter } from '../services/hardwareAdapters.js';
import { formatDZD, formatDateFR, makeSvgAvatar, todayIso } from '../utils/format.js';

export default function MembersView({ api, currentUser, onDataChanged }) {
  const [query, setQuery] = useState('');
  const [members, setMembers] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Registration form state
  const defaultGender = currentUser.role === 'women_manager' ? 'female' : 'male';
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState(defaultGender);
  const [phone, setPhone] = useState('');
  const [planId, setPlanId] = useState('');
  const [offerId, setOfferId] = useState('');
  const [startDate, setStartDate] = useState(todayIso());
  const [rfidTag, setRfidTag] = useState('');
  const [rfidConflict, setRfidConflict] = useState(null);
  const [photoDataUrl, setPhotoDataUrl] = useState('');

  // Webcam state
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');

  // Renewal & tag replacement state on profile
  const [renewPlanId, setRenewPlanId] = useState('');
  const [renewOfferId, setRenewOfferId] = useState('');
  const [replaceTagInput, setReplaceTagInput] = useState('');
  const [assignTrainingId, setAssignTrainingId] = useState('');

  const plans = api.listPlans();
  const offers = api.listOffers().filter((o) => o.isActive);
  const trainingPlans = api.listTrainingPlans();

  function refreshMembers(searchVal = query) {
    const list = api.listMembers(searchVal);
    setMembers(list);
    if (selectedId && !list.some((m) => m.id === selectedId)) {
      setSelectedId(list[0]?.id || null);
    }
  }

  useEffect(() => {
    refreshMembers(query);
  }, [query]);

  useEffect(() => {
    if (plans.length && !planId) setPlanId(plans[0].id);
    if (plans.length && !renewPlanId) setRenewPlanId(plans[0].id);
    if (trainingPlans.length && !assignTrainingId) setAssignTrainingId(trainingPlans[0].id);
  }, [plans.length, trainingPlans.length]);

  useEffect(() => {
    // Allow RFID scan while modal or search is open
    const unsub = rfidAdapter.subscribe((evt) => {
      if (showRegisterModal) {
        setRfidTag(evt.uid);
        const check = api.checkRfidAvailability(evt.uid);
        setRfidConflict(check.available ? null : check.holder);
      } else {
        setQuery(evt.uid);
      }
    });
    return unsub;
  }, [showRegisterModal]);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }

  async function startCamera() {
    setCameraError('');
    try {
      const stream = await cameraAdapter.startStream();
      streamRef.current = stream;
      setCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setCameraError(err.message || 'Webcam USB non détectée.');
    }
  }

  function captureWebcamPhoto() {
    const snap = cameraAdapter.captureFromVideo(videoRef.current);
    if (snap) {
      setPhotoDataUrl(snap);
      stopCamera();
    }
  }

  function simulatePhoto() {
    const initials =
      fullName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() || '')
        .join('') || 'CAM';
    setPhotoDataUrl(makeSvgAvatar(initials, gender === 'female' ? '#db2777' : '#2563eb'));
    stopCamera();
  }

  function handleRfidChange(val) {
    const upper = val.toUpperCase();
    setRfidTag(upper);
    if (upper.trim()) {
      const check = api.checkRfidAvailability(upper);
      setRfidConflict(check.available ? null : check.holder);
    } else {
      setRfidConflict(null);
    }
  }

  function handleRegisterSubmit(e) {
    e.preventDefault();
    setError('');
    setFeedback('');
    try {
      const created = api.registerMember({
        fullName,
        gender: currentUser.role === 'admin' ? gender : defaultGender,
        phone,
        planId,
        offerId: offerId || null,
        startDate,
        photoDataUrl,
        rfidTag
      });
      setShowRegisterModal(false);
      stopCamera();
      setFullName('');
      setPhone('');
      setRfidTag('');
      setRfidConflict(null);
      setPhotoDataUrl('');
      refreshMembers(query);
      setSelectedId(created.id);
      setFeedback(`Membre #${created.memberNumber} (${created.fullName}) inscrit avec succès.`);
      onDataChanged?.();
    } catch (err) {
      setError(err.message);
    }
  }

  const selectedMember = members.find((m) => m.id === selectedId) || null;

  function handleRenew() {
    if (!selectedMember) return;
    setError('');
    try {
      const res = api.renewMembership({
        memberId: selectedMember.id,
        planId: renewPlanId,
        offerId: renewOfferId || null
      });
      refreshMembers(query);
      setFeedback(
        `Abonnement renouvelé pour #${res.member.memberNumber} jusqu'au ${formatDateFR(res.membership.endDate)} (${formatDZD(res.membership.pricePaidDzd)}).`
      );
      onDataChanged?.();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleReplaceTag(newTag) {
    if (!selectedMember) return;
    setError('');
    try {
      api.replaceOrUnassignTag(selectedMember.id, newTag);
      setReplaceTagInput('');
      refreshMembers(query);
      setFeedback(newTag ? 'Nouveau badge attribué.' : 'Badge dissocié (perdu/retiré).');
      onDataChanged?.();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleAssignTraining() {
    if (!selectedMember || !assignTrainingId) return;
    setError('');
    try {
      api.assignTrainingPlan(selectedMember.id, assignTrainingId);
      refreshMembers(query);
      setFeedback("Programme d'entraînement attribué.");
      onDataChanged?.();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="stack">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div className="row" style={{ flex: 1, maxWidth: 460 }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search
              size={16}
              style={{ position: 'absolute', left: 10, top: 10, color: '#94a3b8' }}
            />
            <input
              className="input"
              style={{ paddingLeft: 34 }}
              placeholder="Rechercher par nom, n° (0001) ou badge RFID..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          {query && (
            <button type="button" className="btn btn-sm" onClick={() => setQuery('')}>
              Effacer
            </button>
          )}
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setError('');
            setGender(defaultGender);
            setShowRegisterModal(true);
          }}
        >
          <UserPlus size={16} />
          Nouveau Membre
        </button>
      </div>

      {feedback && <div className="alert alert-success">{feedback}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        {/* Directory table */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Liste des Membres ({members.length})</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Membre</th>
                  <th>Badge</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr
                    key={m.id}
                    onClick={() => setSelectedId(m.id)}
                    style={{
                      cursor: 'pointer',
                      background: m.id === selectedId ? 'rgba(59,130,246,0.14)' : 'transparent'
                    }}
                  >
                    <td>
                      <div className="row" style={{ flexWrap: 'nowrap' }}>
                        <img src={m.photoDataUrl} alt={m.fullName} className="avatar" />
                        <div>
                          <div style={{ fontWeight: 700 }}>
                            #{m.memberNumber} — {m.fullName}
                          </div>
                          <div style={{ fontSize: 12, color: '#94a3b8' }}>
                            <span className={`badge ${m.gender === 'male' ? 'badge-blue' : 'badge-pink'}`}>
                              {m.gender === 'male' ? 'Homme' : 'Femme'}
                            </span>
                            {m.phone ? ` • ${m.phone}` : ''}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <code style={{ fontSize: 12 }}>{m.rfidTag || 'Aucun'}</code>
                    </td>
                    <td>
                      {m.isMembershipActive ? (
                        <span className="badge badge-green">Actif ({m.daysLeft} j)</span>
                      ) : (
                        <span className="badge badge-red">Expiré</span>
                      )}
                    </td>
                  </tr>
                ))}
                {members.length === 0 && (
                  <tr>
                    <td colSpan={3} style={{ textAlign: 'center', color: '#94a3b8' }}>
                      Aucun membre trouvé.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Profile Detail */}
        <div className="card">
          {!selectedMember ? (
            <div style={{ color: '#94a3b8', textAlign: 'center', padding: 32 }}>
              Sélectionnez un membre pour afficher son dossier, renouveler ou gérer son badge.
            </div>
          ) : (
            <div className="stack">
              <div className="row" style={{ alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div className="row" style={{ alignItems: 'center' }}>
                  <img
                    src={selectedMember.photoDataUrl}
                    alt={selectedMember.fullName}
                    className="avatar-lg"
                  />
                  <div className="stack" style={{ gap: 4 }}>
                    <div style={{ fontSize: 20, fontWeight: 800 }}>
                      #{selectedMember.memberNumber} — {selectedMember.fullName}
                    </div>
                    <div className="row">
                      <span
                        className={`badge ${
                          selectedMember.gender === 'male' ? 'badge-blue' : 'badge-pink'
                        }`}
                      >
                        {selectedMember.gender === 'male' ? 'Homme' : 'Femme'}
                      </span>
                      {selectedMember.isMembershipActive ? (
                        <span className="badge badge-green">
                          Actif • {selectedMember.daysLeft} j restants
                        </span>
                      ) : (
                        <span className="badge badge-red">Abonnement expiré</span>
                      )}
                    </div>
                    <div style={{ fontSize: 13, color: '#94a3b8' }}>
                      Téléphone : {selectedMember.phone || 'Non renseigné'}
                    </div>
                    <div style={{ fontSize: 13, color: '#94a3b8' }}>
                      Badge RFID : <strong>{selectedMember.rfidTag || 'Non attribué'}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Renewal Box */}
              <div className="card" style={{ background: '#0d1424' }}>
                <div className="card-header" style={{ marginBottom: 10 }}>
                  <h4 className="card-title" style={{ fontSize: 14 }}>
                    <RefreshCw size={14} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
                    Renouveler l'abonnement
                  </h4>
                  <span style={{ fontSize: 12, color: '#94a3b8' }}>
                    {selectedMember.isMembershipActive
                      ? `Prolonge après le ${formatDateFR(selectedMember.currentMembership?.endDate)}`
                      : "Démarre aujourd'hui"}
                  </span>
                </div>
                <div className="grid grid-2">
                  <div className="field">
                    <label>Formule</label>
                    <select
                      className="select"
                      value={renewPlanId}
                      onChange={(e) => setRenewPlanId(e.target.value)}
                    >
                      {plans.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({formatDZD(p.priceDzd)})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>Offre (optionnel)</label>
                    <select
                      className="select"
                      value={renewOfferId}
                      onChange={(e) => setRenewOfferId(e.target.value)}
                    >
                      <option value="">Aucune offre</option>
                      {offers.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div style={{ marginTop: 10 }}>
                  <button type="button" className="btn btn-success btn-sm" onClick={handleRenew}>
                    Valider le renouvellement
                  </button>
                </div>
              </div>

              {/* Lost / Replace RFID Tag */}
              <div className="card" style={{ background: '#0d1424' }}>
                <div className="card-header" style={{ marginBottom: 8 }}>
                  <h4 className="card-title" style={{ fontSize: 14 }}>
                    <CreditCard size={14} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
                    Gestion Badge RFID (Perte / Remplacement)
                  </h4>
                </div>
                <div className="row">
                  <input
                    className="input"
                    style={{ flex: 1 }}
                    placeholder="Nouveau code badge (ex: RFID-9901)"
                    value={replaceTagInput}
                    onChange={(e) => setReplaceTagInput(e.target.value.toUpperCase())}
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={!replaceTagInput.trim()}
                    onClick={() => handleReplaceTag(replaceTagInput)}
                  >
                    Remplacer
                  </button>
                  {selectedMember.rfidTag && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleReplaceTag(null)}
                    >
                      <Unlink size={13} />
                      Retirer badge
                    </button>
                  )}
                </div>
              </div>

              {/* Training Plan Assignment */}
              <div className="card" style={{ background: '#0d1424' }}>
                <div className="card-header" style={{ marginBottom: 8 }}>
                  <h4 className="card-title" style={{ fontSize: 14 }}>
                    <Dumbbell size={14} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
                    Programmes d'entraînement
                  </h4>
                </div>
                <div className="row">
                  <select
                    className="select"
                    style={{ flex: 1 }}
                    value={assignTrainingId}
                    onChange={(e) => setAssignTrainingId(e.target.value)}
                  >
                    {trainingPlans.map((tp) => (
                      <option key={tp.id} value={tp.id}>
                        {tp.name} — {tp.trainingType} ({tp.scheduleDay} {tp.scheduleTime})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={handleAssignTraining}
                  >
                    <Plus size={14} />
                    Assigner
                  </button>
                </div>
                {selectedMember.assignedTrainingPlans.length > 0 && (
                  <ul style={{ margin: '10px 0 0', paddingInlineStart: 18, fontSize: 13 }}>
                    {selectedMember.assignedTrainingPlans.map((tp) => (
                      <li key={tp.id}>
                        <strong>{tp.trainingPlanName}</strong> ({tp.trainingType}) — {tp.scheduleDay}{' '}
                        {tp.scheduleTime} {tp.coachName ? `• ${tp.coachName}` : ''}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Membership History */}
              <div>
                <h4 className="card-title" style={{ fontSize: 14, marginBottom: 8 }}>
                  Historique des abonnements (prix payé conservé)
                </h4>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Formule</th>
                        <th>Période</th>
                        <th>Payé</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedMember.membershipHistory.map((h) => (
                        <tr key={h.id}>
                          <td>
                            {h.planNameSnapshot}
                            {h.offerNameSnapshot && (
                              <div style={{ fontSize: 11, color: '#94a3b8' }}>
                                {h.offerNameSnapshot}
                              </div>
                            )}
                          </td>
                          <td style={{ fontSize: 12 }}>
                            {formatDateFR(h.startDate)} → {formatDateFR(h.endDate)}
                          </td>
                          <td>
                            <strong>{formatDZD(h.pricePaidDzd)}</strong>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Registration Modal */}
      {showRegisterModal && (
        <div className="modal-backdrop">
          <div className="modal-card stack">
            <div className="card-header" style={{ marginBottom: 0 }}>
              <h3 className="card-title">Inscription Nouveau Membre</h3>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  stopCamera();
                  setShowRegisterModal(false);
                }}
              >
                Fermer
              </button>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleRegisterSubmit} className="stack">
              <div className="grid grid-2">
                <div className="field">
                  <label>Nom complet *</label>
                  <input
                    className="input"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ex: Karim Ziani"
                  />
                </div>
                <div className="field">
                  <label>Section / Genre</label>
                  <select
                    className="select"
                    value={currentUser.role === 'admin' ? gender : defaultGender}
                    disabled={currentUser.role !== 'admin'}
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <option value="male">Homme</option>
                    <option value="female">Femme</option>
                  </select>
                </div>
                <div className="field">
                  <label>Téléphone (optionnel)</label>
                  <input
                    className="input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0550 00 00 00"
                  />
                </div>
                <div className="field">
                  <label>Date de début</label>
                  <input
                    type="date"
                    className="input"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Formule</label>
                  <select
                    className="select"
                    value={planId}
                    onChange={(e) => setPlanId(e.target.value)}
                  >
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({formatDZD(p.priceDzd)})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Offre (optionnel)</label>
                  <select
                    className="select"
                    value={offerId}
                    onChange={(e) => setOfferId(e.target.value)}
                  >
                    <option value="">Aucune offre</option>
                    {offers.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* RFID Tag Capture */}
              <div className="card" style={{ background: '#0d1424' }}>
                <div className="field">
                  <label>Badge RFID (scannez un badge ou saisissez pour simuler)</label>
                  <div className="row">
                    <input
                      className="input"
                      style={{ flex: 1 }}
                      value={rfidTag}
                      onChange={(e) => handleRfidChange(e.target.value)}
                      placeholder="Ex: RFID-3001"
                    />
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() =>
                        handleRfidChange(`RFID-${Math.floor(3000 + Math.random() * 6000)}`)
                      }
                    >
                      Simuler scan
                    </button>
                  </div>
                  {rfidConflict && (
                    <div className="alert alert-error" style={{ marginTop: 8 }}>
                      Badge déjà attribué à #{rfidConflict.memberNumber} ({rfidConflict.fullName}).
                    </div>
                  )}
                </div>
              </div>

              {/* Webcam Capture */}
              <div className="card" style={{ background: '#0d1424' }}>
                <div className="card-header" style={{ marginBottom: 8 }}>
                  <span style={{ fontWeight: 600, fontSize: 13 }}>Photo Webcam USB (Logitech)</span>
                  <div className="row">
                    <button type="button" className="btn btn-sm" onClick={startCamera}>
                      <Camera size={14} />
                      Activer Webcam
                    </button>
                    <button type="button" className="btn btn-sm" onClick={simulatePhoto}>
                      Simuler photo
                    </button>
                    {photoDataUrl && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          setPhotoDataUrl('');
                          startCamera();
                        }}
                      >
                        <RotateCcw size={14} />
                        Reprendre
                      </button>
                    )}
                  </div>
                </div>
                {cameraError && <div style={{ color: '#fbbf24', fontSize: 12 }}>{cameraError}</div>}
                {cameraActive && (
                  <div className="stack" style={{ alignItems: 'center' }}>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      style={{ width: 260, borderRadius: 10, border: '1px solid #334155' }}
                    />
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      onClick={captureWebcamPhoto}
                    >
                      Capturer la photo
                    </button>
                  </div>
                )}
                {photoDataUrl && !cameraActive && (
                  <div className="row">
                    <img src={photoDataUrl} alt="Aperçu" className="avatar-lg" />
                    <span className="badge badge-green">Photo prête</span>
                  </div>
                )}
              </div>

              <div className="row" style={{ justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    stopCamera();
                    setShowRegisterModal(false);
                  }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={Boolean(rfidConflict)}
                >
                  Enregistrer le membre
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
