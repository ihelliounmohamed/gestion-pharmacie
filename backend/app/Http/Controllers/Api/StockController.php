<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Medicament;

class StockController extends Controller
{
    /**
     * Stock view: all medicines with current stock and alert flags.
     */
    public function index()
    {
        $medicaments = Medicament::with('fournisseur:id,nom')
            ->orderBy('nom')
            ->get()
            ->map(function ($m) {
                return [
                    'id' => $m->id,
                    'nom' => $m->nom,
                    'categorie' => $m->categorie,
                    'stock' => $m->stock,
                    'seuil_alerte' => $m->seuil_alerte,
                    'date_peremption' => $m->date_peremption?->format('Y-m-d'),
                    'fournisseur' => $m->fournisseur ? ['id' => $m->fournisseur->id, 'nom' => $m->fournisseur->nom] : null,
                    'rupture' => $m->stock <= 0,
                    'stock_bas' => $m->stock > 0 && $m->stock <= $m->seuil_alerte,
                ];
            });

        return response()->json($medicaments);
    }
}
