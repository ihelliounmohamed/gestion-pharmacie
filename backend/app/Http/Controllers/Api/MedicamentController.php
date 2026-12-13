<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Medicament;
use Illuminate\Http\Request;

class MedicamentController extends Controller
{
    public function index()
    {
        $medicaments = Medicament::with('fournisseur')->orderBy('nom')->get();
        return response()->json($medicaments);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nom' => ['required', 'string', 'max:255'],
            'categorie' => ['nullable', 'string', 'max:100'],
            'forme' => ['nullable', 'string', 'max:100'],
            'prix_vente' => ['required', 'numeric', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'seuil_alerte' => ['required', 'integer', 'min:0'],
            'date_peremption' => ['nullable', 'date'],
            'fournisseur_id' => ['nullable', 'exists:fournisseurs,id'],
        ]);

        $medicament = Medicament::create($validated);
        return response()->json($medicament->load('fournisseur'), 201);
    }

    public function show(Medicament $medicament)
    {
        return response()->json($medicament->load('fournisseur'));
    }

    public function update(Request $request, Medicament $medicament)
    {
        $validated = $request->validate([
            'nom' => ['required', 'string', 'max:255'],
            'categorie' => ['nullable', 'string', 'max:100'],
            'forme' => ['nullable', 'string', 'max:100'],
            'prix_vente' => ['required', 'numeric', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'seuil_alerte' => ['required', 'integer', 'min:0'],
            'date_peremption' => ['nullable', 'date'],
            'fournisseur_id' => ['nullable', 'exists:fournisseurs,id'],
        ]);

        $medicament->update($validated);
        return response()->json($medicament->load('fournisseur'));
    }

    public function destroy(Medicament $medicament)
    {
        if ($medicament->ligneVentes()->exists() || $medicament->livraisons()->exists()) {
            return response()->json([
                'message' => "Impossible de supprimer ce médicament car il est lié à des ventes ou des livraisons. (Vous pouvez le laisser hors stock.)"
            ], 409);
        }

        $medicament->delete();
        return response()->json(['message' => 'Médicament supprimé.']);
    }
}
