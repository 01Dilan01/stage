import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

export default function Dashboard() {
    const page = usePage<{
        stats: {
            immatriculations_en_attente: number;
            immatriculations_approuvees: number;
            declarations_en_attente: number;
            total_paiements_valides: number;
            declarations_validees_mois: number;
            paiements_en_attente: number;
        };
        recent_immatriculations: {
            id: number;
            nom_ou_raison_sociale: string;
            email: string;
            statut: string;
            nif_attribue?: string | null;
            created_at: string;
        }[];
    }>();
    const { stats, recent_immatriculations } = page.props;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="grid auto-rows-min gap-4 md:grid-cols-4">
                    <div className="relative overflow-hidden rounded-xl border border-sidebar-border/70 bg-white p-4 dark:border-sidebar-border dark:bg-neutral-900">
                        <p className="text-xs font-medium text-neutral-500">Demandes d'immatriculation en attente</p>
                        <p className="mt-2 text-3xl font-semibold text-neutral-900 dark:text-neutral-50">{stats.immatriculations_en_attente}</p>
                    </div>
                    <div className="relative overflow-hidden rounded-xl border border-sidebar-border/70 bg-white p-4 dark:border-sidebar-border dark:bg-neutral-900">
                        <p className="text-xs font-medium text-neutral-500">Immatriculations approuvées</p>
                        <p className="mt-2 text-3xl font-semibold text-neutral-900 dark:text-neutral-50">{stats.immatriculations_approuvees}</p>
                    </div>
                    <div className="relative overflow-hidden rounded-xl border border-sidebar-border/70 bg-white p-4 dark:border-sidebar-border dark:bg-neutral-900">
                        <p className="text-xs font-medium text-neutral-500">Déclarations en attente</p>
                        <p className="mt-2 text-3xl font-semibold text-neutral-900 dark:text-neutral-50">{stats.declarations_en_attente}</p>
                    </div>
                    <div className="relative overflow-hidden rounded-xl border border-sidebar-border/70 bg-white p-4 dark:border-sidebar-border dark:bg-neutral-900">
                        <p className="text-xs font-medium text-neutral-500">Déclarations validées ce mois</p>
                        <p className="mt-2 text-3xl font-semibold text-neutral-900 dark:text-neutral-50">{stats.declarations_validees_mois}</p>
                    </div>
                </div>
                <div className="relative min-h-[100vh] flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 bg-white p-4 md:min-h-min dark:border-sidebar-border dark:bg-neutral-900">
                    <div className="flex h-full flex-col gap-4">
                        <div>
                            <p className="text-xs font-medium text-neutral-500">Total des paiements validés</p>
                            <p className="mt-2 text-3xl font-semibold text-neutral-900 dark:text-neutral-50">
                                {stats.total_paiements_valides.toLocaleString('fr-FR', { minimumFractionDigits: 0 })} MGA
                            </p>
                            <p className="mt-1 text-xs text-neutral-500">Paiements en attente : <span className="font-semibold">{stats.paiements_en_attente}</span></p>
                        </div>

                        <div className="relative flex-1 overflow-auto rounded-lg border border-sidebar-border/60 bg-white/70 px-3 py-2 text-xs dark:bg-neutral-950/40">
                            <div className="mb-2 flex items-center justify-between">
                                <p className="font-medium text-neutral-700 dark:text-neutral-100">
                                    Dernières demandes d'immatriculation
                                </p>
                                <span className="text-[10px] text-neutral-500">
                                    {recent_immatriculations.length} élément(s)
                                </span>
                            </div>
                            {recent_immatriculations.length === 0 ? (
                                <p className="py-4 text-center text-neutral-500">
                                    Aucune demande récente.
                                </p>
                            ) : (
                                <table className="min-w-full border-separate border-spacing-y-1">
                                    <thead>
                                        <tr className="text-[11px] text-neutral-500">
                                            <th className="px-2 py-1 text-left font-medium">ID</th>
                                            <th className="px-2 py-1 text-left font-medium">Nom / Raison sociale</th>
                                            <th className="px-2 py-1 text-left font-medium">Email</th>
                                            <th className="px-2 py-1 text-left font-medium">Statut</th>
                                            <th className="px-2 py-1 text-left font-medium">NIF</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recent_immatriculations.map((d) => (
                                            <tr
                                                key={d.id}
                                                className="rounded-md bg-neutral-50 text-[11px] text-neutral-700 shadow-sm dark:bg-neutral-900/60 dark:text-neutral-100"
                                            >
                                                <td className="px-2 py-1 align-top">{d.id}</td>
                                                <td className="px-2 py-1 align-top">{d.nom_ou_raison_sociale}</td>
                                                <td className="px-2 py-1 align-top">{d.email}</td>
                                                <td className="px-2 py-1 align-top">
                                                    <span className="inline-flex rounded-full bg-neutral-200 px-2 py-0.5 text-[10px] font-medium capitalize dark:bg-neutral-800">
                                                        {d.statut}
                                                    </span>
                                                </td>
                                                <td className="px-2 py-1 align-top">{d.nif_attribue ?? '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                            <PlaceholderPattern className="pointer-events-none absolute inset-0 size-full opacity-10 stroke-neutral-900/10 dark:stroke-neutral-100/10" />
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
