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
            // Champs communs
            $table->string('adresse_professionnelle')->nullable()->after('adresse');
            $table->string('adresse_residence')->nullable()->after('adresse_professionnelle');
            $table->string('lieu_exploitation')->nullable()->after('adresse_residence');
            $table->string('telephone_secondaire')->nullable()->after('telephone');
            $table->string('site_web')->nullable()->after('email');
            $table->string('statut_tva')->nullable()->after('regime_fiscal');
            $table->date('date_debut_activite')->nullable()->after('date_creation');
            
            // Champs spécifiques aux personnes physiques
            $table->enum('sexe', ['M', 'F'])->nullable()->after('nom_ou_raison_sociale');
            $table->date('date_naissance')->nullable()->after('sexe');
            $table->string('lieu_naissance')->nullable()->after('date_naissance');
            $table->string('nationalite')->nullable()->after('lieu_naissance');
            $table->string('cin_passeport')->nullable()->after('nationalite');
            $table->date('date_delivrance_cin')->nullable()->after('cin_passeport');
            $table->string('lieu_delivrance_cin')->nullable()->after('date_delivrance_cin');
            $table->string('nature_activite')->nullable()->after('lieu_delivrance_cin');
            
            // Champs spécifiques aux personnes morales
            $table->string('sigle')->nullable()->after('nom_ou_raison_sociale');
            $table->string('forme_juridique')->nullable()->after('sigle');
            $table->string('num_rcs')->nullable()->after('forme_juridique');
            $table->date('date_rcs')->nullable()->after('num_rcs');
            $table->string('num_stat')->nullable()->after('date_rcs');
            $table->text('objet_social')->nullable()->after('num_stat');
            $table->string('adresse_siege_social')->nullable()->after('adresse');
            $table->string('adresse_etablissements_secondaires')->nullable()->after('adresse_siege_social');
            
            // Représentant légal pour les personnes morales
            $table->string('nom_representant')->nullable()->after('adresse_etablissements_secondaires');
            $table->string('prenoms_representant')->nullable()->after('nom_representant');
            $table->date('date_naissance_representant')->nullable()->after('prenoms_representant');
            $table->string('lieu_naissance_representant')->nullable()->after('date_naissance_representant');
            $table->string('fonction_representant')->nullable()->after('lieu_naissance_representant');
            $table->string('cin_representant')->nullable()->after('fonction_representant');
            $table->string('adresse_representant')->nullable()->after('cin_representant');
            $table->string('telephone_representant')->nullable()->after('adresse_representant');
            $table->string('email_representant')->nullable()->after('telephone_representant');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('contribuables', function (Blueprint $table) {
            // Drop common fields
            $columnsToDrop = [
                'adresse_professionnelle',
                'adresse_residence',
                'lieu_exploitation',
                'telephone_secondaire',
                'site_web',
                'statut_tva',
                'date_debut_activite',
                
                // Personne physique fields
                'sexe',
                'date_naissance',
                'lieu_naissance',
                'nationalite',
                'cin_passeport',
                'date_delivrance_cin',
                'lieu_delivrance_cin',
                'nature_activite',
                
                // Personne morale fields
                'sigle',
                'forme_juridique',
                'num_rcs',
                'date_rcs',
                'num_stat',
                'objet_social',
                'adresse_siege_social',
                'adresse_etablissements_secondaires',
                
                // Représentant légal fields
                'nom_representant',
                'prenoms_representant',
                'date_naissance_representant',
                'lieu_naissance_representant',
                'fonction_representant',
                'cin_representant',
                'adresse_representant',
                'telephone_representant',
                'email_representant'
            ];
            
            foreach ($columnsToDrop as $column) {
                if (Schema::hasColumn('contribuables', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};
