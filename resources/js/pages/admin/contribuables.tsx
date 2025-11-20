import React from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router, usePage } from '@inertiajs/react';
import type { BreadcrumbItem } from '@/types';

interface Contribuable {
  id: number;
  nif: string;
  nom_ou_raison_sociale: string;
  email: string;
  telephone?: string | null;
  rib?: string | null;
  banque_nom?: string | null;
}

interface PageProps {
  contribuables: {
    data: Contribuable[];
    current_page: number;
    last_page: number;
  };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Dashboard', href: '/dashboard' },
  { title: 'Contribuables', href: '/admin/contribuables' },
];

export default function AdminContribuables() {
  const page = usePage<PageProps>();
  const { contribuables } = page.props;

  const [editingId, setEditingId] = React.useState<number | null>(null);
  const [form, setForm] = React.useState<{ rib: string; banque_nom: string }>({ rib: '', banque_nom: '' });

  function startEdit(c: Contribuable) {
    setEditingId(c.id);
    setForm({ rib: c.rib || '', banque_nom: c.banque_nom || '' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm({ rib: '', banque_nom: '' });
  }

  function saveEdit() {
    if (!editingId) return;
    router.put(`/admin/contribuables/${editingId}`, form, {
      preserveScroll: true,
      onFinish: () => {
        setEditingId(null);
      },
    });
  }

  function goToPage(page: number) {
    router.get(`/admin/contribuables?page=${page}`, {}, { preserveScroll: true, preserveState: true });
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Contribuables" />
      <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
        <div className="flex items-center justify-between mb-2 gap-3">
          <div>
            <h1 className="text-lg font-semibold text-neutral-900">Contribuables</h1>
            <p className="text-xs text-neutral-500">
              Consultez et mettez à jour les informations de profil des contribuables, notamment le RIB et la banque utilisés pour les paiements.
            </p>
          </div>
        </div>

        <div className="relative flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 bg-white dark:bg-neutral-900 dark:border-sidebar-border">
          <div className="overflow-auto max-h-[70vh]">
            <table className="min-w-full text-sm">
              <thead className="bg-neutral-50 dark:bg-neutral-900/60">
                <tr>
                  <th className="px-3 py-2 text-left">Nom / Raison sociale</th>
                  <th className="px-3 py-2 text-left">NIF</th>
                  <th className="px-3 py-2 text-left">Email</th>
                  <th className="px-3 py-2 text-left">Téléphone</th>
                  <th className="px-3 py-2 text-left">RIB</th>
                  <th className="px-3 py-2 text-left">Banque</th>
                  <th className="px-3 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {contribuables.data.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-3 py-4 text-center text-neutral-500 text-sm">
                      Aucun contribuable.
                    </td>
                  </tr>
                )}
                {contribuables.data.map(c => (
                  <tr key={c.id} className="border-t border-neutral-200/70 dark:border-neutral-800">
                    <td className="px-3 py-2 align-top">{c.nom_ou_raison_sociale}</td>
                    <td className="px-3 py-2 align-top font-mono text-xs">{c.nif}</td>
                    <td className="px-3 py-2 align-top text-xs">{c.email}</td>
                    <td className="px-3 py-2 align-top text-xs">{c.telephone || '—'}</td>
                    <td className="px-3 py-2 align-top">
                      {editingId === c.id ? (
                        <input
                          className="border rounded px-2 py-1 w-full text-xs"
                          value={form.rib}
                          onChange={e => setForm(f => ({ ...f, rib: e.target.value }))}
                          placeholder="RIB du contribuable"
                        />
                      ) : (
                        <span className="font-mono text-xs">{c.rib || <span className="text-neutral-400">—</span>}</span>
                      )}
                    </td>
                    <td className="px-3 py-2 align-top">
                      {editingId === c.id ? (
                        <input
                          className="border rounded px-2 py-1 w-full text-xs"
                          value={form.banque_nom}
                          onChange={e => setForm(f => ({ ...f, banque_nom: e.target.value }))}
                          placeholder="Nom de la banque"
                        />
                      ) : (
                        <span className="text-xs">{c.banque_nom || <span className="text-neutral-400">—</span>}</span>
                      )}
                    </td>
                    <td className="px-3 py-2 align-top space-x-2">
                      {editingId === c.id ? (
                        <>
                          <button
                            type="button"
                            onClick={saveEdit}
                            className="inline-flex items-center rounded-md bg-emerald-600 px-3 py-1 text-xs font-medium text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                          >
                            Enregistrer
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            className="inline-flex items-center rounded-md border border-neutral-300 px-3 py-1 text-xs font-medium text-neutral-700 bg-white hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
                          >
                            Annuler
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startEdit(c)}
                          className="inline-flex items-center rounded-md border border-neutral-300 px-3 py-1 text-xs font-medium text-neutral-700 bg-white hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-300"
                        >
                          Éditer
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {contribuables.last_page > 1 && (
            <div className="flex items-center justify-end gap-2 border-t border-neutral-200/70 bg-neutral-50 px-3 py-2 text-xs">
              <button
                type="button"
                onClick={() => goToPage(Math.max(1, contribuables.current_page - 1))}
                disabled={contribuables.current_page <= 1}
                className="px-2 py-1 rounded border border-neutral-300 disabled:opacity-50 bg-white hover:bg-neutral-50"
              >
                Précédent
              </button>
              <span>
                Page {contribuables.current_page} / {contribuables.last_page}
              </span>
              <button
                type="button"
                onClick={() => goToPage(Math.min(contribuables.last_page, contribuables.current_page + 1))}
                disabled={contribuables.current_page >= contribuables.last_page}
                className="px-2 py-1 rounded border border-neutral-300 disabled:opacity-50 bg-white hover:bg-neutral-50"
              >
                Suivant
              </button>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
