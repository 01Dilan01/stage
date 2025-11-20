import React from 'react';
import { Api } from '../../../lib/api';
import Tooltip from '../ui/Tooltip';
import Section from '../ui/Section';
import { useToast } from '../ui/Toast';
import Modal from '../ui/Modal';

type DeclarationStatus = 'brouillon' | 'en_attente' | 'validee' | 'rejetee';

type Declaration = {
  id: number;
  ref_declaration: string;
  periode_imposition: string;
  montant_total: number;
  statut: DeclarationStatus;
  nature_impot?: string;
  chiffre_affaires_ht?: number;
  tva_collectee?: number;
  tva_deductible?: number;
  date_declaration?: string;
  amende?: number;
  penalite?: number;
  contribuable_id?: number;
};

type ApiMeta = {
  current_page: number;
  last_page: number;
  total?: number;
};

type MeInfo = {
  contribuable_id?: number | null;
  raison_sociale?: string | null;
  name?: string | null;
  nif?: string | null;
};

type NewDeclaration = {
  contribuable_id: number | null;
  periode_imposition: string;
  chiffre_affaires_ht: number;
  tva_collectee: number;
  tva_deductible: number;
  date_declaration: string;
  nature_impot: string;
};

const statusClasses: Record<DeclarationStatus, string> = {
  brouillon: 'bg-slate-100 text-slate-800 border border-slate-200',
  en_attente: 'bg-amber-100 text-amber-800 border border-amber-200',
  validee: 'bg-emerald-100 text-emerald-800 border border-emerald-200',
  rejetee: 'bg-red-100 text-red-800 border border-red-200',
};

const today = () => new Date().toISOString().slice(0, 10);

const createInitialForm = (contribuableId: number | null = null): NewDeclaration => ({
  contribuable_id: contribuableId,
  periode_imposition: '',
  chiffre_affaires_ht: 0,
  tva_collectee: 0,
  tva_deductible: 0,
  date_declaration: today(),
  nature_impot: 'TVA',
});

