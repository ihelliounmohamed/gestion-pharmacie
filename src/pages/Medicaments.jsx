import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { getMedicaments, createMedicament, updateMedicament, deleteMedicament } from "../services/medicamentService.js";
import { getFournisseurs } from "../services/fournisseurService.js";

const EMPTY = { id: null, nom: "", categorie: "", forme: "", prix_vente: "", stock: "0", seuil_alerte: "10", date_peremption: "", fournisseur_id: "" };

export default function Medicaments() {
  const { isPharmacien } = useAuth();
  const [items, setItems] = useState([]);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const editing = form.id !== null;

  async function refresh() {
    setItems(await getMedicaments());
  }
  useEffect(() => { refresh(); getFournisseurs().then(setFournisseurs).catch(() => {}); }, []);

  function handleChange(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(""); setSaving(true);
    try {
      const payload = { ...form, fournisseur_id: form.fournisseur_id || null, date_peremption: form.date_peremption || null };
      if (editing) await updateMedicament(form.id, payload);
      else await createMedicament(payload);
      setForm(EMPTY); await refresh();
    } catch (err) { setError(err.message); } finally { setSaving(false); }
  }

  function startEdit(m) {
    setError("");
    setForm({ id: m.id, nom: m.nom || "", categorie: m.categorie || "", forme: m.forme || "", prix_vente: m.prix_vente ?? "", stock: m.stock ?? 0, seuil_alerte: m.seuil_alerte ?? 10, date_peremption: m.date_peremption ? m.date_peremption.slice(0, 10) : "", fournisseur_id: m.fournisseur_id || "" });
  }

  async function handleDelete(m) {
    if (!window.confirm(`Supprimer ${m.nom} ?`)) return;
    try { await deleteMedicament(m.id); if (form.id === m.id) setForm(EMPTY); await refresh(); } catch (err) { setError(err.message); }
  }

  return (
    <div className={isPharmacien ? "two-col" : ""}>
      <section className="card">
        <h1 className="page-title">Médicaments</h1>
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>Nom</th><th>Catégorie</th><th>Forme</th><th>Prix (DH)</th><th>Stock</th><th>Seuil</th><th>Péremption</th><th>Fournisseur</th>{isPharmacien && <th>Actions</th>}</tr></thead>
            <tbody>
              {items.length === 0 && <tr><td colSpan={isPharmacien ? 9 : 8} className="muted">Aucun médicament.</td></tr>}
              {items.map((m) => (
                <tr key={m.id}>
                  <td>{m.nom}</td><td>{m.categorie || "—"}</td><td>{m.forme || "—"}</td><td>{m.prix_vente}</td><td>{m.stock}</td><td>{m.seuil_alerte}</td>
                  <td>{m.date_peremption ? String(m.date_peremption).slice(0, 10) : "—"}</td>
                  <td>{m.fournisseur?.nom || "—"}</td>
                  {isPharmacien && <td className="actions"><button className="link-btn" onClick={() => startEdit(m)}>Modifier</button><span aria-hidden="true">·</span><button className="link-btn danger" onClick={() => handleDelete(m)}>Supprimer</button></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {isPharmacien && (
        <section className="card side-card">
          <h2>{editing ? "Modifier le médicament" : "Nouveau médicament"}</h2>
          <form onSubmit={handleSubmit}>
            {error && <p className="error" role="alert">{error}</p>}
            <label htmlFor="m-nom">Nom</label>
            <input id="m-nom" name="nom" value={form.nom} onChange={handleChange} required />
            <label htmlFor="m-cat">Catégorie</label>
            <input id="m-cat" name="categorie" value={form.categorie} onChange={handleChange} />
            <label htmlFor="m-forme">Forme</label>
            <input id="m-forme" name="forme" value={form.forme} onChange={handleChange} placeholder="Comprimé, sirop..." />
            <label htmlFor="m-prix">Prix de vente (DH)</label>
            <input id="m-prix" name="prix_vente" type="number" step="0.01" min="0" value={form.prix_vente} onChange={handleChange} required />
            <label htmlFor="m-stock">Stock</label>
            <input id="m-stock" name="stock" type="number" min="0" value={form.stock} onChange={handleChange} required />
            <label htmlFor="m-seuil">Seuil d'alerte</label>
            <input id="m-seuil" name="seuil_alerte" type="number" min="0" value={form.seuil_alerte} onChange={handleChange} required />
            <label htmlFor="m-peremption">Date de péremption</label>
            <input id="m-peremption" name="date_peremption" type="date" value={form.date_peremption} onChange={handleChange} />
            <label htmlFor="m-fournisseur">Fournisseur</label>
            <select id="m-fournisseur" name="fournisseur_id" value={form.fournisseur_id} onChange={handleChange}>
              <option value="">— Aucun —</option>
              {fournisseurs.map((f) => <option key={f.id} value={f.id}>{f.nom}</option>)}
            </select>
            <button className="btn btn-block" disabled={saving}>{saving ? "Enregistrement..." : editing ? "Enregistrer" : "Ajouter"}</button>
            {editing && <button type="button" className="btn btn-outline btn-block mt" onClick={() => { setForm(EMPTY); setError(""); }}>Annuler</button>}
          </form>
        </section>
      )}
    </div>
  );
}
