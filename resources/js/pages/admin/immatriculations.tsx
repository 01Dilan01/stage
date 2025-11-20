import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';

interface Demande {
  id: number;
  nom_ou_raison_sociale: string;
  email: string;
  statut: string;
  nif_attribue?: string | null;
}

interface PageProps {
  demandes: Demande[];
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Dashboard', href: '/dashboard' },
  { title: "Immatriculations", href: '/admin/immatriculations' },
];

export default function AdminImmatriculations({ demandes }: PageProps) {
  function approve(id: number) {
    if (!confirm('Approuver cette demande ?')) return;
    router.post(`/admin/immatriculations/${id}/approuver`);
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
                {demandes.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-3 py-4 text-center text-neutral-500 text-sm">
                      Aucune demande.
                    </td>
                  </tr>
                )}
                {demandes.map((d) => (
                  <tr key={d.id} className="border-t border-neutral-200/70 dark:border-neutral-800">
                    <td className="px-3 py-2 align-top">{d.id}</td>
                    <td className="px-3 py-2 align-top">{d.nom_ou_raison_sociale}</td>
                    <td className="px-3 py-2 align-top">{d.email}</td>
                    <td className="px-3 py-2 align-top">{d.statut}</td>
                    <td className="px-3 py-2 align-top">{d.nif_attribue ?? '-'}</td>
                    <td className="px-3 py-2 align-top">
                      {d.statut !== 'approuvee' ? (
                        <button
                          type="button"
                          onClick={() => approve(d.id)}
                          className="inline-flex items-center rounded-md bg-emerald-600 px-3 py-1 text-xs font-medium text-white shadow-sm transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                        >
                          Approuver
                        </button>
                      ) : (
                        <span className="text-xs text-neutral-500">Traitée</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
