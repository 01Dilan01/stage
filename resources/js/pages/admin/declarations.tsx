import React from 'react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';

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
  nature_impot: string;
  date_declaration: string;
  contribuable?: Contribuable | null;
}

interface PageProps {
  declarations: Declaration[];
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Dashboard', href: '/dashboard' },
  { title: 'Déclarations', href: '/admin/declarations' },
];

export default function AdminDeclarations() {
  const page = usePage<PageProps>();
  const { declarations } = page.props;

  const [showOnlyPending, setShowOnlyPending] = React.useState(false);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [confirmType, setConfirmType] = React.useState<'valider' | 'rejeter' | null>(null);
  const [confirmId, setConfirmId] = React.useState<number | null>(null);

  const filtered = showOnlyPending
    ? declarations.filter(d => d.statut === 'en_attente')
    : declarations;

  function openConfirm(id: number, type: 'valider' | 'rejeter') {
    setConfirmId(id);
    setConfirmType(type);
    setConfirmOpen(true);
  }

  function closeConfirm() {
    setConfirmOpen(false);
    setConfirmId(null);
    setConfirmType(null);
  }

  function confirmAction() {
    if (!confirmId || !confirmType) return;
    router.post(`/admin/declarations/${confirmId}/${confirmType}`);
    closeConfirm();
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Déclarations" />
      <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
        <div className="flex items-center justify-between mb-2 gap-3">
          <div>
            <h1 className="text-lg font-semibold text-neutral-900">Déclarations TVA</h1>
            <p className="text-xs text-neutral-500">Dernières déclarations enregistrées par les contribuables.</p>
          </div>
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-neutral-700">
              <input
                type="checkbox"
                className="h-3 w-3 rounded border-neutral-300 text-neutral-900"
                checked={showOnlyPending}
                onChange={e => setShowOnlyPending(e.target.checked)}
              />
              <span>Afficher uniquement les déclarations en attente</span>
            </label>
          </div>
        </div>
        <div className="relative flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 bg-white dark:bg-neutral-900 dark:border-sidebar-border">
          <div className="overflow-auto max-h-[70vh]">
            <table className="min-w-full text-sm">
              <thead className="bg-neutral-50 dark:bg-neutral-900/60">
                <tr>
                  <th className="px-3 py-2 text-left">Ref</th>
                  <th className="px-3 py-2 text-left">Période</th>
                  <th className="px-3 py-2 text-left">Contribuable</th>
                  <th className="px-3 py-2 text-right">Montant</th>
                  <th className="px-3 py-2 text-left">Statut</th>
                  <th className="px-3 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-3 py-4 text-center text-neutral-500 text-sm">
                      Aucune déclaration.
                    </td>
                  </tr>
                )}
                {filtered.map((d) => (
                  <tr key={d.id} className="border-t border-neutral-200/70 dark:border-neutral-800">
                    <td className="px-3 py-2 align-top">{d.ref_declaration}</td>
                    <td className="px-3 py-2 align-top">{d.periode_imposition}</td>
                    <td className="px-3 py-2 align-top">
                      {d.contribuable
                        ? `${d.contribuable.nif} — ${d.contribuable.nom_ou_raison_sociale}`
                        : '-'}
                    </td>
                    <td className="px-3 py-2 align-top text-right">{d.montant_total.toLocaleString('fr-FR')} Ar</td>
                    <td className="px-3 py-2 align-top">
                      {d.statut === 'brouillon' && (
                        <span className="inline-flex rounded-full bg-neutral-200 px-2 py-0.5 text-[11px] font-medium capitalize text-neutral-800 dark:bg-neutral-800 dark:text-neutral-100">
                          Brouillon
                        </span>
                      )}
                      {d.statut === 'en_attente' && (
                        <span className="inline-flex rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium capitalize text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
                          En attente
                        </span>
                      )}
                      {d.statut === 'validee' && (
                        <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium capitalize text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200">
                          Validée
                        </span>
                      )}
                      {d.statut === 'rejetee' && (
                        <span className="inline-flex rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium capitalize text-red-800 dark:bg-red-900/40 dark:text-red-200">
                          Rejetée
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2 align-top">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            try {
                              window.open(`/admin/declarations/${d.id}/pdf`, '_blank');
                            } catch {}
                          }}
                          className="inline-flex items-center rounded-md border border-neutral-300 px-3 py-1 text-xs font-medium text-neutral-700 shadow-sm transition hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
                        >
                          PDF
                        </button>
                        {d.statut === 'en_attente' && (
                          <>
                            <button
                              type="button"
                              onClick={() => openConfirm(d.id, 'valider')}
                              className="inline-flex items-center rounded-md bg-emerald-600 px-3 py-1 text-xs font-medium text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                            >
                              Valider
                            </button>
                            <button
                              type="button"
                              onClick={() => openConfirm(d.id, 'rejeter')}
                              className="inline-flex items-center rounded-md bg-amber-500 px-3 py-1 text-xs font-medium text-white shadow-sm transition hover:bg-amber-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                            >
                              Rejeter
                            </button>
                          </>
                        )}
                        {d.statut === 'validee' && (
                          <span className="text-[11px] text-emerald-700 dark:text-emerald-400">Validée</span>
                        )}
                        {d.statut === 'rejetee' && (
                          <span className="text-[11px] text-red-700 dark:text-red-400">Rejetée</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {confirmOpen && (
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40">
            <div className="w-full max-w-sm rounded-xl bg-white p-4 shadow-xl ring-1 ring-neutral-200 dark:bg-neutral-900 dark:ring-neutral-700">
              <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-50 mb-2">
                {confirmType === 'valider' ? 'Valider la déclaration' : 'Rejeter la déclaration'}
              </h2>
              <p className="text-xs text-neutral-600 dark:text-neutral-300 mb-4">
                {confirmType === 'valider'
                  ? 'Confirmez-vous la validation de cette déclaration ? Cette action la marquera comme validée par l’administration.'
                  : 'Confirmez-vous le rejet de cette déclaration ? Le contribuable devra soumettre une nouvelle déclaration corrigée.'}
              </p>
              <div className="flex justify-end gap-2 text-xs">
                <button
                  type="button"
                  onClick={closeConfirm}
                  className="inline-flex items-center rounded-md border border-neutral-300 px-3 py-1 font-medium text-neutral-700 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={confirmAction}
                  className={
                    'inline-flex items-center rounded-md px-3 py-1 font-medium text-xs text-white shadow-sm focus-visible:outline-none focus-visible:ring-2 ' +
                    (confirmType === 'valider'
                      ? 'bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-400'
                      : 'bg-amber-600 hover:bg-amber-700 focus-visible:ring-amber-400')
                  }
                >
                  {confirmType === 'valider' ? 'Oui, valider' : 'Oui, rejeter'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
