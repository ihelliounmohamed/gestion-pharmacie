import { useEffect, useState } from "react";
import { getLivraisons, createLivraison, updateLivraison, deleteLivraison } from "../services/livraisonService.js";
import { getFournisseurs } from "../services/fournisseurService.js";
import { getMedicaments } from "../services/medicamentService.js";

const EMPTY = { id: null, fournisseur_id: "", medicament_id: "", quantite: 1, date_livraison: "", statut: "en_attente" };

export default function Livraisons() {
  const [items, setItems] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [medicaments, setMedicaments] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const editing = form.id !== null;

  async function refresh() { setItems(await getLivraisons()); }
  useEffect(() => { refresh(); getFournisseurs().then(setFournisseurs).catch(()=>{}); getMedicaments().then(setMedicaments).catch(()=>{}); }, []);
  function handleChange(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  async function handleSubmit(e) {
    e.preventDefault(); setError(""); setSaving(true);
    try {
      const payload = { ...form, quantite: Number(form.quantite), fournisseur_id: Number(form.fournisseur_id), medicament_id: Number(form.medicament_id) };
      if (editing) await updateLivraison(form.id, payload); else await createLivraison(payload);
      setForm(EMPTY); await refresh();
    } catch (err) { setError(err.message); } finally { setSaving(false); }
  }

  function startEdit(l) {
    setError("");
    setForm({ id: l.id, fournisseur_id: l.fournisseur_id, medicament_id: l.medicament_id, quantite: l.quantite, date_livraison: l.date_livraison ? String(l.date_livraison).slice(0,10) : "", statut: l.statut });
  }

  async function handleDelete(l) {
    if (!window.confirm("Supprimer cette livraison ?")) return;
    try { await deleteLivraison(l.id); if (form.id === l.id) setForm(EMPTY); await refresh(); } catch (err) { setError(err.message); }
  }

  const statutLabel = { en_attente: "En attente", recue: "Reçue", annulee: "Annulée" };

  return (
    <div className="two-col">
      <section className="card">
        <h1 className="page-title">Livraisons</h1>
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>Date</th><th>Fournisseur</th><th>Médicament</th><th>Quantité</th><th>Statut</th><th>Actions</th></tr></thead>
            <tbody>
              {items.length === 0 && <tr><td colSpan="6" className="muted">Aucune livraison.</td></tr>}
              {items.map((l) => (
                <tr key={l.id}>
                  <td>{l.date_livraison ? String(l.date_livraison).slice(0,10) : "—"}</td>
                  <td>{l.fournisseur?.nom || "—"}</td>
                  <td>{l.medicament?.nom || "—"}</td>
                  <td>{l.quantite}</td>
                  <td><span className={"badge " + (l.statut === "recue" ? "badge-ok" : l.statut === "annulee" ? "badge-off" : "badge-warn")}>{statutLabel[l.statut] || l.statut}</span></td>
                  <td className="actions"><button className="link-btn" onClick={() => startEdit(l)}>Modifier</button><span aria-hidden="true">·</span><button className="link-btn danger" onClick={() => handleDelete(l)}>Supprimer</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="card side-card">
        <h2>{editing ? "Modifier la livraison" : "Nouvelle livraison"}</h2>
        <form onSubmit={handleSubmit}>
          {error && <p className="error" role="alert">{error}</p>}
          <label>Fournisseur</label>
          <select name="fournisseur_id" value={form.fournisseur_id} onChange={handleChange} required>
            <option value="">— Choisir —</option>
            {fournisseurs.map((f) => <option key={f.id} value={f.id}>{f.nom}</option>)}
          </select>
          <label>Médicament</label>
          <select name="medicament_id" value={form.medicament_id} onChange={handleChange} required>
            <option value="">— Choisir —</option>
            {medicaments.map((m) => <option key={m.id} value={m.id}>{m.nom}</option>)}
          </select>
          <label>Quantité</label>
          <input name="quantite" type="number" min="1" value={form.quantite} onChange={handleChange} required />
          <label>Date de livraison</label>
          <input name="date_livraison" type="date" value={form.date_livraison} onChange={handleChange} required />
          <label>Statut</label>
          <select name="statut" value={form.statut} onChange={handleChange}>
            <option value="en_attente">En attente</option>
            <option value="recue">Reçue (ajoute au stock)</option>
            <option value="annulee">Annulée</option>
          </select>
          <button className="btn btn-block" disabled={saving}>{saving ? "Enregistrement..." : editing ? "Enregistrer" : "Ajouter"}</button>
          {editing && <button type="button" className="btn btn-outline btn-block mt" onClick={() => { setForm(EMPTY); setError(""); }}>Annuler</button>}
        </form>
      </section>
    </div>
  );
}
