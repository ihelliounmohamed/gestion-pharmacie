import { useEffect, useState } from "react";
import { getStock } from "../services/stockService.js";

export default function Stock() {
  const [items, setItems] = useState([]);
  useEffect(() => { getStock().then(setItems).catch(() => {}); }, []);

  return (
    <div className="card">
      <h1 className="page-title">Stock</h1>
      <div className="table-scroll">
        <table className="table">
          <thead><tr><th>Médicament</th><th>Catégorie</th><th>Stock</th><th>Seuil</th><th>Péremption</th><th>État</th></tr></thead>
          <tbody>
            {items.length === 0 && <tr><td colSpan="6" className="muted">Aucun médicament.</td></tr>}
            {items.map((m) => (
              <tr key={m.id}>
                <td>{m.nom}</td>
                <td>{m.categorie || "—"}</td>
                <td>{m.stock}</td>
                <td>{m.seuil_alerte}</td>
                <td>{m.date_peremption || "—"}</td>
                <td>
                  {m.rupture ? <span className="badge badge-danger">Rupture</span>
                    : m.stock_bas ? <span className="badge badge-warn">Stock bas</span>
                    : <span className="badge badge-ok">OK</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
