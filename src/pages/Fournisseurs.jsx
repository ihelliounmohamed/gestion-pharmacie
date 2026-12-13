import { useEffect, useState } from "react";
import { getFournisseurs, createFournisseur, updateFournisseur, deleteFournisseur } from "../services/fournisseurService.js";

const EMPTY = { id: null, nom: "", telephone: "", email: "", adresse: "" };

export default function Fournisseurs() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const editing = form.id !== null;

  async function refresh() { setItems(await getFournisseurs()); }
  useEffect(() => { refresh(); }, []);

  function handleChange(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  async function handleSubmit(e) {
    e.preventDefault(); setError(""); setSaving(true);
    try {
      if (editing) await updateFournisseur(form.id, form); else await createFournisseur(form);
      setForm(EMPTY); await refresh();
    } catch (err) { setError(err.message); } finally { setSaving(false); }
  }

  async function handleDelete(f) {
    if (!window.confirm(`Supprimer ${f.nom} ?`)) return;
    try { await deleteFournisseur(f.id); if (form.id === f.id) setForm(EMPTY); await refresh(); } catch (err) { setError(err.message); }
  }

  return (
    <div className="two-col">
      <section className="card">
        <h1 className="page-title">Fournisseurs</h1>
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>Nom</th><th>Téléphone</th><th>Email</th><th>Adresse</th><th>Actions</th></tr></thead>
            <tbody>
              {items.length === 0 && <tr><td colSpan="5" className="muted">Aucun fournisseur.</td></tr>}
              {items.map((f) => (
                <tr key={f.id}>
                  <td>{f.nom}</td><td>{f.telephone || "—"}</td><td>{f.email || "—"}</td><td>{f.adresse || "—"}</td>
                  <td className="actions"><button className="link-btn" onClick={() => { setError(""); setForm({ ...f, telephone: f.telephone || "", email: f.email || "", adresse: f.adresse || "" }); }}>Modifier</button><span aria-hidden="true">·</span><button className="link-btn danger" onClick={() => handleDelete(f)}>Supprimer</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="card side-card">
        <h2>{editing ? "Modifier le fournisseur" : "Nouveau fournisseur"}</h2>
        <form onSubmit={handleSubmit}>
          {error && <p className="error" role="alert">{error}</p>}
          <label htmlFor="f-nom">Nom</label>
          <input id="f-nom" name="nom" value={form.nom} onChange={handleChange} required />
          <label htmlFor="f-tel">Téléphone</label>
          <input id="f-tel" name="telephone" value={form.telephone} onChange={handleChange} />
          <label htmlFor="f-email">Email</label>
          <input id="f-email" name="email" type="email" value={form.email} onChange={handleChange} />
          <label htmlFor="f-adr">Adresse</label>
          <input id="f-adr" name="adresse" value={form.adresse} onChange={handleChange} />
          <button className="btn btn-block" disabled={saving}>{saving ? "Enregistrement..." : editing ? "Enregistrer" : "Ajouter"}</button>
          {editing && <button type="button" className="btn btn-outline btn-block mt" onClick={() => { setForm(EMPTY); setError(""); }}>Annuler</button>}
        </form>
      </section>
    </div>
  );
}