export default function DeclarationsPage() {
  const { addToast } = useToast();
  const [items, setItems] = React.useState<Declaration[]>([]);
  const [meta, setMeta] = React.useState<ApiMeta | null>(null);
  const [page, setPage] = React.useState(1);
  const [perPage, setPerPage] = React.useState(10);
  const [q, setQ] = React.useState('');
  const [periode, setPeriode] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [loadingList, setLoadingList] = React.useState(false);
  const [me, setMe] = React.useState<MeInfo | null>(null);
  const [rejectedForPeriod, setRejectedForPeriod] = React.useState<Declaration | null>(null);
  const [nd, setNd] = React.useState<NewDeclaration>(() => createInitialForm(me?.contribuable_id));
  const [prefillPeriod, setPrefillPeriod] = React.useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    return params.get('periode');
  });
  const [edit, setEdit] = React.useState<{ id: number | null; montant_total?: number }>({ id: null });
  const [loadingRowId, setLoadingRowId] = React.useState<number | null>(null);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [confirmLabel, setConfirmLabel] = React.useState('');
  const [confirmId, setConfirmId] = React.useState<number | null>(null);

  function reset() {
    setNd(createInitialForm(me?.contribuable_id));
    setEdit({ id: null });
    setLoadingRowId(null);
    setConfirmOpen(false);
    setConfirmLabel('');
    setConfirmId(null);
  }

  React.useEffect(() => {
    (async () => {
      try {
        const res: any = await Api.get('me');
        setMe(res);
        console.log(res);
        setNd(createInitialForm(res?.contribuable_id ?? null));
      } catch (e: any) {
        console.error(e);
        addToast({ tone: 'error', message: 'Impossible de charger vos informations.' });
      }
    })();
  }, [addToast]);

  async function loadDeclarations(pageOverride?: number) {
    const targetPage = pageOverride ?? page;
    setLoadingList(true);
    try {
      const res: any = await Api.get('declarations', {
        per_page: perPage,
        page: targetPage,
        q: q || undefined,
        periode: periode || undefined,
      });
      const data: Declaration[] = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res)
          ? res
          : [];
      setItems(data);
      setMeta(res?.meta || null);
      setRejectedForPeriod(data.find(d => d.statut === 'rejetee') ?? null);
      if (pageOverride && pageOverride !== page) {
        setPage(pageOverride);
      }
    } catch (e: any) {
      console.error(e);
      addToast({ tone: 'error', message: e.message || 'Erreur lors du chargement des déclarations.' });
    } finally {
      setLoadingList(false);
    }
  }

  React.useEffect(() => {
    loadDeclarations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, perPage]);

  React.useEffect(() => {
    if (!prefillPeriod || items.length === 0) return;
    const rejected = items.find(
      d => d.periode_imposition === prefillPeriod && d.statut === 'rejetee',
    );
    if (!rejected) return;

    const base = createInitialForm(rejected.contribuable_id ?? me?.contribuable_id ?? null);
    setEdit({ id: rejected.id, montant_total: rejected.montant_total });
    setNd({
      ...base,
      periode_imposition: rejected.periode_imposition ?? base.periode_imposition,
      chiffre_affaires_ht: rejected.chiffre_affaires_ht ?? base.chiffre_affaires_ht,
      tva_collectee: rejected.tva_collectee ?? base.tva_collectee,
      tva_deductible: rejected.tva_deductible ?? base.tva_deductible,
      date_declaration: rejected.date_declaration ?? base.date_declaration,
      nature_impot: rejected.nature_impot ?? base.nature_impot,
    });
    setPrefillPeriod(null);
  }, [prefillPeriod, items, me]);

  const tvaNette = React.useMemo(() => {
    const collectee = Number(nd.tva_collectee || 0);
    const deduct = Number(nd.tva_deductible || 0);
    return Math.max(0, collectee - deduct);
  }, [nd.tva_collectee, nd.tva_deductible]);

  function buildPayload() {
    if (!nd.contribuable_id && me?.contribuable_id) {
      return { ...nd, contribuable_id: me.contribuable_id, montant_total: tvaNette };
    }
    return {
      ...nd,
      montant_total: tvaNette,
    };
  }

  async function onSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    await loadDeclarations(1);
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!nd.contribuable_id) {
      addToast({ tone: 'error', message: 'Contribuable introuvable. Rechargez la page.' });
      return;
    }
    try {
      setLoading(true);
      await Api.post('declarations', buildPayload());
      addToast({ tone: 'success', message: 'Déclaration enregistrée en brouillon.' });
      setEdit({ id: null });
      setNd(createInitialForm(nd.contribuable_id));
      await loadDeclarations(1);
    } catch (e: any) {
      console.error(e);
      addToast({ tone: 'error', message: e.message || 'Impossible de créer la déclaration.' });
    } finally {
      reset()
      setLoading(false);
    }
  }

  async function saveRow(e: React.FormEvent) {
    e.preventDefault();
    if (!edit.id) return;
    try {
      setLoading(true);
      await Api.put(`declarations/${edit.id}`, buildPayload());
      addToast({ tone: 'success', message: 'Déclaration mise à jour.' });
      setEdit({ id: null });
      await loadDeclarations();
    } catch (e: any) {
      console.error(e);
      addToast({ tone: 'error', message: e.message || 'Impossible de sauvegarder la déclaration.' });
    } finally {
      reset()
      setLoading(false);
    }
  }

  async function validateDecl(id: number) {
    try {
      setLoadingRowId(id);
      await Api.post(`declarations/${id}/soumettre`);
      addToast({ tone: 'success', message: 'Déclaration soumise à la DGI.' });
      await loadDeclarations();
    } catch (e: any) {
      console.error(e);
      addToast({ tone: 'error', message: e.message || 'Soumission impossible.' });
    } finally {
      setLoadingRowId(null);
    }
  }

  async function resubmitRejected(id: number) {
    try {
      setLoadingRowId(id);
      await Api.put(`declarations/${id}`, buildPayload());
      await Api.post(`declarations/${id}/soumettre`);
      addToast({ tone: 'success', message: 'Déclaration corrigée et soumise.' });
      setEdit({ id: null });
      await loadDeclarations();
    } catch (e: any) {
      console.error(e);
      addToast({ tone: 'error', message: e.message || 'Échec du renvoi de la déclaration.' });
    } finally {
      setLoadingRowId(null);
    }
  }

  function openConfirmDelete(id: number, label: string) {
    setConfirmId(id);
    setConfirmLabel(label);
    setConfirmOpen(true);
  }

  async function confirmDelete() {
    if (!confirmId) return;
    try {
      setLoadingRowId(confirmId);
      await Api.delete(`declarations/${confirmId}`);
      addToast({ tone: 'success', message: 'Déclaration supprimée.' });
      setConfirmOpen(false);
      setConfirmId(null);
      await loadDeclarations();
    } catch (e: any) {
      console.error(e);
      addToast({ tone: 'error', message: e.message || 'Suppression impossible.' });
    } finally {
      setLoadingRowId(null);
    }
  }

  function Pager() {
    if (!meta) return null;
    const start = Math.max(1, meta.current_page - 2);
    const end = Math.min(meta.last_page, meta.current_page + 2);
    const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);
    return (
      <div className="flex items-center gap-2 text-sm mt-4">
        <button
          className="px-3 py-1 rounded border disabled:opacity-50"
          onClick={() => setPage(prev => Math.max(1, prev - 1))}
          disabled={meta.current_page <= 1}
        >
          Précédent
        </button>
        {pages.map(p => (
          <button
            key={p}
            className={`px-3 py-1 rounded border ${p === meta.current_page ? 'bg-blue-100 border-blue-300 font-semibold' : ''}`}
            onClick={() => setPage(p)}
          >
            {p}
          </button>
        ))}
        <button
          className="px-3 py-1 rounded border disabled:opacity-50"
          onClick={() => setPage(prev => Math.min(meta.last_page, prev + 1))}
          disabled={meta.current_page >= meta.last_page}
        >
          Suivant
        </button>
      </div>
    );
  }

  const stats = React.useMemo(() => {
    const total = items.length;
    const grouped = items.reduce((acc, item) => {
      acc[item.statut] = (acc[item.statut] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return {
      total,
      validated: grouped.validee || 0,
      pending: (grouped.en_attente || 0) + (grouped.brouillon || 0),
      rejected: grouped.rejetee || 0,
    };
  }, [items]);

  return (
    <div className="space-y-8">
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-500 text-white p-6 shadow-lg">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-wide text-blue-100">Télé-déclaration</p>
            <h1 className="text-3xl font-semibold">Pilotez vos déclarations TVA en toute sérénité</h1>
            <p className="text-sm text-blue-100 mt-1 max-w-2xl">
              Brouillons, soumissions et statuts sont regroupés dans une interface pensée pour le suivi mobile et desktop.
            </p>
          </div>
          {me && (
            <div className="bg-white/10 backdrop-blur rounded-xl px-4 py-3 text-sm">
              <div className="font-semibold">{me.raison_sociale || 'Contribuable connecté'}</div>
              <div className="text-blue-100">NIF : <span className="font-mono">{me.nif || '—'}</span></div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          <div className="rounded-2xl bg-white/15 px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-blue-100">Total déclarations</p>
            <p className="text-2xl font-semibold">{stats.total}</p>
          </div>
          <div className="rounded-2xl bg-white/15 px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-blue-100">En cours</p>
            <p className="text-2xl font-semibold">{stats.pending}</p>
          </div>
          <div className="rounded-2xl bg-white/15 px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-blue-100">Validées</p>
            <p className="text-2xl font-semibold">{stats.validated}</p>
          </div>
          <div className="rounded-2xl bg-white/15 px-4 py-3">
            <p className="text-xs uppercase tracking-wide text-blue-100">Rejetées</p>
            <p className="text-2xl font-semibold">{stats.rejected}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={onSearch}>
            <Section title="Recherche et filtres">
              <p className="text-sm text-gray-500 mb-4">Affinez l’historique de vos déclarations.</p>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-500">Recherche</label>
                  <input
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm shadow-inner focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                    placeholder="Référence, période…"
                    value={q}
                    onChange={e => setQ(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-500">Période (YYYY-MM)</label>
                  <input
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm shadow-inner focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                    placeholder="2025-10"
                    value={periode}
                    onChange={e => setPeriode(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-gray-500">Par page</label>
                  <select
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-sm shadow-inner focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                    value={perPage}
                    onChange={e => setPerPage(Number(e.target.value))}
                  >
                    {[5, 10, 20, 50].map(n => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    className="w-full rounded-xl bg-blue-600 px-3 py-2 text-sm font-semibold text-white shadow hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                    disabled={loading}
                  >
                    Appliquer
                  </button>
                </div>
              </div>
            </Section>
          </form>

          <form onSubmit={edit.id ? saveRow : create}>
            <Section title={edit.id ? 'Modifier la déclaration' : 'Nouvelle déclaration'}>
              <p className="text-sm text-gray-500 mb-4">Renseignez vos montants pour enregistrer un brouillon ou soumettre.</p>
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                Une seule déclaration est autorisée par période. Si une déclaration existe déjà (validée, en attente ou rejetée), ouvrez-la depuis l’historique pour la modifier ou la corriger. Toute nouvelle tentative sur la même période sera refusée automatiquement.
              </div>

              <div className="grid gap-4 lg:grid-cols-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Période de déclaration (AAAA-MM)</label>
                  <input
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    placeholder="2025-10"
                    aria-describedby="help-periode"
                    value={nd.periode_imposition}
                    onChange={e => setNd({ ...nd, periode_imposition: e.target.value })}
                  />
                  <div id="help-periode" className="text-[11px] text-gray-500 mt-1">Mois concerné au format AAAA-MM.</div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Chiffre d'affaires HT</label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    aria-describedby="help-caht"
                    value={nd.chiffre_affaires_ht}
                    onChange={e =>
                      setNd({
                        ...nd,
                        chiffre_affaires_ht: Math.max(0, Number(e.target.value)),
                      })
                    }
                  />
                  <div id="help-caht" className="text-[11px] text-gray-500 mt-1">Montant total hors taxes réalisé.</div>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 flex items-center gap-1">
                    TVA collectée
                    <Tooltip content={<>TVA facturée à vos clients (ventes). Entrez la somme de la période.</>}>
                      <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-gray-200 text-[10px] text-gray-700">i</span>
                    </Tooltip>
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    aria-describedby="help-collectee"
                    value={nd.tva_collectee}
                    onChange={e =>
                      setNd({
                        ...nd,
                        tva_collectee: Math.max(0, Number(e.target.value)),
                      })
                    }
                  />
                  <div id="help-collectee" className="text-[11px] text-gray-500 mt-1">TVA facturée à vos clients.</div>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 flex items-center gap-1">
                    TVA déductible
                    <Tooltip content={<>TVA sur achats déductibles (charges, immobilisations).</>}>
                      <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-gray-200 text-[10px] text-gray-700">i</span>
                    </Tooltip>
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1}
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    aria-describedby="help-deductible"
                    value={nd.tva_deductible}
                    onChange={e =>
                      setNd({
                        ...nd,
                        tva_deductible: Math.max(0, Number(e.target.value)),
                      })
                    }
                  />
                  <div id="help-deductible" className="text-[11px] text-gray-500 mt-1">TVA sur achats déductibles.</div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Date de déclaration</label>
                  <input
                    type="date"
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    aria-describedby="help-date"
                    value={nd.date_declaration}
                    onChange={e => setNd({ ...nd, date_declaration: e.target.value })}
                  />
                  <div id="help-date" className="text-[11px] text-gray-500 mt-1">Date d’enregistrement.</div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Nature d'impôt</label>
                  <select
                    className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    value={nd.nature_impot}
                    onChange={e => setNd({ ...nd, nature_impot: e.target.value })}
                  >
                    <option value="TVA">TVA</option>
                  </select>
                </div>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50/70 px-4 py-4 flex flex-col gap-3 lg:flex-row lg:items-center mt-4">
                <div className="text-sm text-blue-900 flex items-center gap-2 font-medium">
                  TVA nette à payer
                  <Tooltip content={<>Calcul: TVA collectée - TVA déductible, minimum 0.</>}>
                    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white/70 text-[10px] text-blue-700">i</span>
                  </Tooltip>
                </div>
                <div className="text-2xl font-semibold text-blue-900">{tvaNette.toLocaleString()} MGA</div>
                <div className="grow" />
                {!edit.id ? (
                  <button
                    className="rounded-xl bg-yellow-500 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-yellow-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300"
                    disabled={loading}
                  >
                    Enregistrer le brouillon
                  </button>
                ) : (
                  <div className='flex items-center gap-2'>
                    <button
                      disabled={loading}
                      className="px-2 py-1 rounded bg-[var(--primary)] text-[var(--primary-foreground)] disabled:opacity-50 hover:opacity-90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                    >
                      Enregistrer
                    </button>
                    <button
                      onClick={reset}
                      disabled={loading}
                      className="px-2 py-1 border rounded disabled:opacity-50 hover:bg-gray-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                    >
                      Annuler
                    </button>
                  </div>
                )}
              </div>
            </Section>
          </form>

          <Section
            title="Historique des déclarations"
            actions={<span className="text-sm text-gray-500">{items.length} élément{items.length > 1 ? 's' : ''}</span>}
          >
            <div className="overflow-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    <th className="px-4 py-3">Réf</th>
                    <th className="px-4 py-3">Période</th>
                    <th className="px-4 py-3">
                      <span className="inline-flex items-center gap-1">
                        Montant
                        <Tooltip content={<>Montant TVA nette (collectée - déductible).</>}>
                          <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-gray-200 text-[10px] text-gray-700">i</span>
                        </Tooltip>
                      </span>
                    </th>
                    <th className="px-4 py-3">Statut</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingList &&
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={`skd-${i}`} className="border-t">
                        <td className="px-4 py-3">
                          <div className="h-4 w-24 bg-gray-200/80 rounded animate-pulse" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="h-4 w-20 bg-gray-200/80 rounded animate-pulse" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="h-4 w-24 bg-gray-200/80 rounded animate-pulse" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="h-5 w-16 bg-gray-200/80 rounded animate-pulse" />
                        </td>
                        <td className="px-4 py-3">
                          <div className="h-4 w-40 bg-gray-200/80 rounded animate-pulse" />
                        </td>
                      </tr>
                    ))}

                  {!loadingList &&
                    items.map((d, i) => (
                      <tr
                        key={d.id}
                        className="border-t transition-colors hover:bg-blue-50/40 animate-in fade-in-0 slide-in-from-bottom-1"
                        style={{ transitionDelay: `${i * 25}ms` }}
                      >
                        <td className="px-4 py-3 font-medium text-gray-900">{d.ref_declaration}</td>
                        <td className="px-4 py-3 text-gray-700">{d.periode_imposition}</td>
                        <td className="px-4 py-3 text-gray-900 font-semibold">{d.montant_total.toLocaleString()} MGA</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${statusClasses[d.statut] || 'bg-gray-100 text-gray-700 border border-gray-200'}`}>
                            {d.statut}
                          </span>
                          {d.statut === 'rejetee' && (
                            <div className="text-[11px] text-red-700 mt-1 max-w-xs">
                              Cette déclaration a été rejetée. Modifiez les montants via le formulaire ci-dessus, puis utilisez « Réenregistrer et soumettre ».
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 flex flex-wrap gap-2">
                          {d.statut !== 'rejetee' && d.statut !== 'validee' && (
                            <>
                              <button
                                onClick={() => validateDecl(d.id)}
                                disabled={loadingRowId === d.id}
                                className="px-2 py-1 rounded bg-emerald-600 text-white disabled:opacity-50 hover:opacity-90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                              >
                                Soumettre
                              </button>
                              <button
                                onClick={() => {
                                  setEdit({ id: d.id, montant_total: d.montant_total });
                                  setNd(prev => ({
                                    ...prev,
                                    periode_imposition: d.periode_imposition,
                                    chiffre_affaires_ht: d.chiffre_affaires_ht ?? prev.chiffre_affaires_ht,
                                    tva_collectee: d.tva_collectee ?? prev.tva_collectee,
                                    tva_deductible: d.tva_deductible ?? prev.tva_deductible,
                                    date_declaration: d.date_declaration || prev.date_declaration,
                                    nature_impot: d.nature_impot || prev.nature_impot,
                                  }));
                                }}
                                disabled={loadingRowId === d.id}
                                className="px-2 py-1 rounded bg-[var(--accent)] text-[var(--accent-foreground)] disabled:opacity-50 hover:opacity-90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                              >
                                Éditer
                              </button>
                            </>
                          )}

                          {d.statut === 'rejetee' && (
                            <button
                              onClick={() => resubmitRejected(d.id)}
                              disabled={loadingRowId === d.id}
                              className="px-2 py-1 rounded bg-amber-600 text-white disabled:opacity-50 hover:bg-amber-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                            >
                              Réenregistrer et soumettre
                            </button>
                          )}

                          <button
                            onClick={() =>
                              openConfirmDelete(
                                d.id,
                                `${d.ref_declaration} · ${d.periode_imposition}`,
                              )
                            }
                            disabled={loadingRowId === d.id}
                            className="px-2 py-1 rounded bg-[var(--destructive)] text-[var(--destructive-foreground)] disabled:opacity-50 hover:opacity-90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                          >
                            Supprimer
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            <Pager />
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Informations contribuable">
            {me ? (
              <div className="space-y-3 text-sm text-gray-600">
                <div>
                  <p className="text-xs uppercase text-gray-400">Raison sociale</p>
                  <p className="font-semibold text-gray-900">{me.raison_sociale || me.name}</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-gray-400">NIF</p>
                  <p className="font-mono bg-gray-50 px-3 py-1 rounded-lg inline-flex items-center gap-2">
                    {me.nif || '—'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-sm text-gray-500">Chargement des informations contribuable…</div>
            )}
          </Section>

          <Section title="Action requise">
            {rejectedForPeriod ? (
              <div className="text-sm text-red-800 bg-red-50 border border-red-100 rounded-xl p-4 space-y-2">
                <p className="font-semibold">Déclaration rejetée</p>
                <p>
                  La période <span className="font-medium">{rejectedForPeriod.periode_imposition}</span> a été rejetée. Ouvrez la déclaration, corrigez les montants puis utilisez « Réenregistrer et soumettre ».
                </p>
                <p className="text-xs text-red-600">Pensez à vérifier le PDF associé pour les motifs précis.</p>
              </div>
            ) : (
              <div className="text-sm text-gray-600">
                Aucune déclaration rejetée sur la période suivie. Vous êtes à jour !
              </div>
            )}
          </Section>

          <Section title="Conseils rapides">
            <ul className="space-y-3 text-sm text-gray-600">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-blue-500" />
                Utilisez le format <span className="font-mono bg-gray-50 px-1.5 rounded">YYYY-MM</span> pour vos périodes (ex: 2025-10).
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-blue-500" />
                Gardez vos montants TVA cohérents : collectée ≥ déductible pour éviter les rejets.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-blue-500" />
                En cas de brouillon, utilisez le bouton « Soumettre » uniquement lorsque tout est prêt.
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-blue-500" />
                Téléchargez vos PDF pour conserver une trace dans vos dossiers internes.
              </li>
            </ul>
          </Section>
        </div>
      </div>

      <Modal
        open={confirmOpen}
        title="Supprimer la déclaration"
        confirmText="Supprimer"
        destructive
        onCancel={() => setConfirmOpen(false)}
        onConfirm={confirmDelete}
      >
        <div className="space-y-1">
          <div>Confirmez la suppression de la déclaration:</div>
          <div className="font-medium text-gray-900">{confirmLabel}</div>
          <div className="text-xs text-gray-500 mt-2">Cette action est irréversible.</div>
        </div>
      </Modal>
    </div>
  );
}