import React, { useEffect, useState } from 'react';
import { Barcode, Plus, ShoppingCart, Trash2, Undo2 } from 'lucide-react';
import { barcodeAdapter } from '../services/hardwareAdapters.js';
import { formatDZD, formatDateTimeFR } from '../utils/format.js';

export default function PosAndProductsView({ api, currentUser, mode = 'pos', onDataChanged }) {
  const [, setTick] = useState(0);
  const refresh = () => {
    setTick((n) => n + 1);
    onDataChanged?.();
  };

  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // POS cart state
  const [cart, setCart] = useState([]);
  const [linkedMemberId, setLinkedMemberId] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [voidTarget, setVoidTarget] = useState(null);
  const [voidReason, setVoidReason] = useState('');

  // Product Admin form state
  const [editProdId, setEditProdId] = useState(null);
  const [prodName, setProdName] = useState('');
  const [salePriceDzd, setSalePriceDzd] = useState(100);
  const [costPriceDzd, setCostPriceDzd] = useState(60);
  const [stockQty, setStockQty] = useState(10);
  const [lowThreshold, setLowThreshold] = useState(5);
  const [prodBarcode, setProdBarcode] = useState('');

  const products = api.listProducts();
  const members = api.listMembers('');
  const sales = api.listSales();

  function addProductToCart(prod) {
    setError('');
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === prod.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === prod.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { productId: prod.id, name: prod.name, priceDzd: prod.salePriceDzd, quantity: 1 }];
    });
  }

  function handleBarcodeScan(code) {
    const prod = api.findProductByBarcode(code);
    if (!prod) {
      setError(`Aucun produit trouvé pour le code-barres "${code}".`);
      return;
    }
    if (mode === 'pos') {
      addProductToCart(prod);
      setFeedback(`Ajouté par scan : ${prod.name}`);
    }
  }

  useEffect(() => {
    return barcodeAdapter.subscribe((evt) => {
      handleBarcodeScan(evt.code);
    });
  }, [mode]);

  if (mode === 'products') {
    return (
      <div className="stack">
        {error && <div className="alert alert-error">{error}</div>}
        {feedback && <div className="alert alert-success">{feedback}</div>}

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              {editProdId ? 'Modifier le produit' : 'Ajouter un produit (DZD)'}
            </h3>
            {editProdId && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setEditProdId(null);
                  setProdName('');
                  setProdBarcode('');
                }}
              >
                Nouveau produit
              </button>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setError('');
              setFeedback('');
              try {
                api.saveProduct({
                  id: editProdId,
                  name: prodName,
                  salePriceDzd,
                  costPriceDzd,
                  stockQty,
                  lowStockThreshold: lowThreshold,
                  barcode: prodBarcode || null
                });
                setEditProdId(null);
                setProdName('');
                setProdBarcode('');
                setFeedback('Produit enregistré.');
                refresh();
              } catch (err) {
                setError(err.message);
              }
            }}
            className="grid grid-3"
          >
            <div className="field">
              <label>Nom du produit *</label>
              <input
                className="input"
                required
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                placeholder="Ex: Eau 1.5L"
              />
            </div>
            <div className="field">
              <label>Prix de vente (DZD)</label>
              <input
                type="number"
                min={0}
                className="input"
                value={salePriceDzd}
                onChange={(e) => setSalePriceDzd(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Prix d'achat / Coût (DZD)</label>
              <input
                type="number"
                min={0}
                className="input"
                value={costPriceDzd}
                onChange={(e) => setCostPriceDzd(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Stock</label>
              <input
                type="number"
                min={0}
                className="input"
                value={stockQty}
                onChange={(e) => setStockQty(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Seuil alerte stock bas</label>
              <input
                type="number"
                min={0}
                className="input"
                value={lowThreshold}
                onChange={(e) => setLowThreshold(e.target.value)}
              />
            </div>
            <div className="field">
              <label>Code-barres (optionnel, unique)</label>
              <input
                className="input"
                value={prodBarcode}
                onChange={(e) => setProdBarcode(e.target.value)}
                placeholder="Ex: 613000100009"
              />
            </div>
            <button type="submit" className="btn btn-primary">
              <Plus size={15} />
              {editProdId ? 'Mettre à jour' : 'Enregistrer'}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Catalogue Produits ({products.length})</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Produit</th>
                  <th>Code-barres</th>
                  <th>Vente</th>
                  <th>Coût</th>
                  <th>Stock</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.name}</strong>
                    </td>
                    <td>
                      <code>{p.barcode || 'Non assigné'}</code>
                    </td>
                    <td>{formatDZD(p.salePriceDzd)}</td>
                    <td>{formatDZD(p.costPriceDzd)}</td>
                    <td>
                      {p.stockQty <= p.lowStockThreshold ? (
                        <span className="badge badge-amber">{p.stockQty} (Bas)</span>
                      ) : (
                        <span className="badge badge-green">{p.stockQty}</span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          setEditProdId(p.id);
                          setProdName(p.name);
                          setSalePriceDzd(p.salePriceDzd);
                          setCostPriceDzd(p.costPriceDzd);
                          setStockQty(p.stockQty);
                          setLowThreshold(p.lowStockThreshold);
                          setProdBarcode(p.barcode || '');
                        }}
                      >
                        Modifier / Code-barres
                      </button>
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

  const cartTotal = cart.reduce((sum, i) => sum + i.priceDzd * i.quantity, 0);

  return (
    <div className="stack">
      {error && <div className="alert alert-error">{error}</div>}
      {feedback && <div className="alert alert-success">{feedback}</div>}

      <div className="grid grid-2" style={{ alignItems: 'start' }}>
        {/* Product Menu & Barcode Scan */}
        <div className="card stack">
          <div className="card-header" style={{ marginBottom: 4 }}>
            <h3 className="card-title">Articles &amp; Scan Code-Barres</h3>
          </div>

          <div className="row">
            <input
              className="input"
              style={{ flex: 1 }}
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && barcodeInput.trim()) {
                  e.preventDefault();
                  handleBarcodeScan(barcodeInput);
                  setBarcodeInput('');
                }
              }}
              placeholder="Code-barres (ex: 613000100001) + Entrée"
            />
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => handleBarcodeScan('613000100001')}
            >
              <Barcode size={15} />
              Simuler scan Eau
            </button>
          </div>

          <div className="grid grid-2">
            {products.map((p) => (
              <button
                key={p.id}
                type="button"
                className="card"
                disabled={p.stockQty <= 0}
                onClick={() => addProductToCart(p)}
                style={{
                  textAlign: 'start',
                  cursor: p.stockQty > 0 ? 'pointer' : 'not-allowed',
                  opacity: p.stockQty > 0 ? 1 : 0.45
                }}
              >
                <div style={{ fontWeight: 700 }}>{p.name}</div>
                <div className="row" style={{ justifyContent: 'space-between', marginTop: 6 }}>
                  <span style={{ color: '#60a5fa', fontWeight: 700 }}>
                    {formatDZD(p.salePriceDzd)}
                  </span>
                  <span style={{ fontSize: 12, color: '#94a3b8' }}>Stock: {p.stockQty}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Cart & Checkout */}
        <div className="card stack">
          <h3 className="card-title">
            <ShoppingCart size={17} style={{ verticalAlign: 'middle', marginInlineEnd: 6 }} />
            Panier Caisse
          </h3>

          <div className="field">
            <label>Lier à un membre (optionnel)</label>
            <select
              className="select"
              value={linkedMemberId}
              onChange={(e) => setLinkedMemberId(e.target.value)}
            >
              <option value="">Client de passage</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  #{m.memberNumber} — {m.fullName}
                </option>
              ))}
            </select>
          </div>

          {cart.length === 0 ? (
            <div style={{ color: '#94a3b8', padding: 20, textAlign: 'center' }}>
              Panier vide. Cliquez sur un article ou scannez un code-barres.
            </div>
          ) : (
            <div className="stack">
              {cart.map((item) => (
                <div
                  key={item.productId}
                  className="row"
                  style={{
                    justifyContent: 'space-between',
                    borderBottom: '1px solid #2b3850',
                    paddingBottom: 8
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: '#94a3b8' }}>
                      {formatDZD(item.priceDzd)} × {item.quantity} ={' '}
                      <strong>{formatDZD(item.priceDzd * item.quantity)}</strong>
                    </div>
                  </div>
                  <div className="row">
                    <input
                      type="number"
                      min={1}
                      className="input"
                      style={{ width: 70 }}
                      value={item.quantity}
                      onChange={(e) => {
                        const q = Math.max(1, Number(e.target.value) || 1);
                        setCart((prev) =>
                          prev.map((x) =>
                            x.productId === item.productId ? { ...x, quantity: q } : x
                          )
                        );
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() =>
                        setCart((prev) => prev.filter((x) => x.productId !== item.productId))
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}

              <div className="row" style={{ justifyContent: 'space-between', fontSize: 18 }}>
                <strong>Total à payer :</strong>
                <strong style={{ color: '#4ade80' }}>{formatDZD(cartTotal)}</strong>
              </div>

              <button
                type="button"
                className="btn btn-success"
                onClick={() => {
                  setError('');
                  setFeedback('');
                  try {
                    const sale = api.createSale({
                      items: cart.map((c) => ({ productId: c.productId, quantity: c.quantity })),
                      memberId: linkedMemberId || null
                    });
                    setCart([]);
                    setLinkedMemberId('');
                    setFeedback(`Vente enregistrée (${formatDZD(sale.totalSaleDzd)}).`);
                    refresh();
                  } catch (err) {
                    setError(err.message);
                  }
                }}
              >
                Encaisser la vente
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sales History + Void with reason */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Historique des Ventes ({currentUser.role})</h3>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Articles</th>
                <th>Membre</th>
                <th>Montant</th>
                <th>Statut</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((s) => (
                <tr key={s.id} style={{ opacity: s.status === 'voided' ? 0.6 : 1 }}>
                  <td style={{ fontSize: 12 }}>{formatDateTimeFR(s.occurredAt)}</td>
                  <td>
                    {s.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')}
                  </td>
                  <td>{s.memberName || 'Passage'}</td>
                  <td>
                    <strong>{formatDZD(s.totalSaleDzd)}</strong>
                  </td>
                  <td>
                    {s.status === 'completed' ? (
                      <span className="badge badge-green">Validée</span>
                    ) : (
                      <span className="badge badge-red">Annulée : {s.voidReason}</span>
                    )}
                  </td>
                  <td>
                    {s.status === 'completed' && (
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          setVoidTarget(s);
                          setVoidReason('');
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

      {voidTarget && (
        <div className="modal-backdrop">
          <div className="modal-card stack" style={{ maxWidth: 440 }}>
            <h3 className="card-title">Annuler la vente ({formatDZD(voidTarget.totalSaleDzd)})</h3>
            <p style={{ margin: 0, fontSize: 13, color: '#94a3b8' }}>
              La vente reste tracée dans l'historique financier et le stock est restauré.
            </p>
            <div className="field">
              <label>Motif obligatoire *</label>
              <input
                className="input"
                autoFocus
                value={voidReason}
                onChange={(e) => setVoidReason(e.target.value)}
                placeholder="Ex: Erreur de caisse / retour client"
              />
            </div>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn" onClick={() => setVoidTarget(null)}>
                Fermer
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  try {
                    api.voidSale(voidTarget.id, voidReason);
                    setVoidTarget(null);
                    setFeedback('Vente annulée et stock restauré.');
                    refresh();
                  } catch (err) {
                    setError(err.message);
                  }
                }}
              >
                Confirmer l'annulation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
