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
        Schema::table('paiements', function (Blueprint $table) {
            $table->foreignId('declaration_id')->nullable()->constrained('declarations')->after('contribuable_id');
            $table->index('declaration_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('paiements', function (Blueprint $table) {
            $table->dropForeign(['declaration_id']);
            $table->dropIndex(['declaration_id']);
            $table->dropColumn('declaration_id');
        });
    }
};
