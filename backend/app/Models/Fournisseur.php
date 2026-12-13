<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Fournisseur extends Model
{
    use HasFactory;

    protected $fillable = [
        'nom',
        'telephone',
        'email',
        'adresse',
    ];

    public function medicaments()
    {
        return $this->hasMany(Medicament::class);
    }

    public function livraisons()
    {
        return $this->hasMany(Livraison::class);
    }
}
