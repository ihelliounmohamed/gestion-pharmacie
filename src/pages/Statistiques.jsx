import { useEffect, useState } from "react";
import { getStatistiques } from "../services/statistiqueService.js";

export default function Statistiques() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => { getStatistiques().then(setData).catch((e) => setError(e.message)); }, []);

  if (error) return <div className="card"><p className="error">{error}</p></div>;
  if (!data) return <div className="card"><p className="muted">Chargement...</p></div>;

  const t = data.totaux || {};
  const cards = [
    ["Chiffre d'affaires", `${Number(t.chiffre_affaires || 0).toFixed(2)} DH`],
    ["Ventes du mois", `${Number(t.ventes_mois || 0).toFixed(2)} DH`],
    ["Nombre de ventes", t.nombre_ventes],
    ["Médicaments", t.nombre_medicaments],
    ["Fournisseurs", t.nombre_fournisseurs],
    ["Ruptures", t.ruptures],
    ["Stock bas", t.stock_bas],
    ["Périmés", t.perimes],
  ];

  return (
    <div>
      <h1 className="page-title">Statistiques</h1>
      <div className="stats-grid">
        {cards.map(([label, value]) => (
          <div key={label} className="card stat-card">
            <div className="stat-value">{value}</div>
            <div className="muted">{label}</div>
          </div>
        ))}
      </div>

      <div className="two-col" style={{ marginTop: 24 }}>
        <section className="card" style={{ flex: 1 }}>
          <h2 style={{ marginBottom: 12 }}>Médicaments les plus vendus</h2>
          <table className="table">
            <thead><tr><th>Médicament</th><th>Quantité vendue</th><th>Chiffre (DH)</th></tr></thead>
            <tbody>
              {(data.top_medicaments || []).length === 0 && <tr><td colSpan="3" className="muted">Aucune donnée.</td></tr>}
              {(data.top_medicaments || []).map((m, i) => (
                <tr key={i}><td>{m.medicament}</td><td>{m.quantite_vendue}</td><td>{Number(m.chiffre).toFixed(2)}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="card" style={{ flex: 1 }}>
          <h2 style={{ marginBottom: 12 }}>Dernières ventes</h2>
          <table className="table">
            <thead><tr><th>#</th><th>Date</th><th>Vendeur</th><th>Total (DH)</th></tr></thead>
            <tbody>
              {(data.dernieres_ventes || []).length === 0 && <tr><td colSpan="4" className="muted">Aucune vente.</td></tr>}
              {(data.dernieres_ventes || []).map((v) => (
                <tr key={v.id}><td>{v.id}</td><td>{v.date_vente}</td><td>{v.vendeur || "—"}</td><td>{Number(v.total).toFixed(2)}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
