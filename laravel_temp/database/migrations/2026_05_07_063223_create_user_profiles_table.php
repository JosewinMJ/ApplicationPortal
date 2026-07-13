<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('user_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('email', 60)->unique();
            $table->string('phone', 50)->nullable();
            $table->string('address', 400)->nullable();
            $table->string('nationality', 100)->nullable();
            $table->string('country', 100)->nullable();
            $table->string('degree', 100)->nullable();
            $table->string('university', 100)->nullable();
            $table->string('specialty', 100)->nullable();
            $table->text('experience')->nullable();
            $table->string('nmc_pin', 20)->nullable();
            $table->string('dbs_number', 30)->nullable();
            $table->string('training_expiry', 100)->nullable();
            $table->string('share_code', 50)->nullable();
            $table->string('visa_type', 50)->nullable();
            $table->string('gender', 20)->nullable();
            $table->string('dob', 50)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('user_profiles');
    }
};
