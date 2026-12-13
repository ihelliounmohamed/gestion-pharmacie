<?php

use App\Http\Controllers\Api\AlerteController;
use App\Http\Controllers\Api\AssistantController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\FournisseurController;
use App\Http\Controllers\Api\LivraisonController;
use App\Http\Controllers\Api\MedicamentController;
use App\Http\Controllers\Api\StatistiqueController;
use App\Http\Controllers\Api\StockController;
use App\Http\Controllers\Api\VenteController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public auth routes
|--------------------------------------------------------------------------
*/
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

/*
|--------------------------------------------------------------------------
| Authenticated routes
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Read access for all authenticated users (pharmacien + assistant)
    Route::get('/medicaments', [MedicamentController::class, 'index']);
    Route::get('/medicaments/{medicament}', [MedicamentController::class, 'show']);

    Route::get('/ventes', [VenteController::class, 'index']);
    Route::post('/ventes', [VenteController::class, 'store']);
    Route::get('/ventes/{vente}', [VenteController::class, 'show']);

    Route::get('/stock', [StockController::class, 'index']);
    Route::get('/alertes', [AlerteController::class, 'index']);

    Route::get('/livraisons', [LivraisonController::class, 'index']);
    Route::get('/livraisons/{livraison}', [LivraisonController::class, 'show']);

    Route::get('/fournisseurs', [FournisseurController::class, 'index']);
    Route::get('/fournisseurs/{fournisseur}', [FournisseurController::class, 'show']);

    /*
    | Pharmacien-only: management
    */
    Route::middleware('role.pharmacien')->group(function () {
        // Assistants
        Route::get('/assistants', [AssistantController::class, 'index']);
        Route::post('/assistants', [AssistantController::class, 'store']);
        Route::put('/assistants/{assistant}', [AssistantController::class, 'update']);
        Route::patch('/assistants/{assistant}/active', [AssistantController::class, 'setActive']);
        Route::delete('/assistants/{assistant}', [AssistantController::class, 'destroy']);

        // Medicaments
        Route::post('/medicaments', [MedicamentController::class, 'store']);
        Route::put('/medicaments/{medicament}', [MedicamentController::class, 'update']);
        Route::delete('/medicaments/{medicament}', [MedicamentController::class, 'destroy']);

        // Ventes (cancel/delete)
        Route::delete('/ventes/{vente}', [VenteController::class, 'destroy']);

        // Fournisseurs
        Route::post('/fournisseurs', [FournisseurController::class, 'store']);
        Route::put('/fournisseurs/{fournisseur}', [FournisseurController::class, 'update']);
        Route::delete('/fournisseurs/{fournisseur}', [FournisseurController::class, 'destroy']);

        // Livraisons
        Route::post('/livraisons', [LivraisonController::class, 'store']);
        Route::put('/livraisons/{livraison}', [LivraisonController::class, 'update']);
        Route::delete('/livraisons/{livraison}', [LivraisonController::class, 'destroy']);

        // Statistiques
        Route::get('/statistiques', [StatistiqueController::class, 'index']);
    });
});
