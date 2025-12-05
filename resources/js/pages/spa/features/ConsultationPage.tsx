import React from 'react';
import Section from '../ui/Section';
import Tabs from '../ui/Tabs';
import Badge from '../ui/Badge';
import { Api, getToken } from '../../../lib/api';
import { useToast } from '../ui/Toast';
import Skeleton from '../ui/Skeleton';

// Vérifie si on est en environnement de développement
const isDev = process.env.NODE_ENV === 'development';

type Decl = { id: number; periode_imposition: string; montant_total: number; statut: string; ref_declaration: string; date_validation?: string };
type Payt = {
  id: number;
  ref_paiement: string;
  date_paiement?: string | null;
  montant: number;
  statut?: 'en_attente' | 'valide' | 'rejete' | 'annule' | string;
  created_at?: string;
  declaration_id?: number;
  mode_paiement?: string;
  reference_virement?: string;
  preuve_url?: string | null;
  declaration?: {
    ref_declaration?: string;
    periode_imposition?: string;
    montant_total?: number;
  };
};
type Doc = { id: number; label: string; url?: string };

export default function ConsultationPage() {
  const [tab, setTab] = React.useState<'declarations' | 'paiements' | 'documents'>('declarations');
  const [decls, setDecls] = React.useState<Decl[]>([]);
  const [paies, setPaies] = React.useState<Payt[]>([]);
  const [docs, setDocs] = React.useState<Doc[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [err, setErr] = React.useState('');
  const { addToast } = useToast();

  const [me, setMe] = React.useState<{ contribuable_id?: number; nif?: string; raison_sociale?: string } | null>(null);

  React.useEffect(() => {
    (async () => {
      try {
        const res: any = await Api.get('me');
        setMe({ contribuable_id: res.contribuable_id, nif: res.nif, raison_sociale: res.raison_sociale || res.name });
      } catch { }
    })();
  }, []);

  async function loadDecls() {
    const res = await Api.get('declarations', { me: 1, per_page: 50 });
    setDecls((res.data || res) as Decl[]);
  }
  // Fonction utilitaire pour formater la date
  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      console.error('Erreur de formatage de date:', e);
      return dateString;
    }
  };

  async function loadPaies() {
    try {
      const res = await Api('paiements', {
        method: 'GET',
        query: {
          per_page: 100,
          with_declaration: 1,
        }
      });

      const raw = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
          ? res
          : Array.isArray(res?.data?.data)
            ? res.data.data
            : [];

      const paiementsTries = [...raw]
        .filter(Boolean)
        .sort((a: any, b: any) => {
          const dateA = a?.date_paiement || a?.created_at;
          const dateB = b?.date_paiement || b?.created_at;
          return new Date(dateB || '').getTime() - new Date(dateA || '').getTime();
        });

      setPaies(paiementsTries as Payt[]);
      return paiementsTries;
    } catch (error) {
      console.error('Erreur lors du chargement des paiements:', error);
      setPaies([]);
      throw error;
    }
  }
  async function loadDocs() {
    try {
      const res = await Api.get('documents', { me: 1, per_page: 50 });
      setDocs((res.data || res) as Doc[]);
    } catch {
      setDocs([]);
    }
  }

  // Fonction pour charger toutes les données
  const loadAllData = React.useCallback(async () => {
    try {
      setLoading(true);
      setErr('');
      await Promise.all([
        loadDecls(),
        loadPaies(),
        loadDocs()
      ]);
    } catch (e: any) {
      console.error('Erreur lors du chargement des données:', e);
      setErr(e.message || 'Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  }, []);

  // Chargement initial des données
  React.useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  // Rechargement périodique des paiements (toutes les 10 secondes)
  React.useEffect(() => {
    const interval = setInterval(() => {
      // console.log('Rechargement périodique des paiements...');
      loadPaies().catch(e => {
        console.error('Erreur lors du rechargement des paiements:', e);
      });
    }, 10000);

    // Écouter l'événement de rechargement forcé
    const handleForceReload = () => {
      // console.log('[CONSULTATION] Événement de rechargement forcé reçu');
      loadPaies().catch(e => {
        console.error('Erreur lors du rechargement forcé des paiements:', e);
      });
    };

    window.addEventListener('forceReloadPayments', handleForceReload);

    // Nettoyage
    return () => {
      clearInterval(interval);
      window.removeEventListener('forceReloadPayments', handleForceReload);
    };
  }, []);

  // --- Fonctions existantes pour PDFs / impressions (inchangées) ---
  async function openDeclarationPdf(d: Decl, autoPrint: boolean) {
    try {
      const token = getToken();
      const res = await fetch(`/api/declarations/${d.id}/pdf`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const text = await res.text();
        const msg = text.replace(/<[^>]+>/g, '').slice(0, 200) || 'Impossible de récupérer le PDF.';
        throw new Error(msg);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const w = window.open(url, '_blank');
      if (!w) {
        addToast({ tone: 'error', message: 'Votre navigateur a bloqué l’ouverture du PDF.' });
        return;
      }
      if (autoPrint) {
        // Petit délai pour laisser le viewer PDF se charger avant d'appeler print
        setTimeout(() => {
          try {
            w.focus();
            w.print();
          } catch {
            // Si l’impression automatique échoue, l’utilisateur peut utiliser le bouton Imprimer du viewer.
          }
        }, 500);
        addToast({ tone: 'success', message: 'PDF ouvert. La boîte de dialogue d’impression va s’afficher.' });
      } else {
        addToast({ tone: 'success', message: 'PDF ouvert dans un nouvel onglet. Vous pouvez l’imprimer ou l’enregistrer.' });
      }
    } catch (e: any) {
      const msg = e?.message || 'Impossible d’ouvrir le PDF.';
      addToast({ tone: 'error', message: msg });
    }
  }

  function printDecl(d: Decl) {
    openDeclarationPdf(d, true);
  }
  async function openReceiptPdf(p: Payt, autoPrint: boolean) {
    try {
      const token = getToken();
      const res = await fetch(`/api/paiements/${p.id}/receipt`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) {
        const text = await res.text();
        const msg = text.replace(/<[^>]+>/g, '').slice(0, 200) || 'Impossible de récupérer le reçu.';
        throw new Error(msg);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const w = window.open(url, '_blank');
      if (!w) {
        addToast({ tone: 'error', message: 'Votre navigateur a bloqué l’ouverture du reçu.' });
        return;
      }
      if (autoPrint) {
        setTimeout(() => {
          try {
            w.focus();
            w.print();
          } catch {
            // Si l’impression automatique échoue, l’utilisateur peut imprimer depuis l’onglet PDF.
          }
        }, 500);
        addToast({ tone: 'success', message: 'Reçu ouvert. La boîte de dialogue d’impression va s’afficher.' });
      } else {
        addToast({ tone: 'success', message: 'Reçu ouvert dans un nouvel onglet. Vous pouvez l’imprimer ou l’enregistrer.' });
      }
    } catch (e: any) {
      const msg = e?.message || 'Impossible d’ouvrir le reçu.';
      addToast({ tone: 'error', message: msg });
    }
  }

  function receipt(p: Payt) {
    openReceiptPdf(p, true);
  }

  async function deletePayment(p: Payt) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce paiement ? Cette action est irréversible.')) {
      return;
    }
    try {
      // En développement, utiliser l'endpoint spécial de suppression
      const endpoint = `paiements/${p.id}/delete`;

      await Api.delete(endpoint);
      addToast({ tone: 'success', message: 'Paiement supprimé avec succès' });
      // Recharger la liste des paiements
      loadPaies();
    } catch (e: any) {
      addToast({ tone: 'error', message: e.message || 'Erreur lors de la suppression du paiement' });
    }
  }
  // --- fin fonctions inchangées ---

  // --- petits KPIs calculés côté client pour l'en-tête ---
  const totalDeclarations = decls.length;
  const totalPayments = paies.length;
  const pendingPayments = paies.filter(p => p?.statut === 'en_attente').length;
  const pendingDecls = decls.filter(d => d?.statut === 'en_attente').length;
  const totalDue = decls
    .filter(d => d?.statut === 'validee')
    .reduce((s, d) => s + (Number(d.montant_total) || 0), 0);

  // palette: neutral + accent-blue
  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* HEADER */}
      <div className="bg-gradient-to-r from-white to-slate-50 border border-gray-100 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold text-slate-900">Consultation de Situation Fiscale</h1>
            <p className="text-sm text-slate-600 mt-1">Historique de vos déclarations, paiements et documents officiels.</p>
            {me && (
              <div className="mt-2 text-xs text-slate-500">
                Connecté en tant que <span className="font-medium text-slate-700">{me.raison_sociale || '—'}</span>
                {me.nif && <span className="ml-2">· NIF <span className="font-mono text-slate-600 ml-1">{me.nif}</span></span>}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-gray-100 rounded-xl p-3 shadow-sm">
          <div className="text-xs text-gray-500">Déclarations</div>
          <div className="mt-1 flex items-end justify-between">
            <div>
              <div className="text-lg font-semibold text-slate-900">{totalDeclarations}</div>
              <div className="text-xs text-slate-500">Totales</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-amber-600">{pendingDecls} en attente</div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-3 shadow-sm">
          <div className="text-xs text-gray-500">Paiements</div>
          <div className="mt-1 flex items-end justify-between">
            <div>
              <div className="text-lg font-semibold text-slate-900">{totalPayments}</div>
              <div className="text-xs text-slate-500">Reçus</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-amber-600">{pendingPayments} en attente</div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-3 shadow-sm">
          <div className="text-xs text-gray-500">Solde à régulariser</div>
          <div className="mt-1">
            <div className="text-lg font-semibold text-slate-900">{totalDue.toLocaleString('fr-FR')} MGA</div>
            <div className="text-xs text-slate-500">Estimé</div>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-xl p-3 shadow-sm">
          <div className="text-xs text-gray-500">Documents</div>
          <div className="mt-1">
            <div className="text-lg font-semibold text-slate-900">{docs.length}</div>
            <div className="text-xs text-slate-500">Disponibles</div>
          </div>
        </div>
      </div>

      {/* SECTION principal */}
      <Section>
        <div className="mb-3 text-sm text-slate-500">
          Astuce : utilisez <span className="font-medium">Imprimer</span> pour obtenir le PDF officiel de votre déclaration.
        </div>

        <div className="flex items-center justify-between mb-4">
          <Tabs
            tabs={[
              { key: 'declarations', label: 'Déclarations' },
              { key: 'paiements', label: 'Paiements' },
              { key: 'documents', label: 'Documents' },
            ]}
            value={tab}
            onChange={(k) => setTab(k as 'declarations' | 'paiements' | 'documents')}
          />
        </div>

        <div key={tab} className="transition-all duration-200">
          {/* ---------- DECLARATIONS ---------- */}
          {tab === 'declarations' && (
            <div className="space-y-4">
              <div className="text-sm text-slate-500">
                Légende : <span className="font-medium">Validée</span> = en règle · <span className="font-medium">En attente</span> = vérification · <span className="font-medium">Rejetée</span> = à corriger.
              </div>

              {/* TABLE pour desktop */}
              <div className="hidden md:block overflow-auto rounded-lg border border-gray-100">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left p-3">Période</th>
                      <th className="text-left p-3">Référence</th>
                      <th className="text-left p-3">Montant TVA</th>
                      <th className="text-left p-3">Statut</th>
                      <th className="text-left p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading && (
                      Array.from({ length: 4 }).map((_, i) => (
                        <tr key={`s-${i}`} className="border-t">
                          <td className="p-3"><Skeleton className="h-4 w-28" /></td>
                          <td className="p-3"><Skeleton className="h-4 w-32" /></td>
                          <td className="p-3"><Skeleton className="h-4 w-20" /></td>
                          <td className="p-3"><Skeleton className="h-4 w-20" /></td>
                          <td className="p-3"><Skeleton className="h-4 w-20" /></td>
                          <td className="p-3"><Skeleton className="h-4 w-24" /></td>
                        </tr>
                      ))
                    )}
                    {!loading && decls.map(d => {
                      const hasRejectedSamePeriod = decls.some(other =>
                        other.id !== d.id &&
                        other.periode_imposition === d.periode_imposition &&
                        other.statut === 'rejetee'
                      );
                      const isCorrective = d.statut === 'validee' && hasRejectedSamePeriod;
                      return (
                        <tr key={d.id} className="border-t hover:bg-slate-50 transition-colors">
                          <td className="p-3">{d.periode_imposition}</td>
                          <td className="p-3">{d.ref_declaration}</td>
                          <td className="p-3">{Number(d.montant_total || 0).toLocaleString('fr-FR')} MGA</td>
                          <td className="p-3">
                            {d.statut === 'validee' && <Badge tone="success">Validée</Badge>}
                            {d.statut === 'en_attente' && <Badge tone="warning">En attente</Badge>}
                            {d.statut === 'rejetee' && <Badge tone="default">Rejetée</Badge>}
                            {d.statut === 'brouillon' && <Badge tone="default">Brouillon</Badge>}
                            {d.statut === 'rejetee' && (
                              <div className="text-xs text-red-700 mt-2">Déclaration rejetée — corrigez et soumettez à nouveau.</div>
                            )}
                            {isCorrective && (
                              <div className="text-xs text-emerald-700 mt-2">Déclaration corrective (suite à un rejet précédent).</div>
                            )}
                          </td>
                          <td className="p-3 space-x-2">
                            {d.statut === 'validee' ? (
                              <>
                                <button
                                  className="text-sky-600 font-medium hover:underline"
                                  onClick={() => printDecl(d)}
                                >
                                  Imprimer
                                </button>
                                <button
                                  type="button"
                                  className="text-sm text-slate-600 underline hover:text-slate-800"
                                  onClick={() => openDeclarationPdf(d, false)}
                                >
                                  Télécharger
                                </button>
                              </>
                            ) : (
                              <span className="text-sm text-slate-500">PDF disponible après validation.</span>
                            )}
                            {d.statut === 'rejetee' && (
                              <button
                                className="text-xs px-2 py-1 border rounded text-slate-700 hover:bg-slate-50"
                                onClick={() => { try { window.location.href = `/app/declarations?periode=${encodeURIComponent(d.periode_imposition)}` } catch { } }}
                              >
                                Refaire
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* LISTE mobile (sm et md) */}
              <div className="md:hidden space-y-3">
                {loading && Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="p-3 bg-white border border-gray-100 rounded-lg shadow-sm">
                    <Skeleton className="h-4 w-40 mb-2" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))}

                {!loading && decls.map(d => {
                  const hasRejectedSamePeriod = decls.some(other =>
                    other.id !== d.id &&
                    other.periode_imposition === d.periode_imposition &&
                    other.statut === 'rejetee'
                  );
                  const isCorrective = d.statut === 'validee' && hasRejectedSamePeriod;
                  return (
                    <div key={d.id} className="p-3 bg-white border border-gray-100 rounded-lg shadow-sm">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="text-sm font-semibold text-slate-900">{d.periode_imposition}</div>
                          <div className="text-xs text-slate-500 mt-1">{d.ref_declaration}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-semibold">{Number(d.montant_total || 0).toLocaleString('fr-FR')} MGA</div>
                          <div className="text-xs text-slate-500 mt-1">{d.statut}</div>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        {d.statut === 'validee' ? (
                          <>
                            <button className="text-sm px-3 py-1 rounded bg-sky-600 text-white" onClick={() => printDecl(d)}>Imprimer</button>
                            <button className="text-sm px-2 py-1 rounded border" onClick={() => openDeclarationPdf(d, false)}>Télécharger</button>
                          </>
                        ) : (
                          <div className="text-xs text-slate-500">PDF après validation</div>
                        )}
                        {d.statut === 'rejetee' && (
                          <button className="ml-auto text-xs px-2 py-1 border rounded" onClick={() => { try { window.location.href = `/app/declarations?periode=${encodeURIComponent(d.periode_imposition)}` } catch { } }}>Refaire</button>
                        )}
                      </div>

                      {d.statut === 'rejetee' && <div className="mt-2 text-xs text-red-700">Déclaration rejetée — corrigez et soumettez.</div>}
                      {isCorrective && <div className="mt-2 text-xs text-emerald-700">Déclaration corrective.</div>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---------- PAIEMENTS ---------- */}
          {tab === 'paiements' && (
            <div className="space-y-4">
              <div className="text-sm text-slate-600 bg-sky-50 border border-sky-100 rounded p-3">
                <div className="font-medium">Suivi des paiements</div>
                <div className="text-xs">Un paiement "En attente" signifie que la DGI vérifie encore votre justificatif. Le reçu devient téléchargeable après validation.</div>
              </div>

              {/* Table desktop */}
              <div className="hidden md:block overflow-auto rounded-lg border border-gray-100">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left p-3">Référence</th>
                      <th className="text-left p-3">Date</th>
                      <th className="text-left p-3">Montant</th>
                      <th className="text-left p-3">Déclaration</th>
                      <th className="text-left p-3">Statut</th>
                      <th className="text-left p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading && Array.from({ length: 4 }).map((_, i) => (
                      <tr key={`sp-${i}`} className="border-t">
                        <td className="p-3"><Skeleton className="h-4 w-36" /></td>
                        <td className="p-3"><Skeleton className="h-4 w-24" /></td>
                        <td className="p-3"><Skeleton className="h-4 w-20" /></td>
                        <td className="p-3"><Skeleton className="h-4 w-28" /></td>
                        <td className="p-3"><Skeleton className="h-4 w-20" /></td>
                        <td className="p-3"><Skeleton className="h-4 w-24" /></td>
                      </tr>
                    ))}
                    {!loading && paies.length === 0 && (
                      <tr>
                        <td colSpan={6} className="p-4 text-center text-slate-500">Aucun paiement trouvé</td>
                      </tr>
                    )}
                    {!loading && paies.map(p => {
                      const statusConfig: Record<string, any> = {
                        'valide': { label: 'Validé', color: 'bg-green-100 text-green-800', canDownload: true, description: 'Paiement validé' },
                        'en_attente': { label: 'En attente', color: 'bg-yellow-100 text-yellow-800', canDownload: false, description: 'En cours de vérification' },
                        'rejete': { label: 'Rejeté', color: 'bg-red-100 text-red-800', canDownload: false, description: 'Rejeté' },
                        'annule': { label: 'Annulé', color: 'bg-gray-100 text-gray-800', canDownload: false, description: 'Annulé' }
                      };
                      const status = statusConfig[p.statut as keyof typeof statusConfig] || { label: 'Inconnu', color: 'bg-gray-100 text-gray-800', canDownload: false, description: 'Statut inconnu' };

                      return (
                        <tr key={p.id} className="border-t hover:bg-slate-50 transition-colors">
                          <td className="p-3 font-medium">{p.ref_paiement || `PAY-${String(p.id).padStart(6, '0')}`}</td>
                          <td className="p-3 whitespace-nowrap">{formatDate(p.date_paiement || p.created_at)}</td>
                          <td className="p-3 font-medium">{p.montant ? Number(p.montant).toLocaleString('fr-FR') : '0'} MGA</td>
                          <td className="p-3">
                            <div className="text-sm text-slate-700">{p.declaration?.ref_declaration || `Déclaration #${p.declaration_id || '—'}`}</div>
                            <div className="text-xs text-slate-500">Période : {p.declaration?.periode_imposition || '—'}</div>
                          </td>
                          <td className="p-3">
                            <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status.color}`}>{status.label}</div>
                            {p.reference_virement && <div className="text-xs text-slate-500 mt-1">Réf: {p.reference_virement}</div>}
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-3">
                              {status.canDownload ? (
                                <button onClick={() => openReceiptPdf(p, false)} className="text-sky-600 hover:underline flex items-center">
                                  Reçu
                                </button>
                              ) : (
                                <span className="text-xs text-slate-500">{status.description}</span>
                              )}
                              {isDev && <button className="text-sm text-red-600" onClick={() => deletePayment(p)}>Supprimer</button>}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile list */}
              <div className="md:hidden space-y-3">
                {loading && Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="p-3 bg-white border border-gray-100 rounded-lg shadow-sm">
                    <Skeleton className="h-4 w-40 mb-2" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))}

                {!loading && paies.length === 0 && (
                  <div className="p-3 bg-white border border-gray-100 rounded-lg text-center text-slate-500">Aucun paiement trouvé</div>
                )}

                {!loading && paies.map(p => {
                  const statusConfig: Record<string, any> = {
                    'valide': { label: 'Validé', color: 'bg-green-100 text-green-800', canDownload: true, description: 'Paiement validé' },
                    'en_attente': { label: 'En attente', color: 'bg-yellow-100 text-yellow-800', canDownload: false, description: 'En cours de vérification' },
                    'rejete': { label: 'Rejeté', color: 'bg-red-100 text-red-800', canDownload: false, description: 'Rejeté' },
                    'annule': { label: 'Annulé', color: 'bg-gray-100 text-gray-800', canDownload: false, description: 'Annulé' }
                  };
                  const status = statusConfig[p.statut as keyof typeof statusConfig] || { label: 'Inconnu', color: 'bg-gray-100 text-gray-800', canDownload: false, description: 'Statut inconnu' };

                  return (
                    <div key={p.id} className="p-3 bg-white border border-gray-100 rounded-lg shadow-sm">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="text-sm font-semibold">{p.ref_paiement || `PAY-${String(p.id).padStart(6, '0')}`}</div>
                          <div className="text-xs text-slate-500 mt-1">{formatDate(p.date_paiement || p.created_at)}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-semibold">{p.montant ? Number(p.montant).toLocaleString('fr-FR') : '0'} MGA</div>
                          <div className={`text-xs mt-1 px-2 py-0.5 rounded-full ${status.color}`}>{status.label}</div>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        {status.canDownload ? (
                          <button onClick={() => openReceiptPdf(p, false)} className="px-3 py-1 rounded bg-sky-600 text-white text-sm">Télécharger</button>
                        ) : (
                          <div className="text-xs text-slate-500">{status.description}</div>
                        )}
                        {isDev && <button className="ml-auto text-xs text-red-600" onClick={() => deletePayment(p)}>Supprimer</button>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ---------- DOCUMENTS ---------- */}
          {tab === 'documents' && (
            <div className="space-y-3">
              <div className="text-sm text-slate-500">Vos documents officiels (déclarations, reçus, attestations). Cliquez sur « Télécharger » pour obtenir une copie PDF.</div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {docs.map(d => (
                  <div key={d.id} className="flex items-center justify-between p-3 bg-white border border-gray-100 rounded-lg shadow-sm">
                    <div className="text-sm text-slate-800">{d.label}</div>
                    {d.url ? (
                      <a className="text-sky-600 font-medium" href={d.url} target="_blank" rel="noreferrer">Télécharger</a>
                    ) : (
                      <span className="text-sm text-slate-400">Indisponible</span>
                    )}
                  </div>
                ))}
                {docs.length === 0 && !loading && <div className="p-3 text-slate-500">Aucun document disponible</div>}
                {loading && Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="p-3 bg-white border border-gray-100 rounded-lg shadow-sm"><Skeleton className="h-4 w-40" /></div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* status & errors */}
      {(loading || err) && (
        <div className="space-y-2">
          {loading && <div className="text-sm text-slate-500">Chargement…</div>}
          {err && <div className="text-sm px-3 py-2 rounded bg-red-50 border border-red-200 text-red-800">{err}</div>}
        </div>
      )}
    </div>
  );
}
