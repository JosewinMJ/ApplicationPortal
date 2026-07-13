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
        Schema::create('applications', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100)->nullable();
            $table->string('role', 30)->nullable();
            $table->string('phone', 50)->nullable();
            $table->string('email', 60)->nullable();
            $table->text('address')->nullable();
            $table->string('nationality', 100)->nullable();
            $table->string('degree', 100)->nullable();
            $table->string('university', 100)->nullable();
            $table->string('country', 100)->nullable();
            $table->text('experience')->nullable();
            $table->string('specialty', 100)->nullable();
            $table->string('workplace', 100)->nullable();
            $table->string('shift', 100)->nullable();
            $table->string('availability', 100)->nullable();
            $table->string('status', 50)->default('Pending');
            $table->string('nmc_pin', 20)->nullable();
            $table->string('dbs_number', 30)->nullable();
            $table->string('training_expiry', 100)->nullable();
            $table->string('share_code', 50)->nullable();
            $table->string('visa_type', 50)->nullable();
            $table->timestamp('applied_date')->nullable();
            $table->longText('documents_json')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('applications');
    }
};
