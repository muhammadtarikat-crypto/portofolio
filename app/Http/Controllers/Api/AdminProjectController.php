<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminProjectController extends Controller
{
    public function index(): JsonResponse
    {
        $projects = Project::query()->orderByDesc('created_at')->get();

        return response()->json([
            'status' => 'success',
            'data' => $projects->map(fn (Project $project) => $this->projectPayload($project)),
        ], 200);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->normalizedData($request);
        $validated = $this->validateProject($request, $data);

        $project = Project::create($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Proyek baru berhasil ditambahkan ke portofolio.',
            'data' => $this->projectPayload($project),
        ], 201);
    }

    public function show(Project $project): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => $this->projectPayload($project),
        ], 200);
    }

    public function update(Request $request, Project $project): JsonResponse
    {
        $data = $this->normalizedData($request);
        $validated = $this->validateProject($request, $data);

        $project->update($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Data proyek berhasil diperbarui.',
            'data' => $this->projectPayload($project->refresh()),
        ], 200);
    }

    public function destroy(Project $project): JsonResponse
    {
        $title = $project->title;
        $project->delete();

        return response()->json([
            'status' => 'success',
            'message' => "Proyek '{$title}' berhasil dihapus dari sistem.",
        ], 200);
    }

    /**
     * @return array<string, mixed>
     */
    private function normalizedData(Request $request): array
    {
        $technology = $request->input('teknologi', $request->input('tags'));
        if (is_string($technology)) {
            $technology = array_values(array_filter(array_map('trim', explode(',', $technology))));
        } elseif (! is_array($technology)) {
            $technology = [];
        }

        $request->merge([
            'title' => $request->input('title', $request->input('judul_proyek')),
            'description' => $request->input('description', $request->input('deskripsi')),
            'category' => $request->input('category', $request->input('kategori')),
            'tags' => $technology,
            'image' => $request->input('image', $request->input('gambar')),
            'demo_url' => $request->input('demo_url', $request->input('link_demo')),
            'repo_url' => $request->input('repo_url', $request->input('link_github')),
        ]);

        return $request->all();
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function validateProject(Request $request, array $data): array
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'description' => ['required', 'string', 'min:10'],
            'category' => ['required', 'string', 'max:50'],
            'tags' => ['required', 'array', 'min:1'],
            'image' => ['nullable', 'string', 'max:255'],
            'demo_url' => ['nullable', 'url', 'max:255'],
            'repo_url' => ['nullable', 'url', 'max:255'],
        ], [
            'title.required' => 'Judul proyek wajib diisi.',
            'title.max' => 'Judul proyek maksimal 150 karakter.',
            'description.required' => 'Deskripsi proyek wajib diisi.',
            'description.min' => 'Deskripsi proyek minimal 10 karakter.',
            'category.required' => 'Kategori proyek wajib dipilih.',
            'tags.required' => 'Teknologi proyek wajib diisi.',
            'demo_url.url' => 'Format tautan demo harus berupa URL valid.',
            'repo_url.url' => 'Format tautan GitHub harus berupa URL valid.',
        ]);

        $slug = $data['slug'] ?? null;

        return [
            'title' => $validated['title'],
            'slug' => $slug ?: str($validated['title'])->slug()->toString(),
            'category' => $validated['category'],
            'description' => $validated['description'],
            'image' => $validated['image'] ?? 'images/project-portfolio-web.svg',
            'tags' => $validated['tags'],
            'demo_url' => $validated['demo_url'] ?? null,
            'repo_url' => $validated['repo_url'] ?? null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function projectPayload(Project $project): array
    {
        return [
            'id' => $project->id,
            'title' => $project->title,
            'judul_proyek' => $project->title,
            'slug' => $project->slug,
            'category' => $project->category,
            'kategori' => $project->category,
            'description' => $project->description,
            'deskripsi' => $project->description,
            'image' => $project->image,
            'gambar' => $project->image,
            'tags' => $project->tags ?? [],
            'teknologi' => is_array($project->tags) ? implode(', ', $project->tags) : '',
            'demo_url' => $project->demo_url,
            'link_demo' => $project->demo_url,
            'repo_url' => $project->repo_url,
            'link_github' => $project->repo_url,
            'created_at' => $project->created_at,
            'updated_at' => $project->updated_at,
        ];
    }
}
