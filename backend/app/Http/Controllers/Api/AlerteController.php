<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Medicament;

class AlerteController extends Controller
{
    /**
     * Alerts: low stock / out of stock / near expiry / expired.
     */
    public function index()
    {
        $today = now()->startOfDay();
        $soon = now()->addDays(30)->endOfDay();

        $medicaments = Medicament::orderBy('nom')->get();
        $alertes = [];

        foreach ($medicaments as $m) {
            if ($m->stock <= 0) {
                $alertes[] = [
                    'type' => 'rupture',
                    'niveau' => 'danger',
                    'message' => "Rupture de stock : {$m->nom}",
                    'medicament' => $this->med($m),
                ];
            } elseif ($m->stock <= $m->seuil_alerte) {
                $alertes[] = [
                    'type' => 'stock_bas',
                    'niveau' => 'warning',
                    'message' => "Stock bas : {$m->nom} ({$m->stock} restant, seuil {$m->seuil_alerte})",
                    'medicament' => $this->med($m),
                ];
            }

            if ($m->date_peremption) {
                $exp = $m->date_peremption->startOfDay();
                if ($exp->lt($today)) {
                    $alertes[] = [
                        'type' => 'perime',
                        'niveau' => 'danger',
                        'message' => "Périmé : {$m->nom} (expiré le {$m->date_peremption->format('d/m/Y')})",
                        'medicament' => $this->med($m),
                    ];
                } elseif ($exp->lte($soon)) {
                    $alertes[] = [
                        'type' => 'peremption_proche',
                        'niveau' => 'warning',
                        'message' => "Péremption proche : {$m->nom} (expire le {$m->date_peremption->format('d/m/Y')})",
                        'medicament' => $this->med($m),
                    ];
                }
            }
        }

        return response()->json($alertes);
    }

    private function med(Medicament $m): array
    {
        return [
            'id' => $m->id,
            'nom' => $m->nom,
            'stock' => $m->stock,
            'seuil_alerte' => $m->seuil_alerte,
            'date_peremption' => $m->date_peremption?->format('Y-m-d'),
        ];
    }
}
