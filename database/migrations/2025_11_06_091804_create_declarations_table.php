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
        Schema::create('declarations', function (Blueprint $table) {
            $table->id();
            $table->string('ref_declaration', 30)->unique();
            $table->foreignId('contribuable_id')->constrained('contribuables')->cascadeOnDelete();
            $table->enum('nature_impot', ['TVA','IR','IS','IRSA'])->default('TVA');
            $table->string('periode_imposition', 20); // ex: 2025-10
            $table->decimal('montant_total', 15, 2)->default(0);
            $table->decimal('amende', 15, 2)->default(0);
            $table->decimal('penalite', 15, 2)->default(0);
            $table->date('date_declaration');
            $table->enum('statut', ['brouillon','en_attente','validee','rejetee'])->default('en_attente');
            $table->date('date_validation')->nullable();
            $table->timestamps();

            $table->index(['contribuable_id', 'periode_imposition']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('declarations');
    }
};
