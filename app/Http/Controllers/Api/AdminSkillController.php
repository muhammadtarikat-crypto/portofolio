<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Skill;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminSkillController extends Controller
{
    public function index(): JsonResponse
    {
        $skills = Skill::query()->orderBy('sort')->get();

        return response()->json([
            'status' => 'success',
            'data' => $skills,
        ], 200);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'category' => ['required', 'string', 'max:100'],
            'icon' => ['nullable', 'string', 'max:255'],
            'sort' => ['nullable', 'integer', 'min:0'],
        ]);

        $validated['icon'] = $validated['icon'] ?? '';
        $validated['sort'] = $validated['sort'] ?? 0;
        $skill = Skill::create($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Keahlian berhasil ditambahkan.',
            'data' => $skill,
        ], 201);
    }

    public function update(Request $request, Skill $skill): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'category' => ['required', 'string', 'max:100'],
            'icon' => ['nullable', 'string', 'max:255'],
            'sort' => ['nullable', 'integer', 'min:0'],
        ]);

        $skill->update($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Keahlian berhasil diperbarui.',
            'data' => $skill,
        ], 200);
    }

    public function destroy(Skill $skill): JsonResponse
    {
        $skill->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Keahlian berhasil dihapus.',
        ], 200);
    }
}
