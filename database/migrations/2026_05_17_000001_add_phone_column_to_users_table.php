<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone')->nullable()->unique()->after('email');
        });

        // Copy existing phone numbers from user_profiles to users table
        try {
            $profiles = DB::table('user_profiles')->whereNotNull('phone')->get();
            foreach ($profiles as $profile) {
                if ($profile->phone) {
                    DB::table('users')
                        ->where('id', $profile->user_id)
                        ->update(['phone' => $profile->phone]);
                }
            }
        } catch (\Exception $e) {
            // Silence exceptions if tables don't exist yet or are empty during seeding
            \Log::warning("Migration phone sync warning: " . $e->getMessage());
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('phone');
        });
    }
};
