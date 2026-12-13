<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Livraison;
use App\Models\Medicament;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LivraisonController extends Controller
{
    public function index()
    {
        $livraisons = Livraison::with(['fournisseur:id,nom', 'medicament:id,nom'])
            ->orderByDesc('date_livraison')
            ->get();

        return response()->json($livraisons);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'fournisseur_id' => ['required', 'exists:fournisseurs,id'],
            'medicament_id' => ['required', 'exists:medicaments,id'],
            'quantite' => ['required', 'integer', 'min:1'],
            'date_livraison' => ['required', 'date'],
            'statut' => ['nullable', 'in:en_attente,recue,annulee'],
        ]);

        $validated['statut'] = $validated['statut'] ?? 'en_attente';

        $livraison = DB::transaction(function () use ($validated) {
            $livraison = Livraison::create($validated);

            // If created directly as received, increment stock.
            if ($livraison->statut === 'recue') {
                Medicament::where('id', $livraison->medicament_id)->increment('stock', $livraison->quantite);
            }

            return $livraison;
        });

        return response()->json($livraison->load(['fournisseur:id,nom', 'medicament:id,nom']), 201);
    }

    public function show(Livraison $livraison)
    {
        return response()->json($livraison->load(['fournisseur:id,nom', 'medicament:id,nom']));
    }

    public function update(Request $request, Livraison $livraison)
    {
        $validated = $request->validate([
            'fournisseur_id' => ['required', 'exists:fournisseurs,id'],
            'medicament_id' => ['required', 'exists:medicaments,id'],
            'quantite' => ['required', 'integer', 'min:1'],
            'date_livraison' => ['required', 'date'],
            'statut' => ['required', 'in:en_attente,recue,annulee'],
        ]);

        $livraison = DB::transaction(function () use ($validated, $livraison) {
            $oldStatut = $livraison->statut;
            $oldQuantite = $livraison->quantite;
            $oldMedicamentId = $livraison->medicament_id;

            // Reverse old stock effect if it was received.
            if ($oldStatut === 'recue') {
                Medicament::where('id', $oldMedicamentId)->decrement('stock', $oldQuantite);
            }

            $livraison->update($validated);

            // Apply new stock effect if now received.
            if ($livraison->statut === 'recue') {
                Medicament::where('id', $livraison->medicament_id)->increment('stock', $livraison->quantite);
            }

            return $livraison;
        });

        return response()->json($livraison->load(['fournisseur:id,nom', 'medicament:id,nom']));
    }

    public function destroy(Livraison $livraison)
    {
        DB::transaction(function () use ($livraison) {
            // If a received delivery is deleted, reverse its stock effect.
            if ($livraison->statut === 'recue') {
                $livraison->medicament()->decrement('stock', $livraison->quantite);
            }
            $livraison->delete();
        });

        return response()->json(['message' => 'Livraison supprimée.']);
    }
}
