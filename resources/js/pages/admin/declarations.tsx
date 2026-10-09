import React, { useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';

interface Contribuable {
  id: number;
  nif: string;
  nom_ou_raison_sociale: string;
}

interface Declaration {
  id: number;
  ref_declaration: string;
  periode_imposition: string;
  montant_total: number;
  statut: string;
  date_declaration: string;
  contribuable?: Contribuable | null;
}

interface PageProps extends Record<string, any> {
  declarations: Declaration[];
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Dashboard', href: '/dashboard' },
  { title: 'Déclarations', href: '/admin/declarations' },
];

export default function AdminDeclarations() {
  const page = usePage<PageProps>();
  const { declarations } = page.props;

  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [showOnlyPending, setShowOnlyPending] = useState(false);
  const [search, setSearch] = useState('');
  const [processingId, setProcessingId] = useState<number | null>(null);

  const filtered = (declarations ?? []).filter((d) => {
    if (showOnlyPending && d.statut !== 'en_attente') return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const byRef = d.ref_declaration?.toLowerCase().includes(q);
    const byPeriod = d.periode_imposition?.toLowerCase().includes(q);
    const byContrib =
      d.contribuable?.nom_ou_raison_sociale?.toLowerCase().includes(q) ||
      d.contribuable?.nif?.toLowerCase().includes(q);
    return !!(byRef || byPeriod || byContrib);
  });

  const formatCurrency = (v: number) => v.toLocaleString('fr-FR');

  function updateStatus(id: number, action: 'valider' | 'rejeter') {
    const label = action === 'valider' ? 'valider' : 'rejeter';
    if (processingId !== null || !window.confirm(`Voulez-vous ${label} cette déclaration ?`)) return;

    setProcessingId(id);
    router.post(`/admin/declarations/${id}/${action === 'valider' ? 'valider' : 'rejeter'}`, {}, {
      preserveScroll: true,
      onError: () => window.alert(`Impossible de ${label} la déclaration. Veuillez réessayer.`),
      onFinish: () => setProcessingId(null),
    });
  }

  function declarationActions(d: Declaration) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {d.statut === 'en_attente' && (
          <>
            <button
              type="button"
              onClick={() => updateStatus(d.id, 'valider')}
              disabled={processingId !== null}
              className="px-3 py-1 rounded-md border border-emerald-200 text-xs font-medium text-emerald-700 bg-white hover:bg-emerald-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {processingId === d.id ? 'Traitement…' : 'Valider'}
            </button>
            <button
              type="button"
              onClick={() => updateStatus(d.id, 'rejeter')}
              disabled={processingId !== null}
              className="px-3 py-1 rounded-md border border-red-200 text-xs font-medium text-red-700 bg-white hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Rejeter
            </button>
          </>
        )}
        <button
          type="button"
          onClick={() => window.open(`/admin/declarations/${d.id}/pdf`, '_blank', 'noopener,noreferrer')}
          disabled={d.statut !== 'validee'}
          title={d.statut === 'validee' ? 'Télécharger le PDF' : 'Le PDF est disponible après validation'}
          className="px-3 py-1 rounded-md border border-neutral-200 text-xs bg-white hover:bg-neutral-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          PDF
        </button>
      </div>
    );
  }

  const statusBadge = (statut: string) => {
    const base = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold';
    switch (statut) {
      case 'brouillon': return <span className={`${base} bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-100`}>Brouillon</span>;
      case 'en_attente': return <span className={`${base} bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200`}>En attente</span>;
      case 'validee': return <span className={`${base} bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200`}>Validée</span>;
      case 'rejetee': return <span className={`${base} bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200`}>Rejetée</span>;
      default: return <span className={`${base} bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200`}>{statut}</span>;
    }
  };

  const listVariants = {
    hidden: { opacity: 0, y: 8 },
    visible: (i = 1) => ({ opacity: 1, y: 0, transition: { delay: i * 0.03, ease: 'easeOut' as const } }),
  } as const;

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Déclarations" />
      <div className="flex h-full flex-1 flex-col gap-4 overflow-hidden rounded-lg p-4">

        {/* Header */}
        <div className="sticky top-4 z-20 bg-white/60 dark:bg-neutral-900/60 backdrop-blur-sm rounded-lg p-3 border border-neutral-200/60 dark:border-neutral-800/60 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-neutral-900 dark:text-white leading-tight">Déclarations TVA</h1>
              <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">Dernières déclarations enregistrées par les contribuables.</p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
              <div className="flex items-center gap-2 flex-1 sm:flex-none bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-md px-3 py-2 shadow-sm">
                <input
                  type="search"
                  placeholder="Recherche (réf, période, contribuable, NIF)..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-transparent text-sm placeholder:text-neutral-400 focus:outline-none"
                />
                {search && <button onClick={() => setSearch('')} className="p-1 rounded-md hover:bg-neutral-100 dark:hover:bg-neutral-800 transition">✕</button>}
              </div>
              <label className="inline-flex items-center gap-2 ml-0 sm:ml-2 px-2 py-1 rounded-md text-sm bg-transparent">
                <input
                  type="checkbox"
                  checked={showOnlyPending}
                  onChange={(e) => setShowOnlyPending(e.target.checked)}
                  className="h-4 w-4 rounded border-neutral-300 text-amber-600 focus:ring-0"
                />
                <span className="text-xs text-neutral-700 dark:text-neutral-300">Uniquement en attente</span>
              </label>
              <div className="ml-0 sm:ml-2 flex items-center gap-2">
                <button onClick={() => setViewMode('table')} className={`px-3 py-1 rounded-md text-sm font-medium transition ${viewMode === 'table' ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white' : 'bg-white/60 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200'}`}>Vue Tableau</button>
                <button onClick={() => setViewMode('cards')} className={`px-3 py-1 rounded-md text-sm font-medium transition ${viewMode === 'cards' ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white' : 'bg-white/60 dark:bg-neutral-900/60 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200'}`}>Vue Cartes</button>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="relative flex-1 overflow-hidden rounded-lg border border-neutral-200/40 dark:border-neutral-800/60 bg-white/50 dark:bg-neutral-900/50 shadow-inner p-3">
          {viewMode === 'table' ? (
            <div className="w-full overflow-auto max-h-[68vh]">
              <table className="min-w-full text-sm border-separate [border-spacing:0]">
                <thead className="sticky top-0 bg-gradient-to-r from-white/80 to-white/60 dark:from-neutral-900/80 dark:to-neutral-900/60 backdrop-blur-sm">
                  <tr className="text-[12px] text-neutral-600 dark:text-neutral-300">
                    <th className="px-3 py-3 text-left">Ref</th>
                    <th className="px-3 py-3 text-left">Période</th>
                    <th className="px-3 py-3 text-left">Contribuable</th>
                    <th className="px-3 py-3 text-right">Montant</th>
                    <th className="px-3 py-3 text-left">Statut</th>
                    <th className="px-3 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={6} className="px-3 py-12 text-center text-neutral-500 text-sm">Aucune déclaration.</td></tr>
                  ) : (
                    filtered.map((d, idx) => (
                      <motion.tr key={d.id} initial="hidden" animate="visible" custom={idx} variants={listVariants} className="border-b border-neutral-200/50 dark:border-neutral-800/50 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition">
                        <td className="px-3 py-3 font-semibold text-neutral-800 dark:text-neutral-100">{d.ref_declaration}</td>
                        <td className="px-3 py-3 text-neutral-700 dark:text-neutral-300">{d.periode_imposition}</td>
                        <td className="px-3 py-3 text-neutral-700 dark:text-neutral-300">{d.contribuable ? `${d.contribuable.nom_ou_raison_sociale} • ${d.contribuable.nif}` : '-'}</td>
                        <td className="px-3 py-3 text-right font-semibold text-neutral-800 dark:text-neutral-100">{formatCurrency(d.montant_total)} Ar</td>
                        <td className="px-3 py-3">{statusBadge(d.statut)}</td>
                        <td className="px-3 py-3">{declarationActions(d)}</td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 overflow-auto max-h-[68vh] pr-2">
              {filtered.length === 0 ? (
                <div className="col-span-full text-center py-8 text-neutral-500">Aucune déclaration.</div>
              ) : (
                filtered.map((d, idx) => (
                  <motion.div key={d.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.04 }} className="bg-white dark:bg-neutral-900/60 rounded-xl p-4 shadow-md hover:shadow-lg transition">
                    <div className="flex justify-between items-start gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-bold text-neutral-900 dark:text-neutral-100 truncate">{d.ref_declaration}</div>
                        <div className="text-xs text-neutral-500 dark:text-neutral-400">{d.periode_imposition}</div>
                        <div className="text-xs mt-2 text-neutral-600 dark:text-neutral-300 truncate">{d.contribuable ? `${d.contribuable.nom_ou_raison_sociale} • ${d.contribuable.nif}` : '—'}</div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {statusBadge(d.statut)}
                        <div className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">{new Date(d.date_declaration).toLocaleDateString('fr-FR')}</div>
                      </div>
                    </div>
                    <div className="mt-3">{declarationActions(d)}</div>
                  </motion.div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
