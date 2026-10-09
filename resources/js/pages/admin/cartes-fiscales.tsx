import React, { useState, useEffect, Fragment } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, usePage } from '@inertiajs/react';
import type { BreadcrumbItem } from '@/types';
import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import { motion } from 'framer-motion';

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

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  contribuable: Contribuable;
}

interface PageProps {
  contribuables: Contribuable[];
  [key: string]: any;
}

const HistoryModal = ({ isOpen, onClose, contribuable }: HistoryModalProps) => {
  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white p-5 text-left align-middle shadow-xl transition-all dark:bg-neutral-900">
                <div className="flex items-center justify-between gap-3">
                  <Dialog.Title as="h3" className="text-lg font-semibold text-neutral-900 dark:text-white">
                    Historique des cartes - {contribuable.nom_ou_raison_sociale}
                  </Dialog.Title>
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800"
                    aria-label="Fermer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="mt-4 max-h-[60vh] overflow-auto rounded-xl border border-neutral-200 dark:border-neutral-800">
                  {(contribuable.cartesFiscales ?? []).length === 0 ? (
                    <p className="p-4 text-sm text-neutral-500">Aucune carte fiscale enregistrée pour ce contribuable.</p>
                  ) : (
                    <table className="min-w-full text-left text-sm">
                      <thead className="bg-neutral-50 dark:bg-neutral-800/80">
                        <tr>
                          <th className="px-3 py-2 font-medium text-neutral-700 dark:text-neutral-200">Numéro</th>
                          <th className="px-3 py-2 font-medium text-neutral-700 dark:text-neutral-200">Statut</th>
                          <th className="px-3 py-2 font-medium text-neutral-700 dark:text-neutral-200">Délivrance</th>
                          <th className="px-3 py-2 font-medium text-neutral-700 dark:text-neutral-200">Expiration</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(contribuable.cartesFiscales ?? []).map((carte) => (
                          <tr key={carte.id} className="border-t border-neutral-200 dark:border-neutral-800">
                            <td className="px-3 py-2 font-mono text-xs">{carte.num_carte}</td>
                            <td className="px-3 py-2">{carte.statut}</td>
                            <td className="px-3 py-2">{carte.date_delivrance}</td>
                            <td className="px-3 py-2">{carte.date_expiration ?? '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Dashboard', href: '/dashboard' },
  { title: 'Cartes fiscales', href: '/admin/cartes-fiscales' },
];

export default function AdminCartesFiscales() {
  const page = usePage<PageProps>();
  const { contribuables } = page.props;

  const [selectedContribuable, setSelectedContribuable] = useState<Contribuable | null>(null);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  const openHistoryModal = (contribuable: Contribuable) => {
    setSelectedContribuable(contribuable);
    setIsHistoryModalOpen(true);
  };

  const generateCarte = (contribuableId: number) => {
    window.open(`/admin/cartes-fiscales/${contribuableId}/pdf`, '_blank');
  };

  const statusBadge = (statut?: string) => {
    if (!statut) return null;
    return (
      <motion.span
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300 }}
        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
          statut === 'active'
            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
            : 'bg-neutral-200 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-100'
        }`}
      >
        {statut === 'active' ? 'Active' : 'Expirée'}
      </motion.span>
    );
  };

  const filteredContribuables = contribuables
    .map((c) => {
      const last = (c.cartesFiscales || [])[0];
      const q = search.trim().toLowerCase();
      const matchNom = c.nom_ou_raison_sociale.toLowerCase().includes(q);
      const matchNif = c.nif.toLowerCase().includes(q);
      const matchCarte = last?.num_carte.toLowerCase().includes(q);
      const score = (matchNom ? 1 : 0) + (matchNif ? 1 : 0) + (matchCarte ? 1 : 0);
      return { contribuable: c, score };
    })
    .filter((c) => c.score > 0 || !search);

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Cartes fiscales" />
      <div className="flex flex-col gap-4 p-4">

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">Cartes fiscales</h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Générez et consultez les cartes fiscales des contribuables. Une seule carte peut être active par contribuable.
            </p>
          </div>

          {/* Contrôles */}
          <div className="w-full sm:w-auto flex items-center gap-2 mt-2 sm:mt-0">
            <input
              type="text"
              placeholder="Rechercher par nom, NIF ou numéro de carte..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-64 px-3 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-neutral-800 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            {search && (
              <button onClick={() => setSearch('')} className="text-sm text-neutral-600 dark:text-neutral-300 px-2 py-1 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 transition">
                ✕
              </button>
            )}

            <div className="ml-2 flex gap-2">
              <button
                onClick={() => setViewMode('table')}
                className={`px-3 py-1 text-sm rounded-md transition ${viewMode === 'table' ? 'bg-blue-600 text-white' : 'bg-white/60 dark:bg-neutral-900/60 text-neutral-700 dark:text-neutral-200 border border-neutral-300 dark:border-neutral-700'}`}
              >
                Vue Tableau
              </button>
              <button
                onClick={() => setViewMode('cards')}
                className={`px-3 py-1 text-sm rounded-md transition ${viewMode === 'cards' ? 'bg-blue-600 text-white' : 'bg-white/60 dark:bg-neutral-900/60 text-neutral-700 dark:text-neutral-200 border border-neutral-300 dark:border-neutral-700'}`}
              >
                Vue Cartes
              </button>
            </div>
          </div>
        </div>

        {/* Vue contenu */}
        <div className="relative flex-1 overflow-hidden rounded-xl border border-neutral-300/40 dark:border-neutral-800/60 bg-white/60 dark:bg-neutral-900/60 shadow-lg backdrop-blur-md p-3">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="bg-neutral-100 dark:bg-neutral-800 rounded-xl h-40 animate-pulse"
                />
              ))}
            </div>
          ) : (
            <>
              {viewMode === 'table' ? (
                // TABLE MODE
                <div className="overflow-auto max-h-[70vh]">
                  <table className="min-w-full text-sm">
                    <thead className="bg-neutral-50 dark:bg-neutral-900/60 sticky top-0">
                      <tr className="text-xs text-neutral-600 dark:text-neutral-300">
                        <th className="px-3 py-2 text-left">Contribuable</th>
                        <th className="px-3 py-2 text-left">NIF</th>
                        <th className="px-3 py-2 text-left">Dernière carte</th>
                        <th className="px-3 py-2 text-left"></th>
                        <th className="px-3 py-2 text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredContribuables.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-3 py-4 text-center text-neutral-500 text-sm">
                            Aucun contribuable.
                          </td>
                        </tr>
                      )}
                      {filteredContribuables.map(({ contribuable }, idx) => {
                        const last = (contribuable.cartesFiscales || [])[0];
                        return (
                          <tr key={contribuable.id} className="border-t border-neutral-200/60 dark:border-neutral-800/60 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition">
                            <td className="px-3 py-2">{contribuable.nom_ou_raison_sociale}</td>
                            <td className="px-3 py-2">{contribuable.nif}</td>
                            <td className="px-3 py-2">
                              {last ? (
                                <>
                                  <div className="font-mono text-xs">{last.num_carte}</div>
                                  <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                                    Délivrée le {last.date_delivrance}
                                  </div>
                                </>
                              ) : (
                                <span className="text-[11px] text-neutral-400">Aucune carte générée</span>
                              )}
                            </td>
                            <td className="px-3 py-2">{statusBadge(last?.statut)}</td>
                            <td className="px-3 py-2 space-x-2">
                              <button
                                onClick={() => generateCarte(contribuable.id)}
                                className="inline-flex items-center rounded-md bg-emerald-600 px-3 py-1 text-xs font-medium text-white shadow-sm hover:bg-emerald-700 transition"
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
              ) : (
                // CARDS MODE (sans scroll)
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredContribuables.length === 0 ? (
                    <div className="col-span-full text-center py-10 text-neutral-500 dark:text-neutral-400">
                      Aucun contribuable.
                    </div>
                  ) : (
                    filteredContribuables.map(({ contribuable, score }, idx) => {
                      const last = (contribuable.cartesFiscales || [])[0];
                      const isHighlighted = score > 0;
                      return (
                        <motion.div
                          key={contribuable.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05, type: 'spring', stiffness: 200 }}
                          whileHover={{ scale: 1.03 }}
                          className={`rounded-xl p-4 flex flex-col justify-between shadow-md transition-transform duration-200 ${
                            isHighlighted
                              ? 'bg-blue-50 dark:bg-blue-900/40 shadow-lg'
                              : 'bg-white dark:bg-neutral-900'
                          }`}
                        >
                          <div className="mb-3">
                            <h2 className="text-lg font-semibold text-neutral-800 dark:text-neutral-100 truncate">{contribuable.nom_ou_raison_sociale}</h2>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">{contribuable.nif}</p>
                          </div>

                          <div className="mb-3">
                            {last ? (
                              <>
                                <div className="font-mono text-sm">{last.num_carte}</div>
                                <div className="text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">
                                  Délivrée le {last.date_delivrance}
                                </div>
                                {statusBadge(last.statut)}
                              </>
                            ) : (
                              <span className="text-[11px] text-neutral-400">Aucune carte générée</span>
                            )}
                          </div>

                          <div className="mt-auto flex flex-wrap gap-2">
                            {contribuable.cartesFiscales && contribuable.cartesFiscales.length > 0 && (
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                onClick={() => openHistoryModal(contribuable)}
                                className="px-3 py-1 rounded-md bg-gray-100 text-gray-700 text-xs font-medium hover:bg-gray-200 transition"
                              >
                                Historique
                              </motion.button>
                            )}
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              onClick={() => generateCarte(contribuable.id)}
                              className="px-3 py-1 rounded-md bg-emerald-600 text-white text-xs font-medium shadow-sm hover:bg-emerald-700 transition"
                            >
                              Générer la carte
                            </motion.button>
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {selectedContribuable && (
          <HistoryModal
            isOpen={isHistoryModalOpen}
            onClose={() => setIsHistoryModalOpen(false)}
            contribuable={selectedContribuable}
          />
        )}
      </div>
    </AppLayout>
  );
}

// HistoryModal reste inchangée
