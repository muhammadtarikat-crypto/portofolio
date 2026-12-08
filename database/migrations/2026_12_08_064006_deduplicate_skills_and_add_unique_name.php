<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $duplicateNames = DB::table('skills')
            ->select('name')
            ->groupBy('name')
            ->havingRaw('COUNT(*) > 1')
            ->pluck('name');

        foreach ($duplicateNames as $name) {
            $ids = DB::table('skills')
                ->where('name', $name)
                ->orderBy('id')
                ->pluck('id');

            $keepId = $ids->first();
            foreach ($ids->skip(1) as $duplicateId) {
                if (Schema::hasTable('project_skill')) {
                    DB::table('project_skill')
                        ->where('skill_id', $duplicateId)
                        ->get()
                        ->each(function (object $pivot) use ($keepId): void {
                            $exists = DB::table('project_skill')
                                ->where('project_id', $pivot->project_id)
                                ->where('skill_id', $keepId)
                                ->exists();

                            if (! $exists) {
                                DB::table('project_skill')
                                    ->where('project_id', $pivot->project_id)
                                    ->where('skill_id', $pivot->skill_id)
                                    ->update(['skill_id' => $keepId]);
                            }
                        });

                    DB::table('project_skill')
                        ->where('skill_id', $duplicateId)
                        ->delete();
                }

                DB::table('skills')->where('id', $duplicateId)->delete();
            }
        }

        Schema::table('skills', function (Blueprint $table) {
            $table->unique('name');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('skills', function (Blueprint $table) {
            $table->dropUnique(['name']);
        });
    }
};
