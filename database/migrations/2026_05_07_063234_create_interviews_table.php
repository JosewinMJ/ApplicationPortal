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
        Schema::create('interviews', function (Blueprint $table) {
            $table->id();
            $table->foreignId('application_id')->constrained()->onDelete('cascade');
            $table->string('applicant_email', 60);
            $table->string('applicant_name', 100);
            $table->dateTime('scheduled_date');
            $table->integer('round_number')->default(1);
            $table->string('interviewer', 100)->nullable();
            $table->string('meeting_link', 400)->nullable();
            $table->string('status', 50)->default('Scheduled');
            $table->string('outcome', 50)->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('interviews');
    }
};
