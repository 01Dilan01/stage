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
        Schema::create('cartes_fiscales', function (Blueprint $table) {
            $table->id();
            $table->string('num_carte', 50)->unique();
            $table->foreignId('contribuable_id')->constrained('contribuables')->cascadeOnDelete();
            $table->string('qr_code_token', 64)->unique();
            $table->enum('statut', ['active','expiree'])->default('active');
            $table->date('date_delivrance');
            $table->date('date_expiration')->nullable();
            $table->string('mention')->default('ASSUJETI À LA TVA');
            $table->timestamps();

            $table->index(['contribuable_id', 'statut']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cartes_fiscales');
    }
};
