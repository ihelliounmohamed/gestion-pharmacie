<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LigneVente;
use App\Models\Medicament;
use App\Models\Vente;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class VenteController extends Controller
{
    public function index()
    {
        $ventes = Vente::with(['user:id,name', 'lignes.medicament:id,nom'])
            ->orderByDesc('date_vente')
            ->get();

        return response()->json($ventes);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'date_vente' => ['nullable', 'date'],
            'lignes' => ['required', 'array', 'min:1'],
            'lignes.*.medicament_id' => ['required', 'exists:medicaments,id'],
            'lignes.*.quantite' => ['required', 'integer', 'min:1'],
        ]);

        $vente = DB::transaction(function () use ($validated, $request) {
            $total = 0;
            $lignesData = [];

            foreach ($validated['lignes'] as $ligne) {
                $medicament = Medicament::lockForUpdate()->findOrFail($ligne['medicament_id']);
                $quantite = (int) $ligne['quantite'];

                if ($medicament->stock < $quantite) {
                    throw ValidationException::withMessages([
                        'lignes' => ["Stock insuffisant pour {$medicament->nom} (disponible: {$medicament->stock})."],
                    ]);
                }

                $prix = (float) $medicament->prix_vente;
                $sousTotal = $prix * $quantite;
                $total += $sousTotal;

                $medicament->decrement('stock', $quantite);

                $lignesData[] = [
                    'medicament_id' => $medicament->id,
                    'quantite' => $quantite,
                    'prix_unitaire' => $prix,
                    'sous_total' => $sousTotal,
                ];
            }

            $vente = Vente::create([
                'user_id' => $request->user()->id,
                'date_vente' => $validated['date_vente'] ?? now(),
                'total' => $total,
            ]);

            foreach ($lignesData as $data) {
                $vente->lignes()->create($data);
            }

            return $vente;
        });

        return response()->json($vente->load(['user:id,name', 'lignes.medicament:id,nom']), 201);
    }

    public function show(Vente $vente)
    {
        return response()->json($vente->load(['user:id,name', 'lignes.medicament:id,nom']));
    }

    public function destroy(Vente $vente)
    {
        DB::transaction(function () use ($vente) {
            // Restock on delete (simple reversal).
            foreach ($vente->lignes as $ligne) {
                $ligne->medicament()->increment('stock', $ligne->quantite);
            }
            $vente->delete();
        });

        return response()->json(['message' => 'Vente supprimée.']);
    }
}
