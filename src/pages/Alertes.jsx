import { useEffect, useState } from "react";
import { getAlertes } from "../services/alerteService.js";

const LABELS = { rupture: "Rupture", stock_bas: "Stock bas", perime: "Périmé", peremption_proche: "Péremption proche" };

export default function Alertes() {
  const [alertes, setAlertes] = useState([]);
  useEffect(() => { getAlertes().then(setAlertes).catch(() => {}); }, []);

  return (
    <div className="card">
      <h1 className="page-title">Alertes</h1>
      {alertes.length === 0 ? <p className="muted">Aucune alerte.</p> : (
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>Type</th><th>Message</th><th>Médicament</th><th>Stock</th><th>Péremption</th></tr></thead>
            <tbody>
              {alertes.map((a, i) => (
                <tr key={i}>
                  <td><span className={"badge " + (a.niveau === "danger" ? "badge-danger" : "badge-warn")}>{LABELS[a.type] || a.type}</span></td>
                  <td>{a.message}</td>
                  <td>{a.medicament?.nom}</td>
                  <td>{a.medicament?.stock}</td>
                  <td>{a.medicament?.date_peremption || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
