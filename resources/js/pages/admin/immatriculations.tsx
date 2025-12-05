import { Pagination } from '@/components/Pagination';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { useToast } from '../spa/ui/Toast';
import { useState } from 'react';
import { motion } from 'framer-motion';

interface Demande {
  id: number;
  nom_ou_raison_sociale: string;
  email: string;
  statut: string;
  nif_attribue?: string | null;
}

interface PageProps {
  demandes: {
    data: Demande[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: Array<{ url: string | null; label: string; active: boolean }>;
  };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Dashboard', href: '/dashboard' },
  { title: 'Immatriculations', href: '/admin/immatriculation' },
];

export default function AdminImmatriculations({ demandes }: PageProps) {
  const { addToast } = useToast();
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  async function approve(id: number) {
    if (!confirm('Approuver cette demande ?')) return;
    try {
      router.post(`immatriculation/${id}/approve`, {}, { preserveScroll: true });
      addToast({ tone: 'success', message: 'Demande approuvée avec succès' });
    } catch { addToast({ tone: 'error', message: "Erreur lors de l'approbation" }); }
  }

  async function reject(id: number) {
    const reason = prompt('Veuillez indiquer la raison du rejet :');
    if (!reason?.trim()) return;
    try {
      router.post(`immatriculation/${id}/reject`, { raison_rejet: reason });
      addToast({ tone: 'success', message: 'Demande rejetée avec succès' });
    } catch { addToast({ tone: 'error', message: 'Erreur lors du rejet' }); }
  }

  const statusBadge = (statut: string) => {
    const base = 'px-2 py-0.5 rounded-full text-[11px] font-semibold tracking-wide shadow-sm';
    const styles: any = {
      en_attente: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
      approuvee: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
      rejetee: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
    };
    return <span className={`${base} ${styles[statut] || 'bg-neutral-200 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'}`}>{statut}</span>;
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Immatriculations" />

      <div className="flex h-full flex-1 flex-col gap-4 p-4">
        <div className="flex justify-between items-center mb-3">
          <h1 className="text-xl font-bold text-neutral-900 dark:text-white">Demandes d'immatriculation</h1>
          <div className="flex gap-2">
            <button onClick={() => setViewMode('table')} className={`px-3 py-1 rounded-md ${viewMode==='table'?'bg-blue-600 text-white':'bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200'}`}>Vue Tableau</button>
            <button onClick={() => setViewMode('cards')} className={`px-3 py-1 rounded-md ${viewMode==='cards'?'bg-blue-600 text-white':'bg-neutral-200 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200'}`}>Vue Cartes</button>
          </div>
        </div>

        {viewMode === 'table' ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="relative overflow-hidden rounded-xl border border-neutral-300/50 dark:border-neutral-800/60 bg-white/70 dark:bg-neutral-900/70 shadow-xl backdrop-blur-md">
            <div className="overflow-auto max-h-[70vh] p-2">
              <table className="min-w-full border-separate border-spacing-y-2 text-sm">
                <thead className="bg-neutral-100/70 dark:bg-neutral-800/60">
                  <tr className="text-[12px] text-neutral-600 dark:text-neutral-300">
                    <th className="px-3 py-2 text-left">ID</th>
                    <th className="px-3 py-2 text-left">Nom / Raison sociale</th>
                    <th className="px-3 py-2 text-left">Email</th>
                    <th className="px-3 py-2 text-left">Statut</th>
                    <th className="px-3 py-2 text-left">NIF attribué</th>
                    <th className="px-3 py-2 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {demandes.data.length === 0 ? (
                    <tr><td colSpan={6} className="px-3 py-4 text-center text-neutral-500 dark:text-neutral-400">Aucune demande.</td></tr>
                  ) : (
                    demandes.data.map((d,i) => (
                      <motion.tr key={d.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i*0.05 }} className="group rounded-lg bg-white/70 dark:bg-neutral-900/70 backdrop-blur-md shadow-sm hover:shadow-lg border border-neutral-200/60 dark:border-neutral-800">
                        <td className="px-3 py-2 font-medium text-neutral-700 dark:text-neutral-200">{d.id}</td>
                        <td className="px-3 py-2 font-semibold text-neutral-800 dark:text-neutral-100">{d.nom_ou_raison_sociale}</td>
                        <td className="px-3 py-2 text-neutral-600 dark:text-neutral-300">{d.email}</td>
                        <td className="px-3 py-2">{statusBadge(d.statut)}</td>
                        <td className="px-3 py-2 text-neutral-700 dark:text-neutral-200">{d.nif_attribue ?? '-'}</td>
                        <td className="px-3 py-2 space-x-2">
                          {d.statut !== 'approuvee' && d.statut !== 'rejetee' ? (
                            <>
                              <button onClick={()=>approve(d.id)} className="inline-flex items-center rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 hover:scale-105 active:scale-95">Approuver</button>
                              <button onClick={()=>reject(d.id)} className="inline-flex items-center rounded-lg bg-red-600 px-3 py-1 text-xs font-semibold text-white shadow-sm transition hover:bg-red-700 hover:scale-105 active:scale-95">Rejeter</button>
                            </>
                          ):(<span className="text-xs text-neutral-500 dark:text-neutral-400">Traitée</span>)}
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="border-t border-neutral-200/70 dark:border-neutral-800 px-4 py-3 bg-white/60 dark:bg-neutral-900/60 backdrop-blur-md">
              <Pagination currentPage={demandes.current_page} totalPages={demandes.last_page} onPageChange={(page)=>{const url=new URL(window.location.href); url.searchParams.set('page', page.toString()); router.visit(url.toString());}} />
            </div>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration:0.5 }} className="grid gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {demandes.data.map((d,i)=>(
              <motion.div key={d.id} initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay:i*0.05 }} className="p-4 rounded-xl bg-white/70 dark:bg-neutral-900/70 shadow-lg backdrop-blur-md hover:shadow-2xl transition-all border border-neutral-300/40 dark:border-neutral-800">
                <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">{d.nom_ou_raison_sociale}</p>
                <p className="text-xs text-neutral-600 dark:text-neutral-300">{d.email}</p>
                <p className="mt-1">{statusBadge(d.statut)}</p>
                <p className="mt-1 text-xs text-neutral-700 dark:text-neutral-200">NIF: {d.nif_attribue ?? '-'}</p>
                {d.statut === 'en_attente' && (
                  <div className="mt-2 flex gap-2">
                    <button onClick={()=>approve(d.id)} className="flex-1 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 hover:scale-105 active:scale-95">Approuver</button>
                    <button onClick={()=>reject(d.id)} className="flex-1 rounded-lg bg-red-600 px-3 py-1 text-xs font-semibold text-white shadow-sm transition hover:bg-red-700 hover:scale-105 active:scale-95">Rejeter</button>
                  </div>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
