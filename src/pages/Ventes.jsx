import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { getVentes, createVente, deleteVente } from "../services/venteService.js";
import { getMedicaments } from "../services/medicamentService.js";

const EMPTY_LINE = { medicament_id: "", quantite: 1 };

export default function Ventes() {
  const { isPharmacien } = useAuth();
  const [ventes, setVentes] = useState([]);
  const [medicaments, setMedicaments] = useState([]);
  const [lignes, setLignes] = useState([{ ...EMPTY_LINE }]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function refresh() { setVentes(await getVentes()); }
  useEffect(() => { refresh(); getMedicaments().then(setMedicaments).catch(() => {}); }, []);

  function setLine(i, field, value) { const next = [...lignes]; next[i] = { ...next[i], [field]: value }; setLignes(next); }
  function addLine() { setLignes([...lignes, { ...EMPTY_LINE }]); }
  function removeLine(i) { setLignes(lignes.filter((_, idx) => idx !== i)); }

  const total = lignes.reduce((sum, l) => {
    const m = medicaments.find((x) => String(x.id) === String(l.medicament_id));
    return sum + (m ? Number(m.prix_vente) * Number(l.quantite || 0) : 0);
  }, 0);

  async function handleSubmit(e) {
    e.preventDefault(); setError(""); setSaving(true);
    try {
      await createVente({ lignes: lignes.map((l) => ({ medicament_id: Number(l.medicament_id), quantite: Number(l.quantite) })) });
      setLignes([{ ...EMPTY_LINE }]); await refresh();
    } catch (err) { setError(err.message); } finally { setSaving(false); }
  }

  async function handleDelete(v) {
    if (!window.confirm(`Supprimer la vente #${v.id} ? Le stock sera restauré.`)) return;
    try { await deleteVente(v.id); await refresh(); } catch (err) { setError(err.message); }
  }

  return (
    <div className={isPharmacien ? "two-col" : ""}>
      <section className="card">
        <h1 className="page-title">Ventes</h1>
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>#</th><th>Date</th><th>Vendeur</th><th>Articles</th><th>Total (DH)</th>{isPharmacien && <th>Actions</th>}</tr></thead>
            <tbody>
              {ventes.length === 0 && <tr><td colSpan={isPharmacien ? 6 : 5} className="muted">Aucune vente.</td></tr>}
              {ventes.map((v) => (
                <tr key={v.id}>
                  <td>{v.id}</td>
                  <td>{v.date_vente ? String(v.date_vente).replace('T',' ').slice(0,16) : "—"}</td>
                  <td>{v.user?.name || "—"}</td>
                  <td>{(v.lignes || []).map((l) => `${l.medicament?.nom || "?"} x${l.quantite}`).join(", ")}</td>
                  <td>{v.total}</td>
                  {isPharmacien && <td className="actions"><button className="link-btn danger" onClick={() => handleDelete(v)}>Supprimer</button></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card side-card">
        <h2>Nouvelle vente</h2>
        <form onSubmit={handleSubmit}>
          {error && <p className="error" role="alert">{error}</p>}
          {lignes.map((l, i) => (
            <div key={i} style={{ marginBottom: 12, paddingBottom: 12, borderBottom: "1px solid #e5e7eb" }}>
              <label>Médicament</label>
              <select value={l.medicament_id} onChange={(e) => setLine(i, "medicament_id", e.target.value)} required>
                <option value="">— Choisir —</option>
                {medicaments.map((m) => <option key={m.id} value={m.id}>{m.nom} (stock: {m.stock}, {m.prix_vente} DH)</option>)}
              </select>
              <label>Quantité</label>
              <input type="number" min="1" value={l.quantite} onChange={(e) => setLine(i, "quantite", e.target.value)} required />
              {lignes.length > 1 && <button type="button" className="link-btn danger" onClick={() => removeLine(i)}>Retirer</button>}
            </div>
          ))}
          <button type="button" className="btn btn-outline btn-block" style={{ marginBottom: 12 }} onClick={addLine}>+ Ajouter une ligne</button>
          <p style={{ fontWeight: 600, margin: "0 0 12px" }}>Total : {total.toFixed(2)} DH</p>
          <button className="btn btn-block" disabled={saving}>{saving ? "Enregistrement..." : "Enregistrer la vente"}</button>
        </form>
      </section>
    </div>
  );
}
