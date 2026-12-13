<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Medicament extends Model
{
    use HasFactory;

    protected $fillable = [
        'nom',
        'categorie',
        'forme',
        'prix_vente',
        'stock',
        'seuil_alerte',
        'date_peremption',
        'fournisseur_id',
    ];

    protected function casts(): array
    {
        return [
            'prix_vente' => 'decimal:2',
            'stock' => 'integer',
            'seuil_alerte' => 'integer',
            'date_peremption' => 'date',
        ];
    }

    public function fournisseur()
    {
        return $this->belongsTo(Fournisseur::class);
    }

    public function ligneVentes()
    {
        return $this->hasMany(LigneVente::class);
    }

    public function livraisons()
    {
        return $this->hasMany(Livraison::class);
    }
}
