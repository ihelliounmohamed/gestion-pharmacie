<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserIsPharmacien
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()?->role !== 'pharmacien') {
            return response()->json(['message' => 'Accès réservé au pharmacien.'], 403);
        }

        return $next($request);
    }
}
