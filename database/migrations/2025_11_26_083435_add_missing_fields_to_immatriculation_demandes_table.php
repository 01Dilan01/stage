<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('immatriculation_demandes', function (Blueprint $table) {
            // Champs de base
            $table->foreignId('user_id')->nullable()->constrained()->onDelete('set null');
            $table->string('statut_tva', 50)->nullable();
            $table->date('date_creation')->nullable();
            $table->date('date_debut_activite')->nullable();
            
            // Coordonnées
            $table->string('telephone_secondaire', 50)->nullable();
            $table->string('site_web', 255)->nullable();
            $table->string('adresse_professionnelle', 255)->nullable();
            $table->string('adresse_residence', 255)->nullable();
            $table->string('lieu_exploitation', 255)->nullable();
            
            // Personne physique
            $table->char('sexe', 1)->nullable();
            $table->date('date_naissance')->nullable();
            $table->string('lieu_naissance', 255)->nullable();
            $table->string('nationalite', 100)->nullable();
            $table->string('cin_passeport', 50)->nullable();
            $table->date('date_delivrance_cin')->nullable();
            $table->string('lieu_delivrance_cin', 255)->nullable();
            $table->string('nature_activite', 255)->nullable();
            
            // Personne morale
            $table->string('sigle', 100)->nullable();
            $table->string('forme_juridique', 100)->nullable();
            $table->string('num_rcs', 50)->nullable();
            $table->date('date_rcs')->nullable();
            $table->string('num_stat', 50)->nullable();
            $table->text('objet_social')->nullable();
            $table->decimal('capital_ariary', 15, 2)->nullable();
            $table->string('adresse_siege_social', 255)->nullable();
            $table->text('adresse_etablissements_secondaires')->nullable();
            
            // Représentant légal
            $table->string('nom_representant', 255)->nullable();
            $table->date('date_naissance_representant')->nullable();
            $table->string('lieu_naissance_representant', 255)->nullable();
            $table->string('fonction_representant', 100)->nullable();
            $table->string('cin_representant', 50)->nullable();
            $table->string('adresse_representant', 255)->nullable();
            $table->string('telephone_representant', 50)->nullable();
            $table->string('email_representant', 255)->nullable();
            
            // Gestion de la demande
            $table->foreignId('traite_par')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamp('traite_le')->nullable();
            $table->foreignId('contribuable_id')->nullable()->constrained('contribuables')->onDelete('set null');
        });
    }

    public function down()
    {
        Schema::table('immatriculation_demandes', function (Blueprint $table) {
            $table->dropColumn([
                'user_id',
                'statut_tva',
                'date_creation',
                'date_debut_activite',
                'telephone_secondaire',
                'site_web',
                'adresse_professionnelle',
                'adresse_residence',
                'lieu_exploitation',
                'sexe',
                'date_naissance',
                'lieu_naissance',
                'nationalite',
                'cin_passeport',
                'date_delivrance_cin',
                'lieu_delivrance_cin',
                'nature_activite',
                'sigle',
                'forme_juridique',
                'num_rcs',
                'date_rcs',
                'num_stat',
                'objet_social',
                'capital_ariary',
                'adresse_siege_social',
                'adresse_etablissements_secondaires',
                'nom_representant',
                'date_naissance_representant',
                'lieu_naissance_representant',
                'fonction_representant',
                'cin_representant',
                'adresse_representant',
                'telephone_representant',
                'email_representant',
                'traite_par',
                'traite_le',
                'contribuable_id',
            ]);
        });
    }
};