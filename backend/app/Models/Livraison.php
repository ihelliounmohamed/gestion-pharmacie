<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Livraison extends Model
{
    use HasFactory;

    protected $fillable = [
        'fournisseur_id',
        'medicament_id',
        'quantite',
        'date_livraison',
        'statut',
    ];

    protected function casts(): array
    {
        return [
            'quantite' => 'integer',
            'date_livraison' => 'date',
        ];
    }

    public function fournisseur()
    {
        return $this->belongsTo(Fournisseur::class);
    }

    public function medicament()
    {
        return $this->belongsTo(Medicament::class);
    }
}
