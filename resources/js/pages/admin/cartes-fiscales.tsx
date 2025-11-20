import React from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router, usePage } from '@inertiajs/react';
import type { BreadcrumbItem } from '@/types';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment, useState } from 'react';
import { X } from 'lucide-react';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  contribuable: Contribuable;
}

interface CarteFiscale {
  id: number;
  num_carte: string;
  statut: string;
  date_delivrance: string;
  date_expiration?: string | null;
}

interface Contribuable {
  id: number;
  nif: string;
  nom_ou_raison_sociale: string;
  cartesFiscales?: CarteFiscale[];
}

import { PageProps as InertiaPageProps } from '@inertiajs/core';

interface PageProps extends InertiaPageProps {
  contribuables: Contribuable[];
  [key: string]: any; // Index signature
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Dashboard', href: '/dashboard' },
  { title: 'Cartes fiscales', href: '/admin/cartes-fiscales' },
];

export default function AdminCartesFiscales() {
  const page = usePage<PageProps>();
  const { contribuables } = page.props;
  const [selectedContribuable, setSelectedContribuable] = useState<Contribuable | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);

  function openHistoryModal(contribuable: Contribuable) {
    setSelectedContribuable(contribuable);
    setIsHistoryModalOpen(true);
  }

  function generateCarte(contribuableId: number) {
    // Ouvrir le PDF dans un nouvel onglet
    window.open(`/admin/cartes-fiscales/${contribuableId}/pdf`, '_blank');
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Cartes fiscales" />
      <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
        <div className="flex items-center justify-between mb-2 gap-3">
          <div>
            <h1 className="text-lg font-semibold text-neutral-900">Cartes fiscales</h1>
            <p className="text-xs text-neutral-500">
              Générez et consultez les cartes fiscales des contribuables. Une seule carte peut être active par contribuable.
            </p>
          </div>
        </div>

        <div className="relative flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 bg-white dark:bg-neutral-900 dark:border-sidebar-border">
          <div className="overflow-auto max-h-[70vh]">
            <table className="min-w-full text-sm">
              <thead className="bg-neutral-50 dark:bg-neutral-900/60">
                <tr>
                  <th className="px-3 py-2 text-left">Contribuable</th>
                  <th className="px-3 py-2 text-left">NIF</th>
                  <th className="px-3 py-2 text-left">Dernière carte</th>
                  <th className="px-3 py-2 text-left">Statut</th>
                  <th className="px-3 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {contribuables.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-3 py-4 text-center text-neutral-500 text-sm">
                      Aucun contribuable.
                    </td>
                  </tr>
                )}
                {contribuables.map((c) => {
                  const last = (c.cartesFiscales || [])[0];
                  return (
                    <tr key={c.id} className="border-t border-neutral-200/70 dark:border-neutral-800">
                      <td className="px-3 py-2 align-top">{c.nom_ou_raison_sociale}</td>
                      <td className="px-3 py-2 align-top">{c.nif}</td>
                      <td className="px-3 py-2 align-top">
                        {last ? (
                          <>
                            <div className="font-mono text-xs">{last.num_carte}</div>
                            <div className="text-[11px] text-neutral-500">Délivrée le {last.date_delivrance}</div>
                          </>
                        ) : (
                          <span className="text-[11px] text-neutral-400">Aucune carte générée</span>
                        )}
                      </td>
                      <td className="px-3 py-2 align-top">
                        {last ? (
                          <span
                            className={
                              'inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ' +
                              (last.statut === 'active'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
                                : 'bg-neutral-200 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-100')
                            }
                          >
                            {last.statut === 'active' ? 'Active' : 'Expirée'}
                          </span>
                        ) : (
                          <span className="text-[11px] text-neutral-400">—</span>
                        )}
                      </td>
                      <td className="px-3 py-2 align-top space-x-2">
                        {c.cartesFiscales && c.cartesFiscales.length > 0 && (
                          <button
                            type="button"
                            onClick={() => openHistoryModal(c)}
                            className="inline-flex items-center rounded-md bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-200"
                          >
                            Historique
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => generateCarte(c.id)}
                          className="inline-flex items-center rounded-md bg-emerald-600 px-3 py-1 text-xs font-medium text-white shadow-sm hover:bg-emerald-700"
                        >
                          Générer la carte
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {/* Ajout de la modale d'historique */}
      {selectedContribuable && (
        <HistoryModal
          isOpen={isHistoryModalOpen}
          onClose={() => setIsHistoryModalOpen(false)}
          contribuable={selectedContribuable}
        />
      )}
    </AppLayout>
  );
}


function HistoryModal({ isOpen, onClose, contribuable }: HistoryModalProps) {
  const [loading, setLoading] = useState(false);
  const [cartes, setCartes] = useState<CarteFiscale[]>([]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/admin/contribuables/${contribuable.id}/historique-cartes`);
      const data = await response.json();
      setCartes(data.data || []);
    } catch (error) {
      console.error('Erreur lors du chargement de l\'historique', error);
    } finally {
      setLoading(false);
    }
  };

  // Charger l'historique à l'ouverture de la modale
  React.useEffect(() => {
    if (isOpen) {
      loadHistory();
    }
  }, [isOpen]);

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                <Dialog.Title
                  as="h3"
                  className="text-lg font-medium leading-6 text-gray-900 flex justify-between items-center"
                >
                  <span>Historique des cartes fiscales</span>
                  <button
                    type="button"
                    className="text-gray-400 hover:text-gray-500"
                    onClick={onClose}
                  >
                    <X className="h-5 w-5" />
                  </button>
                </Dialog.Title>

                <div className="mt-4">
                  <p className="text-sm text-gray-500 mb-4">
                    Historique des cartes fiscales pour {contribuable.nom_ou_raison_sociale} (NIF: {contribuable.nif})
                  </p>

                  {loading ? (
                    <div className="text-center py-4">Chargement...</div>
                  ) : cartes.length === 0 ? (
                    <div className="text-center py-4 text-gray-500">Aucune carte fiscale trouvée</div>
                  ) : (
                    <div className="overflow-hidden border border-gray-200 rounded-lg">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Numéro
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Statut
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Date délivrance
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Date expiration
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {cartes.map((carte) => (
                            <tr key={carte.id}>
                              <td className="px-4 py-3 whitespace-nowrap text-sm font-mono">
                                {carte.num_carte}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <span
                                  className={`px-2 py-1 text-xs rounded-full ${
                                    carte.statut === 'active'
                                      ? 'bg-green-100 text-green-800'
                                      : 'bg-gray-100 text-gray-800'
                                  }`}
                                >
                                  {carte.statut === 'active' ? 'Active' : 'Expirée'}
                                </span>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {new Date(carte.date_delivrance).toLocaleDateString()}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                                {carte.date_expiration
                                  ? new Date(carte.date_expiration).toLocaleDateString()
                                  : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    type="button"
                    className="inline-flex justify-center rounded-md border border-transparent bg-blue-100 px-4 py-2 text-sm font-medium text-blue-900 hover:bg-blue-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                    onClick={onClose}
                  >
                    Fermer
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
