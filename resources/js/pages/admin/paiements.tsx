import React from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { motion, AnimatePresence } from 'framer-motion';

const breadcrumbs = [
    { title: 'Dashboard', href: '/admin' },
    { title: 'Paiements', href: '/admin/paiements' },
];

interface PaiementsProps {
    paiements: {
        data: any[];
        total: number;
    };
}

type SortKey = 'montant' | 'date_paiement';
type SortOrder = 'asc' | 'desc';

export default function PaiementsPage({ paiements }: PaiementsProps) {
    const [items, setItems] = React.useState(paiements?.data ?? []);
    const [processingId, setProcessingId] = React.useState<number | null>(null);
    const [viewMode, setViewMode] = React.useState<'table' | 'cards'>('table');
    const [statusFilter, setStatusFilter] = React.useState<'all' | 'en_attente' | 'valide' | 'rejete'>('all');
    const [search, setSearch] = React.useState<string>('');
    const [sortKey, setSortKey] = React.useState<SortKey>('date_paiement');
    const [sortOrder, setSortOrder] = React.useState<SortOrder>('desc');

    React.useEffect(() => setItems(paiements?.data ?? []), [paiements]);

    function updateStatus(id: number, statut: 'valide' | 'rejete') {
        if (processingId) return;
        const label = statut === 'valide' ? 'valider' : 'rejeter';
        if (!confirm(`Voulez-vous ${label} ce paiement ?`)) return;

        setProcessingId(id);
        router.post(
            `/admin/paiements/${id}/status`,
            { statut, _method: 'put' },
            {
                preserveScroll: true,
                onSuccess: () => alert(`Paiement ${statut === 'valide' ? 'validé' : 'rejeté'} avec succès.`),
                onError: (errors) => alert(errors?.statut || 'Impossible de mettre à jour le paiement.'),
                onFinish: () => setProcessingId(null),
            }
        );
    }

    const statusBadge = (statut: string) => {
        const base = 'px-2 py-0.5 rounded-full text-xs font-semibold';
        const styles: any = {
            valide: 'bg-green-100 text-green-800',
            rejete: 'bg-red-100 text-red-800',
            en_attente: 'bg-yellow-100 text-yellow-800',
        };
        return <span className={`${base} ${styles[statut] || 'bg-gray-100 text-gray-700'}`}>{statut}</span>;
    };

    // Résumé dynamique
    const totalValide = items.filter(p => p.statut === 'valide').length;
    const totalRejete = items.filter(p => p.statut === 'rejete').length;
    const totalAttente = items.filter(p => p.statut === 'en_attente').length;
    const totalPaiements = items.length;

    const filteredItems = items
        .filter((p) => (statusFilter === 'all' || p.statut === statusFilter) &&
            (p.contribuable?.nom_ou_raison_sociale?.toLowerCase().includes(search.toLowerCase()) ||
            p.contribuable?.nif?.includes(search))
        )
        .sort((a, b) => {
            if (sortKey === 'montant') return sortOrder === 'asc' ? a.montant - b.montant : b.montant - a.montant;
            const dateA = new Date(a.date_paiement || a.created_at).getTime();
            const dateB = new Date(b.date_paiement || b.created_at).getTime();
            return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
        });

    const toggleSort = (key: SortKey) => {
        if (sortKey === key) setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        else {
            setSortKey(key);
            setSortOrder('asc');
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion des paiements" />

            <div className="flex flex-col gap-4 p-4">
                {/* Résumé animé */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-blue-100 dark:bg-blue-900/50 rounded-xl shadow p-4 text-center">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-200">Total paiements</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalPaiements}</p>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-green-100 dark:bg-green-900/50 rounded-xl shadow p-4 text-center">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-200">Validés</p>
                        <p className="text-2xl font-bold text-green-800 dark:text-green-200">{totalValide}</p>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-red-100 dark:bg-red-900/50 rounded-xl shadow p-4 text-center">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-200">Rejetés</p>
                        <p className="text-2xl font-bold text-red-800 dark:text-red-200">{totalRejete}</p>
                    </motion.div>
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-yellow-100 dark:bg-yellow-900/50 rounded-xl shadow p-4 text-center">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-200">En attente</p>
                        <p className="text-2xl font-bold text-yellow-800 dark:text-yellow-200">{totalAttente}</p>
                    </motion.div>
                </div>

                {/* Barre recherche, filtre et vue */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                        <input
                            type="text"
                            placeholder="Rechercher par nom ou NIF"
                            className="px-3 py-1 rounded-md border border-gray-300 dark:border-neutral-700 w-full sm:w-64"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        <select
                            className="px-3 py-1 rounded-md border border-gray-300 dark:border-neutral-700"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value as any)}
                        >
                            <option value="all">Tous les statuts</option>
                            <option value="en_attente">En attente</option>
                            <option value="valide">Validé</option>
                            <option value="rejete">Rejeté</option>
                        </select>

                        <button
                            onClick={() => setViewMode('table')}
                            className={`px-3 py-1 rounded-md text-sm font-medium transition ${viewMode === 'table' ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-neutral-800 text-gray-700 dark:text-neutral-200 hover:bg-gray-200 dark:hover:bg-neutral-700'}`}
                        >
                            Vue Table
                        </button>
                        <button
                            onClick={() => setViewMode('cards')}
                            className={`px-3 py-1 rounded-md text-sm font-medium transition ${viewMode === 'cards' ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-neutral-800 text-gray-700 dark:text-neutral-200 hover:bg-gray-200 dark:hover:bg-neutral-700'}`}
                        >
                            Vue Cartes
                        </button>
                    </div>
                </div>

                {/* Vue Table */}
                {viewMode === 'table' && (
                    <div className="overflow-x-auto rounded-lg shadow bg-white dark:bg-neutral-900 mt-2">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-neutral-800/50">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Réf. paiement</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Déclaration</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Contribuable</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Montant</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Réf. virement</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-neutral-700">
                                {filteredItems.length > 0 ? (
                                    filteredItems.map((paiement) => (
                                        <tr key={paiement.id} className="hover:bg-gray-50 dark:hover:bg-neutral-800 transition">
                                            <td className="px-4 py-2 text-sm font-medium">{paiement.ref_paiement}</td>
                                            <td className="px-4 py-2 text-sm">
                                                {paiement.declaration?.ref_declaration || `DECL-${paiement.declaration_id}`}
                                                <div className="text-xs text-gray-500 dark:text-neutral-400">{paiement.declaration?.periode_imposition || 'Période inconnue'}</div>
                                            </td>
                                            <td className="px-4 py-2 text-sm">
                                                {paiement.contribuable?.nom_ou_raison_sociale || 'N/A'}
                                                <div className="text-xs text-gray-500 dark:text-neutral-400">NIF: {paiement.contribuable?.nif || '—'}</div>
                                            </td>
                                            <td className="px-4 py-2 text-sm">{Number(paiement.montant).toLocaleString()} MGA</td>
                                            <td className="px-4 py-2 text-sm">{new Date(paiement.date_paiement || paiement.created_at).toLocaleDateString('fr-FR')}</td>
                                            <td className="px-4 py-2 text-sm">{paiement.reference_virement || '—'}</td>
                                            <td className="px-4 py-2">{statusBadge(paiement.statut)}</td>
                                            <td className="px-4 py-2 text-sm flex flex-col sm:flex-row gap-2">
                                                {paiement.statut === 'en_attente' && (
                                                    <>
                                                        <button
                                                            onClick={() => updateStatus(paiement.id, 'valide')}
                                                            disabled={processingId === paiement.id}
                                                            className="px-3 py-1 rounded border border-green-200 text-green-700 hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                        >
                                                            Valider
                                                        </button>
                                                        <button
                                                            onClick={() => updateStatus(paiement.id, 'rejete')}
                                                            disabled={processingId === paiement.id}
                                                            className="px-3 py-1 rounded border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                        >
                                                            Rejeter
                                                        </button>
                                                    </>
                                                )}
                                                <a href={`/admin/paiements/${paiement.id}/telecharger-recu`} target="_blank" rel="noreferrer" className="text-blue-600 hover:text-blue-900 inline-flex items-center">
                                                    Télécharger
                                                </a>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={8} className="px-4 py-6 text-center text-gray-500 dark:text-neutral-400">
                                            Aucun paiement trouvé.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Vue Cartes */}
                {viewMode === 'cards' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                        <AnimatePresence>
                            {filteredItems.map((paiement) => (
                                <motion.div
                                    key={paiement.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    layout
                                    className="bg-white dark:bg-neutral-900 p-4 rounded-xl shadow hover:shadow-lg transition"
                                >
                                    <div className="flex justify-between mb-2">
                                        <span className="font-semibold">{paiement.ref_paiement}</span>
                                        {statusBadge(paiement.statut)}
                                    </div>
                                    <div className="text-sm mb-1">{paiement.contribuable?.nom_ou_raison_sociale || 'N/A'}</div>
                                    <div className="text-xs text-gray-500 dark:text-neutral-400">NIF: {paiement.contribuable?.nif || '—'}</div>
                                    <div className="text-sm mt-2">Montant: {Number(paiement.montant).toLocaleString()} MGA</div>
                                    <div className="text-sm">Date: {new Date(paiement.date_paiement || paiement.created_at).toLocaleDateString('fr-FR')}</div>
                                    <div className="flex gap-2 mt-2 flex-wrap">
                                        {paiement.statut === 'en_attente' && (
                                            <>
                                                <button
                                                    onClick={() => updateStatus(paiement.id, 'valide')}
                                                    disabled={processingId === paiement.id}
                                                    className="px-3 py-1 rounded border border-green-200 text-green-700 hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    Valider
                                                </button>
                                                <button
                                                    onClick={() => updateStatus(paiement.id, 'rejete')}
                                                    disabled={processingId === paiement.id}
                                                    className="px-3 py-1 rounded border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    Rejeter
                                                </button>
                                            </>
                                        )}
                                        <a
                                            href={`/admin/paiements/${paiement.id}/telecharger-recu`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-blue-600 hover:text-blue-900"
                                        >
                                            Télécharger
                                        </a>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
