<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Fournisseur;
use App\Models\LigneVente;
use App\Models\Medicament;
use App\Models\Vente;
use Illuminate\Support\Facades\DB;

class StatistiqueController extends Controller
{
    public function index()
    {
        $today = now()->startOfDay();
        $soon = now()->addDays(30)->endOfDay();
        $monthStart = now()->startOfMonth();

        $totalVentes = (float) Vente::sum('total');
        $ventesMois = (float) Vente::where('date_vente', '>=', $monthStart)->sum('total');
        $nombreVentes = Vente::count();
        $nombreMedicaments = Medicament::count();
        $nombreFournisseurs = Fournisseur::count();
        $ruptures = Medicament::where('stock', '<=', 0)->count();
        $stockBas = Medicament::whereColumn('stock', '>', DB::raw('0'))
            ->whereColumn('stock', '<=', 'seuil_alerte')->count();
        $perimes = Medicament::whereNotNull('date_peremption')->where('date_peremption', '<', $today)->count();
        $peremptionProche = Medicament::whereNotNull('date_peremption')
            ->whereBetween('date_peremption', [$today, $soon])->count();

        $topMedicaments = LigneVente::select('medicament_id', DB::raw('SUM(quantite) as quantite_vendue'), DB::raw('SUM(sous_total) as chiffre'))
            ->with('medicament:id,nom')
            ->groupBy('medicament_id')
            ->orderByDesc('quantite_vendue')
            ->limit(5)
            ->get()
            ->map(fn ($l) => [
                'medicament' => $l->medicament?->nom ?? 'Inconnu',
                'quantite_vendue' => (int) $l->quantite_vendue,
                'chiffre' => (float) $l->chiffre,
            ]);

        $dernieresVentes = Vente::with('user:id,name')
            ->orderByDesc('date_vente')
            ->limit(5)
            ->get()
            ->map(fn ($v) => [
                'id' => $v->id,
                'date_vente' => $v->date_vente?->format('Y-m-d H:i'),
                'total' => (float) $v->total,
                'vendeur' => $v->user?->name,
            ]);

        return response()->json([
            'totaux' => [
                'chiffre_affaires' => $totalVentes,
                'ventes_mois' => $ventesMois,
                'nombre_ventes' => $nombreVentes,
                'nombre_medicaments' => $nombreMedicaments,
                'nombre_fournisseurs' => $nombreFournisseurs,
                'ruptures' => $ruptures,
                'stock_bas' => $stockBas,
                'perimes' => $perimes,
                'peremption_proche' => $peremptionProche,
            ],
            'top_medicaments' => $topMedicaments,
            'dernieres_ventes' => $dernieresVentes,
        ]);
    }
}
