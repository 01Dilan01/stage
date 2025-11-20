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
        Schema::table('contribuables', function (Blueprint $table) {
            $table->string('banque_nom')->nullable()->after('rib');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('contribuables', function (Blueprint $table) {
            $table->dropColumn('banque_nom');
        });
    }
};
