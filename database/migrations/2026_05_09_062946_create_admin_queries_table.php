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
        Schema::create('admin_queries', function (Blueprint $table) {
            $table->id();
            $table->string('application_id');
            $table->string('applicant_email');
            $table->text('query_text');
            $table->string('response_type')->default('text'); // 'text', 'file', 'both'
            $table->text('response_text')->nullable();
            $table->string('response_file')->nullable();
            $table->string('status')->default('Pending'); // 'Pending', 'Answered'
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('admin_queries');
    }
};
