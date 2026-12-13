import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Layout from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Assistants from "./pages/Assistants.jsx";
import Medicaments from "./pages/Medicaments.jsx";
import Ventes from "./pages/Ventes.jsx";
import Stock from "./pages/Stock.jsx";
import Alertes from "./pages/Alertes.jsx";
import Livraisons from "./pages/Livraisons.jsx";
import Fournisseurs from "./pages/Fournisseurs.jsx";
import Statistiques from "./pages/Statistiques.jsx";

export default function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Everything below requires authentication */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/medicaments" replace />} />

          {/* Pages for every logged-in user (assistant + pharmacien) */}
          <Route path="medicaments" element={<Medicaments />} />
          <Route path="ventes" element={<Ventes />} />
          <Route path="stock" element={<Stock />} />
          <Route path="alertes" element={<Alertes />} />
          <Route path="livraisons" element={<Livraisons />} />

          {/* Pharmacien only */}
          <Route element={<ProtectedRoute roles={["pharmacien"]} />}>
            <Route path="fournisseurs" element={<Fournisseurs />} />
            <Route path="assistants" element={<Assistants />} />
            <Route path="statistiques" element={<Statistiques />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
