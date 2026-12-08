import React, { useState } from 'react';
import { Download, Plus, TrendingDown, TrendingUp, Undo2 } from 'lucide-react';
import { addDaysIso, exportRowsToCsv, formatDZD, formatDateFR, todayIso } from '../utils/format.js';

const EXPENSE_CATEGORIES = [
  { value: 'rent', label: 'Loyer' },
  { value: 'salaries', label: 'Salaires' },
  { value: 'restocking', label: 'Réapprovisionnement' },
  { value: 'utilities', label: 'Électricité / Eau' },
  { value: 'maintenance', label: 'Entretien' },
  { value: 'other', label: 'Autre' }
];

export default function DashboardAndExpensesView({ api, mode = 'dashboard', onDataChanged }) {
  const [, setTick] = useState(0);
  const refresh = () => {
    setTick((n) => n + 1);
    onDataChanged?.();
  };

  const today = todayIso(api.getNow());
  const monthStart = today.slice(0, 7) + '-01';

  const [rangePreset, setRangePreset] = useState('month');
  const [fromDate, setFromDate] = useState(monthStart);
  const [toDate, setToDate] = useState(today);

  // Expenses form
  const [category, setCategory] = useState('rent');
  const [description, setDescription] = useState('');
  const [amountDzd, setAmountDzd] = useState(5000);
  const [genderScope, setGenderScope] = useState('shared');
  const [expenseDate, setExpenseDate] = useState(today);
  const [error, setError] = useState('');

  function applyPreset(preset) {
    setRangePreset(preset);
    if (preset === 'day') {
      setFromDate(today);
      setToDate(today);
    } else if (preset === 'month') {
      setFromDate(monthStart);
      setToDate(today);
    }
  }

  if (mode === 'expenses') {
    const expenses = api.listExpenses();
    return (
      <div className="stack">
        {error && <div className="alert alert-error">{error}</div>}

        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 12 }}>
            Enregistrer une Dépense (DZD)
          </h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setError('');
              try {
                api.addExpense({ category, description, amountDzd, genderScope, expenseDate });
                setDescription('');
                refresh();
              } catch (err) {
                setError(err.message);
              }
            }}
            className="grid grid-3"
          >
            <div className="field">
              <label>Catégorie</label>
              <select
                className="select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Montant (DZD)</label>
              <input
                type="number"
                min={1}
                className="input"
                value={amountDzd}
                onChange={(e) => setAmountDzd(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Date</label>
              <input
                type="date"
                className="input"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Section imputée</label>
              <select
                className="select"
                value={genderScope}
                onChange={(e) => setGenderScope(e.target.value)}
              >
                <option value="shared">Commun</option>
                <option value="male">Hommes</option>
                <option value="female">Femmes</option>
              </select>
            </div>
            <div className="field" style={{ gridColumn: 'span 2' }}>
              <label>Description *</label>
              <input
                className="input"
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Facture électricité trimestre"
              />
            </div>
            <button type="submit" className="btn btn-primary">
              <Plus size={15} />
              Ajouter dépense
            </button>
          </form>
        </div>

        <div className="card">
          <h3 className="card-title" style={{ marginBottom: 12 }}>
            Journal des Dépenses
          </h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Catégorie</th>
                  <th>Description</th>
                  <th>Montant</th>
                  <th>Statut</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp) => (
                  <tr key={exp.id} style={{ opacity: exp.status === 'voided' ? 0.55 : 1 }}>
                    <td>{formatDateFR(exp.expenseDate)}</td>
                    <td>
                      {EXPENSE_CATEGORIES.find((c) => c.value === exp.category)?.label ||
                        exp.category}
                    </td>
                    <td>{exp.description}</td>
                    <td>
                      <strong>{formatDZD(exp.amountDzd)}</strong>
                    </td>
                    <td>
                      {exp.status === 'recorded' ? (
                        <span className="badge badge-green">Enregistrée</span>
                      ) : (
                        <span className="badge badge-red">Annulée : {exp.voidReason}</span>
                      )}
                    </td>
                    <td>
                      {exp.status === 'recorded' && (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => {
                            const reason = window.prompt('Motif d’annulation de la dépense :');
                            if (reason) {
                              api.voidExpense(exp.id, reason);
                              refresh();
                            }
                          }}
                        >
                          <Undo2 size={13} />
                          Annuler
                        </button>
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

  const stats = api.getDashboardStats({ fromDate, toDate });

  function handleExportCsv() {
    exportRowsToCsv(
      `orven-finances-${fromDate}-${toDate}.csv`,
      ['Indicateur', 'Montant (DZD)'],
      [
        ['Période', `${fromDate} -> ${toDate}`],
        ['Revenus totaux', stats.totalIncome],
        ['Revenus Abonnements', stats.membershipIncome],
        ['Revenus Produits', stats.productIncome],
        ['Revenus Hommes', stats.menIncome],
        ['Revenus Femmes', stats.womenIncome],
        ['Coût Produits (COGS)', stats.productCogs],
        ['Dépenses', stats.totalExpenses],
        ['Coûts totaux', stats.totalCosts],
        ['Bénéfice Net', stats.netProfit]
      ]
    );
  }

  return (
    <div className="stack">
      {/* Range Filters */}
      <div className="card row" style={{ justifyContent: 'space-between' }}>
        <div className="row">
          <button
            type="button"
            className={`btn btn-sm ${rangePreset === 'day' ? 'btn-primary' : ''}`}
            onClick={() => applyPreset('day')}
          >
            Aujourd'hui
          </button>
          <button
            type="button"
            className={`btn btn-sm ${rangePreset === 'month' ? 'btn-primary' : ''}`}
            onClick={() => applyPreset('month')}
          >
            Ce mois
          </button>
          <button
            type="button"
            className={`btn btn-sm ${rangePreset === 'custom' ? 'btn-primary' : ''}`}
            onClick={() => setRangePreset('custom')}
          >
            Personnalisé
          </button>
          <input
            type="date"
            className="input"
            style={{ width: 150 }}
            value={fromDate}
            onChange={(e) => {
              setRangePreset('custom');
              setFromDate(e.target.value);
            }}
          />
          <span>→</span>
          <input
            type="date"
            className="input"
            style={{ width: 150 }}
            value={toDate}
            onChange={(e) => {
              setRangePreset('custom');
              setToDate(e.target.value);
            }}
          />
        </div>

        <button type="button" className="btn btn-primary btn-sm" onClick={handleExportCsv}>
          <Download size={15} />
          Exporter CSV
        </button>
      </div>

      {/* Main KPIs */}
      <div className="grid grid-3">
        <div className="card">
          <div className="kpi-label">Revenus Totaux</div>
          <div className="kpi-value" style={{ color: '#4ade80' }}>
            <TrendingUp size={20} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
            {formatDZD(stats.totalIncome)}
          </div>
          <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 6 }}>
            Abonnements : {formatDZD(stats.membershipIncome)} • Produits :{' '}
            {formatDZD(stats.productIncome)}
          </div>
        </div>

        <div className="card">
          <div className="kpi-label">Coûts &amp; Dépenses</div>
          <div className="kpi-value" style={{ color: '#f87171' }}>
            <TrendingDown size={20} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
            {formatDZD(stats.totalCosts)}
          </div>
          <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 6 }}>
            Dépenses : {formatDZD(stats.totalExpenses)} • Coût stock :{' '}
            {formatDZD(stats.productCogs)}
          </div>
        </div>

        <div className="card">
          <div className="kpi-label">Bénéfice Net</div>
          <div
            className="kpi-value"
            style={{ color: stats.netProfit >= 0 ? '#60a5fa' : '#f87171' }}
          >
            {formatDZD(stats.netProfit)}
          </div>
          <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 6 }}>
            Hommes : {formatDZD(stats.menIncome)} • Femmes : {formatDZD(stats.womenIncome)}
          </div>
        </div>
      </div>

      {/* Operational Widgets */}
      <div className="grid grid-3">
        <div className="card">
          <h4 className="card-title" style={{ marginBottom: 10 }}>
            Meilleures Ventes
          </h4>
          {stats.bestSellers.length === 0 ? (
            <div style={{ color: '#94a3b8', fontSize: 13 }}>Aucune vente sur la période.</div>
          ) : (
            <div className="stack" style={{ gap: 8 }}>
              {stats.bestSellers.map((b) => (
                <div key={b.productId} className="row" style={{ justifyContent: 'space-between' }}>
                  <span>
                    {b.productName} ({b.quantity})
                  </span>
                  <strong>{formatDZD(b.revenueDzd)}</strong>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h4 className="card-title" style={{ marginBottom: 10 }}>
            Stock Bas ({stats.lowStockProducts.length})
          </h4>
          {stats.lowStockProducts.length === 0 ? (
            <div style={{ color: '#94a3b8', fontSize: 13 }}>Aucun produit sous le seuil.</div>
          ) : (
            <div className="stack" style={{ gap: 8 }}>
              {stats.lowStockProducts.map((p) => (
                <div key={p.id} className="row" style={{ justifyContent: 'space-between' }}>
                  <span>{p.name}</span>
                  <span className="badge badge-amber">Reste : {p.stockQty}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h4 className="card-title" style={{ marginBottom: 10 }}>
            Abonnements Expirant (7 jours)
          </h4>
          {stats.expiringMemberships.length === 0 ? (
            <div style={{ color: '#94a3b8', fontSize: 13 }}>Aucune expiration imminente.</div>
          ) : (
            <div className="stack" style={{ gap: 8 }}>
              {stats.expiringMemberships.map((m) => (
                <div key={m.id} className="row" style={{ justifyContent: 'space-between' }}>
                  <span>
                    #{m.memberNumber} {m.fullName}
                  </span>
                  <span className="badge badge-red">{m.daysLeft} j</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
