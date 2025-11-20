<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('immatriculation_demandes', function (Blueprint $table) {
            $table->id();
            $table->string('nom_ou_raison_sociale');
            $table->string('type_contribuable');
            $table->string('regime_fiscal')->nullable();
            $table->string('email');
            $table->string('telephone')->nullable();
            $table->string('adresse')->nullable();
            $table->string('fokontany')->nullable();
            $table->string('mot_de_passe'); // hashé
            $table->enum('statut', ['en_attente','approuvee','rejetee'])->default('en_attente');
            $table->string('nif_attribue')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('immatriculation_demandes');
    }
};
