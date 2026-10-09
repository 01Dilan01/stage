<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private array $foreignKeys = [
        ['users', 'users_contribuable_id_foreign', 'contribuable_id', 'contribuables', 'set null'],
        ['declarations', 'declarations_contribuable_id_foreign', 'contribuable_id', 'contribuables', 'cascade'],
        ['paiements', 'paiements_contribuable_id_foreign', 'contribuable_id', 'contribuables', 'cascade'],
        ['paiements', 'paiements_declaration_id_foreign', 'declaration_id', 'declarations', 'restrict'],
        ['declaration_paiement', 'declaration_paiement_declaration_id_foreign', 'declaration_id', 'declarations', 'cascade'],
        ['declaration_paiement', 'declaration_paiement_paiement_id_foreign', 'paiement_id', 'paiements', 'cascade'],
        ['cartes_fiscales', 'cartes_fiscales_contribuable_id_foreign', 'contribuable_id', 'contribuables', 'cascade'],
        ['immatriculation_demandes', 'immatriculation_demandes_user_id_foreign', 'user_id', 'users', 'set null'],
        ['immatriculation_demandes', 'immatriculation_demandes_traite_par_foreign', 'traite_par', 'users', 'set null'],
        ['immatriculation_demandes', 'immatriculation_demandes_contribuable_id_foreign', 'contribuable_id', 'contribuables', 'set null'],
        ['model_has_permissions', 'model_has_permissions_permission_id_foreign', 'permission_id', 'permissions', 'cascade'],
        ['model_has_roles', 'model_has_roles_role_id_foreign', 'role_id', 'roles', 'cascade'],
        ['role_has_permissions', 'role_has_permissions_permission_id_foreign', 'permission_id', 'permissions', 'cascade'],
        ['role_has_permissions', 'role_has_permissions_role_id_foreign', 'role_id', 'roles', 'cascade'],
    ];

    private array $tables = [
        'cache',
        'cache_locks',
        'cartes_fiscales',
        'contribuables',
        'declaration_paiement',
        'declarations',
        'failed_jobs',
        'immatriculation_demandes',
        'job_batches',
        'jobs',
        'migrations',
        'model_has_permissions',
        'model_has_roles',
        'paiements',
        'password_reset_tokens',
        'permissions',
        'personal_access_tokens',
        'role_has_permissions',
        'roles',
        'sessions',
        'users',
    ];

    public function up(): void
    {
        if (DB::connection()->getDriverName() !== 'mysql') {
            return;
        }

        foreach ($this->tables as $table) {
            DB::statement("ALTER TABLE `{$table}` ENGINE=InnoDB");
        }

        foreach ($this->foreignKeys as [$table, $name, $column, $referencedTable, $onDelete]) {
            $exists = DB::table('information_schema.KEY_COLUMN_USAGE')
                ->where('CONSTRAINT_SCHEMA', DB::getDatabaseName())
                ->where('TABLE_NAME', $table)
                ->where('COLUMN_NAME', $column)
                ->where('REFERENCED_TABLE_NAME', $referencedTable)
                ->where('REFERENCED_COLUMN_NAME', 'id')
                ->exists();

            if ($exists) {
                continue;
            }

            DB::statement(
                "ALTER TABLE `{$table}` ADD CONSTRAINT `{$name}` FOREIGN KEY (`{$column}`) REFERENCES `{$referencedTable}` (`id`) ON DELETE " . strtoupper($onDelete)
            );
        }
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() !== 'mysql') {
            return;
        }

        foreach (array_reverse($this->foreignKeys) as [$table, $name]) {
            $exists = DB::table('information_schema.REFERENTIAL_CONSTRAINTS')
                ->where('CONSTRAINT_SCHEMA', DB::getDatabaseName())
                ->where('TABLE_NAME', $table)
                ->where('CONSTRAINT_NAME', $name)
                ->exists();

            if ($exists) {
                DB::statement("ALTER TABLE `{$table}` DROP FOREIGN KEY `{$name}`");
            }
        }
    }
};