<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('immatriculation_demandes', function (Blueprint $table) {
            $table->text('raison_rejet')->nullable()->after('nif_attribue');
        });
    }

    public function down()
    {
        Schema::table('immatriculation_demandes', function (Blueprint $table) {
            $table->dropColumn('raison_rejet');
        });
    }
};
