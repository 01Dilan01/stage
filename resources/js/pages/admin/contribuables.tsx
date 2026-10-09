import React, { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router, usePage } from '@inertiajs/react';
import type { BreadcrumbItem } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';

interface Contribuable {
  id: number;
  nif: string;
  nom_ou_raison_sociale: string;
  email: string;
  telephone?: string | null;
  rib?: string | null;
  banque_nom?: string | null;
}

interface PageProps extends Record<string, any> {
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

  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<{ rib: string; banque_nom: string }>({ rib: '', banque_nom: '' });
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('cards');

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
      onFinish: () => setEditingId(null),
    });
  }

  function goToPage(pageNum: number) {
    router.get(`/admin/contribuables?page=${pageNum}`, {}, { preserveScroll: true, preserveState: true });
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Contribuables" />
      <div className="flex h-full flex-1 flex-col gap-4 p-4">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white tracking-tight">Contribuables</h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">Consultez et mettez à jour les informations des contribuables, notamment le RIB et la banque.</p>
          </div>
          <div className="flex gap-2">
            <button className={`px-3 py-1 rounded-md font-medium ${viewMode === 'table' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-white border border-neutral-300'}`} onClick={() => setViewMode('table')}>Vue Tableau</button>
            <button className={`px-3 py-1 rounded-md font-medium ${viewMode === 'cards' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-neutral-800 text-neutral-700 dark:text-white border border-neutral-300'}`} onClick={() => setViewMode('cards')}>Vue Cartes</button>
          </div>
        </div>

        <AnimatePresence>
          {viewMode === 'cards' ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {contribuables.data.length === 0 ? (
                <motion.div className="p-4 bg-white/70 dark:bg-neutral-900/70 rounded-xl shadow-md text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Aucun contribuable.</motion.div>
              ) : (
                contribuables.data.map((c, i) => (
                  <motion.div key={c.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="bg-white/70 dark:bg-neutral-900/70 rounded-xl p-4 shadow-md hover:shadow-xl transition-all backdrop-blur-md">
                    <h2 className="font-semibold text-neutral-800 dark:text-neutral-100 text-lg truncate">{c.nom_ou_raison_sociale}</h2>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">NIF: {c.nif}</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">Email: {c.email}</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">Téléphone: {c.telephone || '—'}</p>
                    <div className="mt-2">
                      {editingId === c.id ? (
                        <>
                          <input className="border rounded px-2 py-1 w-full text-xs mb-1" value={form.rib} onChange={e => setForm(f => ({ ...f, rib: e.target.value }))} placeholder="RIB" />
                          <input className="border rounded px-2 py-1 w-full text-xs" value={form.banque_nom} onChange={e => setForm(f => ({ ...f, banque_nom: e.target.value }))} placeholder="Banque" />
                          <div className="flex gap-2 mt-2">
                            <button onClick={saveEdit} className="px-3 py-1 text-xs bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition">Enregistrer</button>
                            <button onClick={cancelEdit} className="px-3 py-1 text-xs bg-gray-200 dark:bg-neutral-800 text-neutral-700 dark:text-white rounded-md hover:bg-gray-300 transition">Annuler</button>
                          </div>
                        </>
                      ) : (
                        <>
                          <p className="text-xs text-neutral-700 dark:text-neutral-200">RIB: {c.rib || '—'}</p>
                          <p className="text-xs text-neutral-700 dark:text-neutral-200">Banque: {c.banque_nom || '—'}</p>
                          <button onClick={() => startEdit(c)} className="mt-2 px-3 py-1 text-xs bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">Éditer</button>
                        </>
                      )}
                    </div>
                  </motion.div>
                ))
              )}
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="overflow-auto max-h-[70vh] rounded-xl border border-neutral-300/50 dark:border-neutral-800/60 bg-white/70 dark:bg-neutral-900/70 shadow-xl backdrop-blur-md">
              <table className="min-w-full text-sm border-separate border-spacing-y-2">
                <thead className="bg-neutral-100/70 dark:bg-neutral-800/60">
                  <tr className="text-[12px] text-neutral-600 dark:text-neutral-300">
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
                  {contribuables.data.length === 0 ? (
                    <tr><td colSpan={7} className="px-3 py-4 text-center text-neutral-500 text-sm">Aucun contribuable.</td></tr>
                  ) : (
                    contribuables.data.map((c, i) => (
                      <motion.tr key={c.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="group rounded-lg bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md shadow-sm hover:shadow-lg border border-neutral-200/60 dark:border-neutral-800">
                        <td className="px-3 py-2 font-semibold text-neutral-800 dark:text-neutral-100">{c.nom_ou_raison_sociale}</td>
                        <td className="px-3 py-2 font-mono text-xs text-neutral-700 dark:text-neutral-200">{c.nif}</td>
                        <td className="px-3 py-2 text-xs text-neutral-600 dark:text-neutral-300">{c.email}</td>
                        <td className="px-3 py-2 text-xs text-neutral-600 dark:text-neutral-300">{c.telephone || '—'}</td>
                        <td className="px-3 py-2">{editingId === c.id ? <input className="border rounded px-2 py-1 w-full text-xs" value={form.rib} onChange={e => setForm(f => ({ ...f, rib: e.target.value }))}/> : <span className="font-mono text-xs text-neutral-700 dark:text-neutral-200">{c.rib || '—'}</span>}</td>
                        <td className="px-3 py-2">{editingId === c.id ? <input className="border rounded px-2 py-1 w-full text-xs" value={form.banque_nom} onChange={e => setForm(f => ({ ...f, banque_nom: e.target.value }))}/> : <span className="text-xs text-neutral-700 dark:text-neutral-200">{c.banque_nom || '—'}</span>}</td>
                        <td className="px-3 py-2 space-x-2">
                          {editingId === c.id ? (
                            <><button onClick={saveEdit} className="px-3 py-1 text-xs bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition">Enregistrer</button>
                            <button onClick={cancelEdit} className="px-3 py-1 text-xs bg-gray-200 dark:bg-neutral-800 text-neutral-700 dark:text-white rounded-md hover:bg-gray-300 transition">Annuler</button></>) :
                            (<button onClick={() => startEdit(c)} className="px-3 py-1 text-xs bg-blue-600 text-white rounded-md hover:bg-blue-700 transition">Éditer</button>)}
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </motion.div>
          )}
        </AnimatePresence>

        {contribuables.last_page > 1 && (
          <div className="flex items-center justify-end gap-2 border-t border-neutral-200/70 bg-neutral-50 px-3 py-2 text-xs">
            <button type="button" onClick={() => goToPage(Math.max(1, contribuables.current_page - 1))} disabled={contribuables.current_page <= 1} className="px-2 py-1 rounded border border-neutral-300 disabled:opacity-50 bg-white hover:bg-neutral-50">Précédent</button>
            <span>Page {contribuables.current_page} / {contribuables.last_page}</span>
            <button type="button" onClick={() => goToPage(Math.min(contribuables.last_page, contribuables.current_page + 1))} disabled={contribuables.current_page >= contribuables.last_page} className="px-2 py-1 rounded border border-neutral-300 disabled:opacity-50 bg-white hover:bg-neutral-50">Suivant</button>
          </div>
        )}
      </div>
    </AppLayout>
  );
}