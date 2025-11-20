import React from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';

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

export default function PaiementsPage({ paiements }: PaiementsProps) {
    const [items, setItems] = React.useState(paiements?.data ?? []);
    const [processingId, setProcessingId] = React.useState<number | null>(null);

    React.useEffect(() => {
        setItems(paiements?.data ?? []);
    }, [paiements]);

    function updateStatus(id: number, statut: 'valide' | 'rejete') {
        if (processingId) return;
        const label = statut === 'valide' ? 'valider' : 'rejeter';
        if (!confirm(`Voulez-vous ${label} ce paiement ?`)) {
            return;
        }

        setProcessingId(id);
        router.post(
            `/admin/paiements/${id}/status`,
            { statut, _method: 'put' },
            {
                preserveScroll: true,
                onSuccess: () => {
                    alert(`Paiement ${statut === 'valide' ? 'validé' : 'rejeté'} avec succès.`);
                },
                onError: (errors) => {
                    const message = typeof errors?.statut === 'string'
                        ? errors.statut
                        : 'Impossible de mettre à jour le paiement.';
                    alert(message);
                },
                onFinish: () => {
                    setProcessingId(null);
                },
            }
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion des paiements" />

            <div className="container mx-auto p-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">Gestion des paiements</h1>

                <div className="bg-white rounded-lg shadow">
                    <div className="p-4 border-b">
                        <h2 className="text-xl font-semibold">Liste de tous les paiements</h2>
                        <p className="text-gray-600 text-sm mt-1">Total: {paiements?.total || 0} paiements</p>
                    </div>

                    {items.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Référence
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Déclaration
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Contribuable
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Montant
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Date
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Réf. virement
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Statut
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {items.map((paiement) => (
                                        <tr key={paiement.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {paiement.ref_paiement}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                <div>{paiement.declaration?.ref_declaration || `DECL-${paiement.declaration_id}`}</div>
                                                <div className="text-xs text-gray-500">{paiement.declaration?.periode_imposition || 'Période inconnue'}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                <div>{paiement.contribuable?.nom_ou_raison_sociale || 'N/A'}</div>
                                                <div className="text-xs text-gray-500">NIF : {paiement.contribuable?.nif || '—'}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {Number(paiement.montant).toLocaleString()} MGA
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {new Date(paiement.date_paiement || paiement.created_at).toLocaleDateString('fr-FR')}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                {paiement.reference_virement || '—'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                    paiement.statut === 'valide' 
                                                        ? 'bg-green-100 text-green-800' 
                                                        : paiement.statut === 'rejete'
                                                            ? 'bg-red-100 text-red-800'
                                                            : 'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                    {paiement.statut}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                {paiement.statut === 'en_attente' && (
                                                    <div className="flex flex-col sm:flex-row gap-2 sm:items-center mb-2">
                                                        <button
                                                            onClick={() => updateStatus(paiement.id, 'valide')}
                                                            disabled={processingId === paiement.id}
                                                            className="inline-flex items-center px-3 py-1.5 rounded border border-green-200 text-green-700 hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                        >
                                                            Valider
                                                        </button>
                                                        <button
                                                            onClick={() => updateStatus(paiement.id, 'rejete')}
                                                            disabled={processingId === paiement.id}
                                                            className="inline-flex items-center px-3 py-1.5 rounded border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                        >
                                                            Rejeter
                                                        </button>
                                                    </div>
                                                )}
                                                <a
                                                    href={`/admin/paiements/${paiement.id}/telecharger-recu`}
                                                    className="text-blue-600 hover:text-blue-900 inline-flex items-center"
                                                    target="_blank"
                                                    rel="noreferrer"
                                                >
                                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                    </svg>
                                                    Télécharger
                                                </a>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="p-8 text-center text-gray-500">
                            <p>Aucun paiement trouvé dans la base de données.</p>
                            <p className="text-sm mt-2">Vérifiez qu'il y a des paiements enregistrés dans la table `paiements`.</p>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
