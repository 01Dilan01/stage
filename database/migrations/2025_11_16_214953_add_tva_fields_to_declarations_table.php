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
    Schema::table('declarations', function (Blueprint $table) {
        $table->decimal('chiffre_affaires_ht', 15, 2)->default(0);
        $table->decimal('tva_collectee', 15, 2)->default(0);
        $table->decimal('tva_deductible', 15, 2)->default(0);
    });
}

    /**
     * Reverse the migrations.
     */
  public function down(): void
{
    Schema::table('declarations', function (Blueprint $table) {
        $table->dropColumn(['chiffre_affaires_ht', 'tva_collectee', 'tva_deductible']);
    });
}
};
