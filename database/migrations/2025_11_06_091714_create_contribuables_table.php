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
        Schema::create('contribuables', function (Blueprint $table) {
            $table->id();
            $table->string('nif', 20)->unique();
            $table->string('nom_ou_raison_sociale');
            $table->enum('type_contribuable', ['personne_physique', 'personne_morale']);
            $table->string('regime_fiscal')->nullable();
            $table->date('date_creation')->nullable();
            $table->decimal('capital_ariary', 15, 2)->nullable();
            $table->string('rib')->nullable();
            $table->string('adresse')->nullable();
            $table->string('fokontany')->nullable();
            $table->string('email')->unique();
            $table->string('telephone', 30)->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('contribuables');
    }
};
