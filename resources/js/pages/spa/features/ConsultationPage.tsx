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
      console.log('Rechargement périodique des paiements...');
      loadPaies().catch(e => {
        console.error('Erreur lors du rechargement des paiements:', e);
      });
    }, 10000);

    // Écouter l'événement de rechargement forcé
    const handleForceReload = () => {
      console.log('[CONSULTATION] Événement de rechargement forcé reçu');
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
    // Ouvre le PDF puis tente d'ouvrir automatiquement la boîte de dialogue d'impression.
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

  return (
    <div className="space-y-6">
      {me && (
        <div className="text-xs rounded-md border bg-[var(--muted)] text-[var(--muted-foreground)] px-3 py-2 flex flex-wrap items-center gap-2">
          <span className="font-medium">Vous êtes connecté en tant que</span>
          {me.raison_sociale && <span>{me.raison_sociale}</span>}
          {me.nif && <span>· NIF : <span className="font-mono">{me.nif}</span></span>}
        </div>
      )}
      <div>
        <h2 className="text-2xl font-semibold text-gray-900">Consultation de Situation Fiscale</h2>
        <p className="text-gray-600">Consultez l'historique de vos déclarations, paiements et documents. Utilisez les onglets et les actions à droite pour imprimer ou télécharger.</p>
      </div>

      <Section>
        <div className="mb-3 text-xs text-gray-500">
          Astuce: utilisez « Imprimer » pour obtenir le PDF officiel de votre déclaration.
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
          {tab === 'declarations' && (
            <div className="overflow-auto animate-in fade-in-0 slide-in-from-top-1">
              <div className="text-xs text-gray-500 mb-2">
                Légende: <span className="font-medium">Validée</span> = en règle.
                <span className="font-medium"> En attente</span> = en cours de vérification.
                <span className="font-medium"> Rejetée</span> = à corriger (refaire une déclaration).
                <span className="font-medium"> Brouillon</span> = non soumise.
              </div>
              <table className="min-w-full text-sm">
                <thead className="bg-[var(--muted)]">
                  <tr>
                    <th className="text-left p-2">Période</th>
                    <th className="text-left p-2">Référence</th>
                    <th className="text-left p-2">Montant TVA</th>
                    <th className="text-left p-2">Déclaration</th>
                    <th className="text-left p-2">Statut</th>
                    <th className="text-left p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <>
                      {Array.from({ length: 4 }).map((_, i) => (
                        <tr key={`s-${i}`} className="border-t">
                          <td className="p-2"><Skeleton className="h-4 w-24" /></td>
                          <td className="p-2"><Skeleton className="h-4 w-36" /></td>
                          <td className="p-2"><Skeleton className="h-4 w-20" /></td>
                          <td className="p-2"><Skeleton className="h-5 w-16" /></td>
                          <td className="p-2"><Skeleton className="h-4 w-20" /></td>
                        </tr>
                      ))}
                    </>
                  )}
                  {!loading && decls.map(d => {
                    const hasRejectedSamePeriod = decls.some(other =>
                      other.id !== d.id &&
                      other.periode_imposition === d.periode_imposition &&
                      other.statut === 'rejetee'
                    );
                    const isCorrective = d.statut === 'validee' && hasRejectedSamePeriod;
                    return (
                      <tr key={d.id} className="border-t transition-colors hover:bg-gray-50">
                        <td className="p-2">{d.periode_imposition}</td>
                        <td className="p-2">{d.ref_declaration}</td>
                        <td className="p-2">{d.montant_total.toLocaleString()} MGA</td>
                        <td className="p-2">
                          {d.statut === 'validee' && <Badge tone="success">Validée</Badge>}
                          {d.statut === 'en_attente' && <Badge tone="warning">En attente</Badge>}
                          {d.statut === 'rejetee' && <Badge tone="warning">Rejetée</Badge>}
                          {d.statut === 'brouillon' && <Badge tone="default">Brouillon</Badge>}
                          {d.statut === 'rejetee' && (
                            <div className="text-[11px] text-red-700 mt-1">Cette déclaration a été rejetée. Vous pouvez en soumettre une nouvelle corrigée dans l’onglet « Télédéclaration ».</div>
                          )}
                          {isCorrective && (
                            <div className="text-[11px] text-emerald-700 mt-1">Déclaration corrigée (une précédente déclaration pour cette période a été rejetée).</div>
                          )}
                        </td>
                        <td className="p-2 space-x-2">
                          {d.statut === 'validee' ? (
                            <>
                              <button
                                className="text-[var(--primary)] font-medium hover:opacity-80 transition-colors"
                                onClick={() => printDecl(d)}
                              >
                                Imprimer
                              </button>
                              <button
                                type="button"
                                className="text-xs text-gray-600 underline hover:text-gray-800"
                                onClick={() => openDeclarationPdf(d, false)}
                              >
                                Télécharger le PDF
                              </button>
                            </>
                          ) : (
                            <span className="text-[11px] text-gray-500 align-middle">
                              PDF disponible uniquement après validation de la déclaration.
                            </span>
                          )}
                          {d.statut === 'rejetee' && (
                            <button
                              className="text-xs px-2 py-1 border rounded text-gray-700 hover:bg-gray-50 transition-colors"
                              onClick={() => {
                                try {
                                  window.location.href = `/app/declarations?periode=${encodeURIComponent(d.periode_imposition)}`;
                                } catch { }
                              }}
                            >
                              Refaire pour cette période
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'paiements' && (
            <div className="overflow-auto animate-in fade-in-0 slide-in-from-top-1">
              <div className="text-xs text-blue-900 bg-blue-50 border border-blue-100 rounded px-3 py-2 mb-3">
                <p className="font-medium">Suivi des paiements</p>
                <p>Un paiement "En attente" signifie que la DGI vérifie encore votre justificatif. Vous ne pourrez télécharger le reçu et la carte fiscale qu’après validation.</p>
              </div>
              <table className="min-w-full text-sm">
                <thead className="bg-[var(--muted)]">
                  <tr>
                    <th className="text-left p-2">Référence</th>
                    <th className="text-left p-2">Date et heure</th>
                    <th className="text-left p-2">Montant</th>
                    <th className="text-left p-2">Statut</th>
                    <th className="text-left p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <>
                      {Array.from({ length: 4 }).map((_, i) => (
                        <tr key={`sp-${i}`} className="border-t">
                          <td className="p-2"><Skeleton className="h-4 w-36" /></td>
                          <td className="p-2"><Skeleton className="h-4 w-24" /></td>
                          <td className="p-2"><Skeleton className="h-4 w-20" /></td>
                          <td className="p-2"><Skeleton className="h-4 w-20" /></td>
                        </tr>
                      ))}
                    </>
                  )}
                  {!loading && paies.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-4 text-center text-gray-500">
                        Aucun paiement trouvé
                      </td>
                    </tr>
                  ) : (
                    paies.map(p => {
                      // Configuration des statuts de paiement
                      const statusConfig = {
                        'valide': {
                          label: 'Validé',
                          color: 'bg-green-100 text-green-800',
                          canDownload: true,
                          description: 'Paiement validé par l\'administration'
                        },
                        'en_attente': {
                          label: 'En attente',
                          color: 'bg-yellow-100 text-yellow-800',
                          canDownload: false,
                          description: 'En attente de validation par l\'administration'
                        },
                        'rejete': {
                          label: 'Rejeté',
                          color: 'bg-red-100 text-red-800',
                          canDownload: false,
                          description: 'Paiement rejeté par l\'administration'
                        },
                        'annule': {
                          label: 'Annulé',
                          color: 'bg-gray-100 text-gray-800',
                          canDownload: false,
                          description: 'Paiement annulé'
                        }
                      };

                      const status = statusConfig[p.statut as keyof typeof statusConfig] || {
                        label: 'Inconnu',
                        color: 'bg-gray-100 text-gray-800',
                        canDownload: false,
                        description: 'Statut inconnu'
                      };

                      return (
                        <tr key={p.id} className="border-t transition-colors hover:bg-gray-50">
                          <td className="p-2 font-medium">
                            {p.ref_paiement || `PAY-${p.id}`.padStart(6, '0')}
                          </td>
                          <td className="p-2 whitespace-nowrap">
                            {formatDate(p.date_paiement || p.created_at)}
                          </td>
                          <td className="p-2 font-medium">
                            {p.montant ? p.montant.toLocaleString('fr-FR') : '0'} MGA
                          </td>
                          <td className="p-2">
                            <div className="text-sm text-gray-700">
                              <div className="font-medium">{p.declaration?.ref_declaration || `Déclaration #${p.declaration_id}`}</div>
                              <div className="text-xs text-gray-500">
                                Période : {p.declaration?.periode_imposition || '—'}
                              </div>
                            </div>
                          </td>
                          <td className="p-2">
                            <div className="flex flex-col">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status.color} w-fit`}>
                                {status.label}
                              </span>
                              {p.reference_virement && (
                                <span className="text-[11px] text-gray-500 mt-1">Réf. virement : {p.reference_virement}</span>
                              )}
                              {p.statut === 'en_attente' && (
                                <span className="text-[11px] text-amber-700 mt-1">Le justificatif est en cours de vérification.</span>
                              )}
                              {p.statut === 'rejete' && (
                                <span className="text-[11px] text-red-600 mt-1">Paiement rejeté — effectuez un nouveau virement et téléversez la preuve.</span>
                              )}
                            </div>
                          </td>
                          <td className="p-2">
                            <div className='flex items-center gap-2 space-x-2'>
                              {status.canDownload ? (
                                <button
                                  onClick={() => openReceiptPdf(p, false)}
                                  className="text-[var(--primary)] hover:underline flex items-center"
                                  title="Télécharger le reçu"
                                >
                                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                  </svg>
                                  Reçu
                                </button>
                              ) : (
                                <span className="text-sm text-gray-500">
                                  {status.description}
                                </span>
                              )}
                              {isDev && (
                                <button
                                  type="button"
                                  className="text-xs text-red-600 underline hover:text-red-800 ml-2"
                                  onClick={() => deletePayment(p)}
                                >
                                  Supprimer
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'documents' && (
            <div className="animate-in fade-in-0 slide-in-from-top-1">
              <div className="text-xs text-gray-500 mb-2">Vos documents officiels (déclarations, reçus, attestations). Cliquez sur « Télécharger » pour obtenir une copie PDF.</div>
              <ul className="list-disc pl-6 text-sm text-gray-700">
                {docs.map(d => (
                  <li key={d.id} className="flex items-center justify-between pr-4 py-1">
                    {d.label}
                    {d.url ? (
                      <a className="text-[var(--primary)] font-medium" href={d.url} target="_blank" rel="noreferrer">Télécharger</a>
                    ) : (
                      <span className="text-gray-400">Indisponible</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Section>
      {(loading || err) && (
        <div>
          {loading && <div className="text-xs text-gray-500">Chargement…</div>}
          {err && <div className="text-xs px-2 py-1 rounded bg-red-50 border border-red-300 text-red-800">{err}</div>}
        </div>
      )}
    </div>
  );
}
