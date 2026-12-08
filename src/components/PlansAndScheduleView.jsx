import React, { useState } from 'react';
import { CalendarClock, Dumbbell, Plus, Tag, Trash2 } from 'lucide-react';
import { DAYS_FR, formatDZD, minutesToTime, timeToMinutes } from '../utils/format.js';

export default function PlansAndScheduleView({ api, mode = 'plans', onDataChanged }) {
  const [, setTick] = useState(0);
  const refresh = () => {
    setTick((n) => n + 1);
    onDataChanged?.();
  };

  const [error, setError] = useState('');

  // Plans form
  const [planName, setPlanName] = useState('');
  const [durationValue, setDurationValue] = useState(1);
  const [durationUnit, setDurationUnit] = useState('months');
  const [priceDzd, setPriceDzd] = useState(3000);
  const [planType, setPlanType] = useState('full_access');

  // Offer form
  const [offerName, setOfferName] = useState('');
  const [offerType, setOfferType] = useState('discount_percent');
  const [offerValue, setOfferValue] = useState(10);

  // Training Plan form
  const [tpName, setTpName] = useState('');
  const [tpType, setTpType] = useState('Musculation');
  const [tpDay, setTpDay] = useState('Dimanche & Mardi');
  const [tpTime, setTpTime] = useState('18:00 - 19:30');
  const [tpCoach, setTpCoach] = useState('');
  const [tpPrice, setTpPrice] = useState(1500);
  const [tpNotes, setTpNotes] = useState('');

  // Weekly Schedule form
  const [schDay, setSchDay] = useState(0);
  const [schStart, setSchStart] = useState('08:00');
  const [schEnd, setSchEnd] = useState('14:00');
  const [schGender, setSchGender] = useState('male');
  const [schLabel, setSchLabel] = useState('');

  const plans = api.listPlans({ includeArchived: true });
  const offers = api.listOffers();
  const trainingPlans = api.listTrainingPlans();
  const schedule = api.listSchedule();
  const settings = api.getSettings();

  function runSafe(fn) {
    setError('');
    try {
      fn();
      refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  if (mode === 'schedule') {
    return (
      <div className="stack">
        {error && <div className="alert alert-error">{error}</div>}

        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">
                <CalendarClock size={18} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
                Planning Hebdomadaire Hommes / Femmes &amp; Déconnexion Auto (+10 min)
              </h3>
              <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                Exemple : Dimanche Hommes 08:00–14:00 → déconnexion automatique du compte et
                fin de créneau à <strong>14:10</strong>.
              </div>
            </div>
            <label className="row" style={{ fontSize: 13, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={settings.strictShiftHours}
                onChange={(e) =>
                  runSafe(() => api.updateSettings({ strictShiftHours: e.target.checked }))
                }
              />
              Appliquer les créneaux stricts + déconnexion auto
            </label>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSafe(() => {
                api.addScheduleSlot({
                  dayOfWeek: schDay,
                  startTime: schStart,
                  endTime: schEnd,
                  gender: schGender,
                  label: schLabel
                });
                setSchLabel('');
              });
            }}
            className="grid grid-4"
            style={{ alignItems: 'end', marginBottom: 16 }}
          >
            <div className="field">
              <label>Jour</label>
              <select
                className="select"
                value={schDay}
                onChange={(e) => setSchDay(Number(e.target.value))}
              >
                {DAYS_FR.map((d, idx) => (
                  <option key={d} value={idx}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Début</label>
              <input
                type="time"
                className="input"
                value={schStart}
                onChange={(e) => setSchStart(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Fin</label>
              <input
                type="time"
                className="input"
                value={schEnd}
                onChange={(e) => setSchEnd(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Section</label>
              <select
                className="select"
                value={schGender}
                onChange={(e) => setSchGender(e.target.value)}
              >
                <option value="male">Hommes</option>
                <option value="female">Femmes</option>
              </select>
            </div>
            <div className="field" style={{ gridColumn: 'span 2' }}>
              <label>Libellé (optionnel)</label>
              <input
                className="input"
                value={schLabel}
                onChange={(e) => setSchLabel(e.target.value)}
                placeholder="Ex: Séance Hommes Matin"
              />
            </div>
            <button type="submit" className="btn btn-primary">
              <Plus size={16} />
              Ajouter créneau
            </button>
          </form>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Jour</th>
                  <th>Section</th>
                  <th>Horaires</th>
                  <th>Déconnexion Auto</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((slot) => {
                  const logoutTime = minutesToTime(timeToMinutes(slot.endTime) + 10);
                  return (
                    <tr key={slot.id}>
                      <td>
                        <strong>{DAYS_FR[slot.dayOfWeek]}</strong>
                        <div style={{ fontSize: 12, color: '#94a3b8' }}>{slot.label}</div>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            slot.gender === 'male' ? 'badge-blue' : 'badge-pink'
                          }`}
                        >
                          {slot.gender === 'male' ? 'Hommes' : 'Femmes'}
                        </span>
                      </td>
                      <td>
                        {slot.startTime} — {slot.endTime}
                      </td>
                      <td>
                        <span className="badge badge-amber">{logoutTime} (+10 min)</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`btn btn-sm ${slot.isActive ? 'btn-success' : ''}`}
                          onClick={() => runSafe(() => api.toggleScheduleSlot(slot.id))}
                        >
                          {slot.isActive ? 'Actif' : 'Inactif'}
                        </button>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => runSafe(() => api.deleteScheduleSlot(slot.id))}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="stack">
      {error && <div className="alert alert-error">{error}</div>}

      <div className="grid grid-2">
        {/* Plans */}
        <div className="card stack">
          <h3 className="card-title">Formules d'Abonnement (DZD)</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSafe(() => {
                api.savePlan({
                  name: planName,
                  durationValue,
                  durationUnit,
                  priceDzd,
                  planType
                });
                setPlanName('');
              });
            }}
            className="grid grid-2"
          >
            <div className="field" style={{ gridColumn: 'span 2' }}>
              <label>Nom de la formule</label>
              <input
                className="input"
                required
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                placeholder="Ex: Mensuel Accès Complet"
              />
            </div>
            <div className="field">
              <label>Durée</label>
              <div className="row" style={{ flexWrap: 'nowrap' }}>
                <input
                  type="number"
                  min={1}
                  className="input"
                  value={durationValue}
                  onChange={(e) => setDurationValue(e.target.value)}
                />
                <select
                  className="select"
                  value={durationUnit}
                  onChange={(e) => setDurationUnit(e.target.value)}
                >
                  <option value="months">Mois</option>
                  <option value="days">Jours</option>
                </select>
              </div>
            </div>
            <div className="field">
              <label>Prix (DZD)</label>
              <input
                type="number"
                min={0}
                step={1}
                className="input"
                value={priceDzd}
                onChange={(e) => setPriceDzd(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Type</label>
              <select
                className="select"
                value={planType}
                onChange={(e) => setPlanType(e.target.value)}
              >
                <option value="full_access">Accès complet</option>
                <option value="assisted_training">Avec coach assistant</option>
                <option value="custom">Personnalisé</option>
              </select>
            </div>
            <div className="field" style={{ justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary">
                <Plus size={15} />
                Créer formule
              </button>
            </div>
          </form>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Formule</th>
                  <th>Prix</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((p) => (
                  <tr key={p.id} style={{ opacity: p.isArchived ? 0.55 : 1 }}>
                    <td>
                      <strong>{p.name}</strong>
                      <div style={{ fontSize: 12, color: '#94a3b8' }}>
                        {p.durationValue} {p.durationUnit === 'months' ? 'mois' : 'jours'} •{' '}
                        {p.planType}
                      </div>
                    </td>
                    <td>{formatDZD(p.priceDzd)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => runSafe(() => api.toggleArchivePlan(p.id))}
                      >
                        {p.isArchived ? 'Réactiver' : 'Archiver'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Offers */}
        <div className="card stack">
          <h3 className="card-title">
            <Tag size={16} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
            Offres Promotionnelles
          </h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSafe(() => {
                api.saveOffer({ name: offerName, offerType, value: offerValue });
                setOfferName('');
              });
            }}
            className="grid grid-2"
          >
            <div className="field" style={{ gridColumn: 'span 2' }}>
              <label>Nom de l'offre</label>
              <input
                className="input"
                required
                value={offerName}
                onChange={(e) => setOfferName(e.target.value)}
                placeholder="Ex: Promo Ramadan -15%"
              />
            </div>
            <div className="field">
              <label>Type d'avantage</label>
              <select
                className="select"
                value={offerType}
                onChange={(e) => setOfferType(e.target.value)}
              >
                <option value="discount_percent">Remise (%)</option>
                <option value="discount_fixed">Remise fixe (DZD)</option>
                <option value="bonus_days">Jours bonus</option>
              </select>
            </div>
            <div className="field">
              <label>Valeur</label>
              <input
                type="number"
                min={1}
                className="input"
                value={offerValue}
                onChange={(e) => setOfferValue(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ gridColumn: 'span 2' }}>
              <Plus size={15} />
              Ajouter l'offre
            </button>
          </form>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Offre</th>
                  <th>Avantage</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {offers.map((o) => (
                  <tr key={o.id}>
                    <td>{o.name}</td>
                    <td>
                      {o.offerType === 'discount_percent' && `-${o.value}%`}
                      {o.offerType === 'discount_fixed' && `-${formatDZD(o.value)}`}
                      {o.offerType === 'bonus_days' && `+${o.value} jours`}
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`btn btn-sm ${o.isActive ? 'btn-success' : ''}`}
                        onClick={() => runSafe(() => api.toggleOffer(o.id))}
                      >
                        {o.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Training Plans with Special Day, Time & Training Type */}
      <div className="card stack">
        <h3 className="card-title">
          <Dumbbell size={17} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
          Programmes d'Entraînement (Jour, Heure &amp; Type d'Entraînement)
        </h3>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSafe(() => {
              api.saveTrainingPlan({
                name: tpName,
                trainingType: tpType,
                scheduleDay: tpDay,
                scheduleTime: tpTime,
                coachName: tpCoach,
                priceDzd: tpPrice,
                notes: tpNotes
              });
              setTpName('');
              setTpCoach('');
              setTpNotes('');
            });
          }}
          className="grid grid-3"
        >
          <div className="field">
            <label>Nom du programme</label>
            <input
              className="input"
              required
              value={tpName}
              onChange={(e) => setTpName(e.target.value)}
              placeholder="Ex: Prépa Force"
            />
          </div>
          <div className="field">
            <label>Type d'entraînement</label>
            <input
              className="input"
              required
              value={tpType}
              onChange={(e) => setTpType(e.target.value)}
              placeholder="Musculation / Cardio / Boxe..."
            />
          </div>
          <div className="field">
            <label>Jour(s) spécial(aux)</label>
            <input
              className="input"
              required
              value={tpDay}
              onChange={(e) => setTpDay(e.target.value)}
              placeholder="Dimanche & Mardi"
            />
          </div>
          <div className="field">
            <label>Créneau horaire</label>
            <input
              className="input"
              required
              value={tpTime}
              onChange={(e) => setTpTime(e.target.value)}
              placeholder="18:00 - 19:30"
            />
          </div>
          <div className="field">
            <label>Coach (optionnel)</label>
            <input
              className="input"
              value={tpCoach}
              onChange={(e) => setTpCoach(e.target.value)}
              placeholder="Coach ..."
            />
          </div>
          <div className="field">
            <label>Tarif indicatif (DZD)</label>
            <input
              type="number"
              min={0}
              className="input"
              value={tpPrice}
              onChange={(e) => setTpPrice(e.target.value)}
            />
          </div>
          <div className="field" style={{ gridColumn: 'span 2' }}>
            <label>Notes</label>
            <input
              className="input"
              value={tpNotes}
              onChange={(e) => setTpNotes(e.target.value)}
              placeholder="Détails séance..."
            />
          </div>
          <div className="field" style={{ justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary">
              <Plus size={15} />
              Créer programme
            </button>
          </div>
        </form>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Programme</th>
                <th>Type</th>
                <th>Jour &amp; Heure</th>
                <th>Coach</th>
                <th>Tarif</th>
              </tr>
            </thead>
            <tbody>
              {trainingPlans.map((tp) => (
                <tr key={tp.id}>
                  <td>
                    <strong>{tp.name}</strong>
                    {tp.notes && <div style={{ fontSize: 12, color: '#94a3b8' }}>{tp.notes}</div>}
                  </td>
                  <td>
                    <span className="badge badge-blue">{tp.trainingType}</span>
                  </td>
                  <td>
                    {tp.scheduleDay} • <strong>{tp.scheduleTime}</strong>
                  </td>
                  <td>{tp.coachName || '—'}</td>
                  <td>{formatDZD(tp.priceDzd)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
