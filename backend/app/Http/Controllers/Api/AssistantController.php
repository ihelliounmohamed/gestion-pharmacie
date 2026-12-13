<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AssistantController extends Controller
{
    /**
     * List all assistants (pharmacien only).
     */
    public function index()
    {
        $assistants = User::query()
            ->where('role', 'assistant')
            ->orderBy('name')
            ->get();

        return response()->json($assistants);
    }

    /**
     * Create a new assistant account (pharmacien only).
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6'],
        ]);

        $assistant = User::create([
            'name' => trim($validated['name']),
            'email' => strtolower(trim($validated['email'])),
            'password' => $validated['password'],
            'role' => 'assistant',
            'is_active' => true,
        ]);

        return response()->json($assistant, 201);
    }

    /**
     * Update an assistant (password optional).
     */
    public function update(Request $request, User $assistant)
    {
        $this->ensureAssistant($assistant);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required', 'string', 'email', 'max:255',
                Rule::unique('users', 'email')->ignore($assistant->id),
            ],
            'password' => ['nullable', 'string', 'min:6'],
        ]);

        $assistant->name = trim($validated['name']);
        $assistant->email = strtolower(trim($validated['email']));
        if (! empty($validated['password'])) {
            $assistant->password = $validated['password'];
        }
        $assistant->save();

        return response()->json($assistant);
    }

    /**
     * Toggle active status of an assistant.
     */
    public function setActive(Request $request, User $assistant)
    {
        $this->ensureAssistant($assistant);

        $validated = $request->validate([
            'is_active' => ['required', 'boolean'],
        ]);

        $assistant->is_active = $validated['is_active'];
        $assistant->save();

        // Revoke tokens when deactivating so the assistant is logged out.
        if (! $assistant->is_active) {
            $assistant->tokens()->delete();
        }

        return response()->json($assistant);
    }

    /**
     * Delete an assistant account.
     */
    public function destroy(User $assistant)
    {
        $this->ensureAssistant($assistant);

        if ($assistant->ventes()->exists()) {
            return response()->json([
                'message' => "Impossible de supprimer cet assistant car il a des ventes associées. Désactivez-le plutôt."
            ], 409);
        }

        $assistant->tokens()->delete();
        $assistant->delete();

        return response()->json(['message' => 'Assistant supprimé.']);
    }

    /**
     * Ensure the target user is actually an assistant (not a pharmacien).
     */
    private function ensureAssistant(User $user): void
    {
        if ($user->role !== 'assistant') {
            abort(404);
        }
    }
}
