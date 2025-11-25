import { Pagination } from '@/components/Pagination';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { useToast } from '../spa/ui/Toast';
import { useEffect } from 'react';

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
    links: Array<{
      url: string | null;
      label: string;
      active: boolean;
    }>;
  };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Dashboard', href: '/dashboard' },
  { title: "Immatriculations", href: '/admin/immatriculation' },
];

export default function AdminImmatriculations({ demandes }: PageProps) {
  const { flash } = usePage().props as any;


  const { addToast } = useToast();
  async function approve(id: number) {
    if (!confirm('Approuver cette demande ?')) return;

    try {
      router.post(`immatriculation/${id}/approve`, {}, {
        preserveScroll: true,
      });
      addToast({ tone: 'success', message: 'Demande approuvée avec succès' });
    } catch (error) {
      console.error('Erreur lors de l\'approbation:', error);
      addToast({ tone: 'error', message: 'Une erreur est survenue lors de l\'approbation' });
    }
  }

  async function reject(id: number) {
    const reason = prompt('Veuillez indiquer la raison du rejet :');
    if (reason === null || reason.trim() === '') return;

    try {
      router.post(`immatriculation/${id}/reject`,
        { raison_rejet: reason },
      );
      addToast({ tone: 'success', message: 'Demande rejetée avec succès' });
    } catch (error) {
      console.error('Erreur lors du rejet:', error);
      addToast({ tone: 'error', message: 'Une erreur est survenue lors du rejet' });
    }
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>

      <Head title="Immatriculations" />
      <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-lg font-semibold text-neutral-900">Demandes d'immatriculation</h1>
        </div>
        <div className="relative flex-1 overflow-hidden rounded-xl border border-sidebar-border/70 bg-white dark:bg-neutral-900 dark:border-sidebar-border">
          <div className="overflow-auto max-h-[70vh]">
            <table className="min-w-full text-sm">
              <thead className="bg-neutral-50 dark:bg-neutral-900/60">
                <tr>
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
                  <tr>
                    <td colSpan={6} className="px-3 py-4 text-center text-neutral-500 text-sm">
                      Aucune demande.
                    </td>
                  </tr>
                ) : (
                  demandes.data.map((d) => (
                    <tr key={d.id} className="border-t border-neutral-200/70 dark:border-neutral-800">
                      <td className="px-3 py-2 align-top">{d.id}</td>
                      <td className="px-3 py-2 align-top">{d.nom_ou_raison_sociale}</td>
                      <td className="px-3 py-2 align-top">{d.email}</td>
                      <td className="px-3 py-2 align-top">{d.statut}</td>
                      <td className="px-3 py-2 align-top">{d.nif_attribue ?? '-'}</td>
                      <td className="px-3 py-2 align-top space-x-2">
                        {d.statut !== 'approuvee' && d.statut !== 'rejetee' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => approve(d.id)}
                              className="inline-flex items-center rounded-md bg-emerald-600 px-3 py-1 text-xs font-medium text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                            >
                              Approuver
                            </button>
                            <button
                              type="button"
                              onClick={() => reject(d.id)}
                              className="inline-flex items-center rounded-md bg-red-600 px-3 py-1 text-xs font-medium text-white shadow-sm transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 ml-2"
                            >
                              Rejeter
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-neutral-500">Traitée</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="border-t border-neutral-200/70 dark:border-neutral-800 px-4 py-3">
            <Pagination
              currentPage={demandes.current_page}
              totalPages={demandes.last_page}
              onPageChange={(page) => {
                const url = new URL(window.location.href);
                url.searchParams.set('page', page.toString());
                router.visit(url.toString());
              }}
            />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
