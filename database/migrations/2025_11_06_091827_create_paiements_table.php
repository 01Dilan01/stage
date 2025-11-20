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
        Schema::create('paiements', function (Blueprint $table) {
            $table->id();
            $table->string('ref_paiement', 40)->unique();
            $table->foreignId('contribuable_id')->constrained('contribuables')->cascadeOnDelete();
            $table->decimal('montant', 15, 2);
            $table->date('date_paiement');
            $table->enum('mode_paiement', ['virement','simulateur'])->default('simulateur');
            $table->enum('statut', ['en_attente','valide'])->default('en_attente');
            $table->string('banque_payeur')->nullable();
            $table->string('rib_payeur')->nullable();
            $table->string('reference_virement')->unique()->nullable();
            $table->string('preuve_url')->nullable();
            $table->timestamps();

            $table->index(['contribuable_id', 'date_paiement']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('paiements');
    }
};
