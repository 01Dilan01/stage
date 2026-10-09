import React, { useEffect, useMemo, useState } from 'react';
import { Api, setToken, getToken, clearToken } from '../../lib/api';

type Contribuable = {
  id: number;
  nif: string;
  nom_ou_raison_sociale: string;
  email: string;
  telephone?: string;
};

type Declaration = {
  id: number;
  ref_declaration: string;
  periode_imposition: string;
  montant_total: number;
  statut: string;
};

type Paiement = {
  id: number;
  ref_paiement: string;
  date_paiement: string;
  montant: number;
  statut: string;
};

type CarteFiscale = {
  id: number;
  num_carte: string;
  contribuable_id: number;
  contribuable?: { id:number; nif:string; nom_ou_raison_sociale:string };
  statut: string;
  date_delivrance: string;
  date_expiration?: string | null;
  mention?: string | null;
};

export default function TVAApp() {
  const [email, setEmail] = useState('admin@dgi.local');
  const [password, setPassword] = useState('admin1234');
  const [authErr, setAuthErr] = useState('');

  const [contribs, setContribs] = useState<Contribuable[]>([]);
  const [decls, setDecls] = useState<Declaration[]>([]);
  const [pays, setPays] = useState<Paiement[]>([]);
  const [cartes, setCartes] = useState<CarteFiscale[]>([]);
  const [metaC, setMetaC] = useState<any>(null);
  const [metaD, setMetaD] = useState<any>(null);
  const [metaP, setMetaP] = useState<any>(null);
  const [metaCF, setMetaCF] = useState<any>(null);
  const [pageC, setPageC] = useState(1);
  const [pageD, setPageD] = useState(1);
  const [pageP, setPageP] = useState(1);
  const [pageCF, setPageCF] = useState(1);
  const [loading, setLoading] = useState(false);
  const [ok, setOk] = useState('');
  const [err, setErr] = useState('');
  const [formErrC, setFormErrC] = useState<Record<string, string[]>>({});
  const [formErrD, setFormErrD] = useState<Record<string, string[]>>({});
  const [formErrP, setFormErrP] = useState<Record<string, string[]>>({});
  const [formErrCF, setFormErrCF] = useState<Record<string, string[]>>({});
  const [formErrR, setFormErrR] = useState<Record<string, string[]>>({});

  // Forms
  const [nc, setNc] = useState({
    nif: '20250001234',
    nom_ou_raison_sociale: 'Société Demo',
    type_contribuable: 'personne_morale',
    email: 'contact@demo.tld',
  });
  const [nd, setNd] = useState({
    contribuable_id: 1,
    periode_imposition: '2025-10',
    montant_total: 1000000,
    date_declaration: '2025-11-01',
    nature_impot: 'TVA',
  });
  const [np, setNp] = useState({
    contribuable_id: 1,
    montant: 1000000,
    date_paiement: '2025-11-06',
    mode_paiement: 'simulateur',
  });
  const [nr, setNr] = useState({
    declaration_id: 1,
    paiement_id: 1,
    montant_associe: 1000000,
  });

  // Inline edit states
  const [editC, setEditC] = useState<{id:number|null; nom?:string; email?:string; telephone?:string}>({id:null});
  const [editD, setEditD] = useState<{id:number|null; montant_total?:number}>({id:null});
  const [editP, setEditP] = useState<{id:number|null; montant?:number; date_paiement?:string}>({id:null});
  const [editCF, setEditCF] = useState<{id:number|null; mention?:string; statut?:string; date_expiration?:string|null}>({id:null});

  // Form carte fiscale
  const [ncf, setNcf] = useState({
    contribuable_id: 1,
    date_delivrance: new Date().toISOString().slice(0,10),
    date_expiration: '',
    statut: 'active',
    mention: '',
  });

  const token = getToken();
  const isAuthed = useMemo(() => !!token, [token]);
  const [roles, setRoles] = useState<string[]>([]);
  const canWrite = useMemo(() => roles.includes('admin') || roles.includes('agent'), [roles]);

  // Query & pagination
  const [q, setQ] = useState('');
  const [perPage, setPerPage] = useState(10);

  // Per-row loading states
  const [loadingContribId, setLoadingContribId] = useState<number|null>(null);
  const [loadingDeclId, setLoadingDeclId] = useState<number|null>(null);
  const [loadingPayId, setLoadingPayId] = useState<number|null>(null);
  const [loadingCarteId, setLoadingCarteId] = useState<number|null>(null);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setAuthErr(''); setErr(''); setOk('');
    try {
      const res = (await Api.post('login', { email, password })) as any;
      setToken(res?.token ?? '');
      window.location.reload();
    } catch (e: any) {
      setAuthErr(e.message || 'Erreur connexion');
    }
  }

  function Err({msgs}:{msgs?:string[]}){
    if (!msgs || !msgs.length) return null;
    return <div className="text-red-600 text-xs mt-1">{msgs[0]}</div>;
  }

  function parseValidation(e:any): Record<string,string[]> {
    const errors = e?.response?.data?.errors || e?.errors || {};
    return typeof errors === 'object' && errors !== null ? errors : {};
  }

  async function createCarteFiscale(e: React.FormEvent) {
    e.preventDefault();
    try {
      setLoading(true); setErr(''); setOk('');
      setFormErrCF({});
      await Api.post('cartes-fiscales', ncf);
      await loadAll();
      setOk('Carte fiscale créée');
    } catch(e:any){ setErr(e.message); setFormErrCF(parseValidation(e)); } finally { setLoading(false); }
  }

  async function saveCarteRow() {
    if (!editCF.id) return;
    try { setLoading(true); setErr(''); setOk(''); setLoadingCarteId(editCF.id);
      await Api.put(`cartes-fiscales/${editCF.id}`, {
        mention: editCF.mention,
        statut: editCF.statut,
        date_expiration: editCF.date_expiration || null,
      });
      setEditCF({id:null});
      await loadAll(); setOk('Carte fiscale mise à jour');
    } catch(e:any){ setErr(e.message);} finally { setLoading(false); setLoadingCarteId(null); }
  }

  async function deleteCarte(id:number) {
    if (!window.confirm('Supprimer cette carte fiscale ?')) return;
    try { setLoading(true); setErr(''); setOk(''); setLoadingCarteId(id);
      await Api.del(`cartes-fiscales/${id}`);
      await loadAll(); setOk('Carte fiscale supprimée');
    } catch(e:any){ setErr(e.message);} finally { setLoading(false); setLoadingCarteId(null); }
  }

  async function saveContribuableRow() {
    if (!editC.id) return;
    try { setLoading(true); setErr(''); setOk(''); setLoadingContribId(editC.id);
      await Api.put(`contribuables/${editC.id}`, {
        nom_ou_raison_sociale: editC.nom,
        email: editC.email,
        telephone: editC.telephone,
      });
      setEditC({id:null});
      await loadAll(); setOk('Contribuable mis à jour');
    } catch(e:any){ setErr(e.message); } finally { setLoading(false); setLoadingContribId(null); }
  }

  async function saveDeclarationRow() {
    if (!editD.id) return;
    try { setLoading(true); setErr(''); setOk(''); setLoadingDeclId(editD.id);
      await Api.put(`declarations/${editD.id}`, { montant_total: editD.montant_total });
      setEditD({id:null});
      await loadAll(); setOk('Déclaration mise à jour');
    } catch(e:any){ setErr(e.message); } finally { setLoading(false); setLoadingDeclId(null); }
  }

  async function savePaiementRow() {
    if (!editP.id) return;
    try { setLoading(true); setErr(''); setOk(''); setLoadingPayId(editP.id);
      await Api.put(`paiements/${editP.id}`, { montant: editP.montant, date_paiement: editP.date_paiement });
      setEditP({id:null});
      await loadAll(); setOk('Paiement mis à jour');
    } catch(e:any){ setErr(e.message); } finally { setLoading(false); setLoadingPayId(null); }
  }

  function Pager({ meta, onChange }:{meta:any; onChange:(p:number)=>void}){
    if (!meta) return null;
    const pages = [] as number[];
    const start = Math.max(1, meta.current_page - 2);
    const end = Math.min(meta.last_page, meta.current_page + 2);
    for(let i=start;i<=end;i++) pages.push(i);
    return (
      <div className="flex items-center gap-2 text-sm mt-2">
        <button disabled={meta.current_page<=1} onClick={()=>onChange(meta.current_page-1)} className="px-2 py-1 border rounded disabled:opacity-50">Prev</button>
        {pages.map(p => (
          <button key={p} onClick={()=>onChange(p)} className={`px-2 py-1 border rounded ${p===meta.current_page?'bg-gray-200':''}`}>{p}</button>
        ))}
        <button disabled={meta.current_page>=meta.last_page} onClick={()=>onChange(meta.current_page+1)} className="px-2 py-1 border rounded disabled:opacity-50">Next</button>
      </div>
    );
  }

  async function createContribuable(e: React.FormEvent) {
    e.preventDefault();
    try {
      setLoading(true); setErr(''); setOk('');
      setFormErrC({});
      await Api.post('contribuables', nc);
      await loadAll();
      setOk('Contribuable créé');
    } catch (e:any) { setErr(e.message); setFormErrC(parseValidation(e)); }
    finally { setLoading(false); }
  }

  async function createDeclaration(e: React.FormEvent) {
    e.preventDefault();
    try {
      setLoading(true); setErr(''); setOk('');
      setFormErrD({});
      await Api.post('declarations', nd);
      await loadAll();
      setOk('Déclaration créée');
    } catch (e:any) { setErr(e.message); setFormErrD(parseValidation(e)); }
    finally { setLoading(false); }
  }

  async function validateDecl(id:number) {
    try { setLoading(true); setErr(''); setOk(''); setLoadingDeclId(id);
      await Api.post(`declarations/${id}/valider`);
      await loadAll();
      setOk('Déclaration validée');
    } catch (e:any) { setErr(e.message); }
    finally { setLoading(false); setLoadingDeclId(null); }
  }

  async function rejectDecl(id:number) {
    try { setLoading(true); setErr(''); setOk(''); setLoadingDeclId(id);
      await Api.post(`declarations/${id}/rejeter`);
      await loadAll();
      setOk('Déclaration rejetée');
    } catch (e:any) { setErr(e.message); }
    finally { setLoading(false); setLoadingDeclId(null); }
  }

  async function createPaiement(e: React.FormEvent) {
    e.preventDefault();
    try {
      setLoading(true); setErr(''); setOk('');
      setFormErrP({});
      await Api.post('paiements', np);
      await loadAll();
      setOk('Paiement créé');
    } catch (e:any) { setErr(e.message); setFormErrP(parseValidation(e)); }
    finally { setLoading(false); }
  }

  async function markPaiementValide(id:number) {
    try { setLoading(true); setErr(''); setOk(''); setLoadingPayId(id);
      await Api.put(`paiements/${id}`, { statut: 'valide' });
      await loadAll();
      setOk('Paiement marqué validé');
    } catch (e:any) { setErr(e.message); }
    finally { setLoading(false); setLoadingPayId(null); }
  }

  async function doRapprochement(e: React.FormEvent) {
    e.preventDefault();
    try {
      setLoading(true); setErr(''); setOk('');
      setFormErrR({});
      await Api.post('rapprochements', nr);
      setOk('Rapprochement effectué');
    } catch (e:any) { setErr(e.message); setFormErrR(parseValidation(e)); }
    finally { setLoading(false); }
  }

  async function deleteContribuable(id:number) {
    if (!window.confirm('Supprimer ce contribuable ?')) return;
    try { setLoading(true); setErr(''); setOk(''); setLoadingContribId(id);
      await Api.del(`contribuables/${id}`);
      await loadAll(); setOk('Contribuable supprimé');
    } catch (e:any) { setErr(e.message); } finally { setLoading(false); setLoadingContribId(null); }
  }

  async function deleteDeclaration(id:number) {
    if (!window.confirm('Supprimer cette déclaration ?')) return;
    try { setLoading(true); setErr(''); setOk(''); setLoadingDeclId(id);
      await Api.del(`declarations/${id}`);
      await loadAll(); setOk('Déclaration supprimée');
    } catch (e:any) { setErr(e.message); } finally { setLoading(false); setLoadingDeclId(null); }
  }

  async function deletePaiement(id:number) {
    if (!window.confirm('Supprimer ce paiement ?')) return;
    try { setLoading(true); setErr(''); setOk(''); setLoadingPayId(id);
      await Api.del(`paiements/${id}`);
      await loadAll(); setOk('Paiement supprimé');
    } catch (e:any) { setErr(e.message); } finally { setLoading(false); setLoadingPayId(null); }
  }

  function logout() {
    clearToken();
    window.location.reload();
  }

  async function loadAll() {
    try {
      setLoading(true); setErr(''); setOk('');
      const [c, d, p, cf] = await Promise.all([
        Api.get('contribuables', { per_page: perPage, q, page: pageC }),
        Api.get('declarations',  { per_page: perPage, q, page: pageD }),
        Api.get('paiements',     { per_page: perPage, q, page: pageP }),
        Api.get('cartes-fiscales', { per_page: perPage, q, page: pageCF }),
      ]);
      setContribs(c.data || c);
      setDecls(d.data || d);
      setPays(p.data || p);
      setCartes(cf.data || cf);
      setMetaC(c.meta || null);
      setMetaD(d.meta || null);
      setMetaP(p.meta || null);
      setMetaCF(cf.meta || null);
    } catch (e:any) {
      console.error(e); setErr(e.message || 'Erreur chargement');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!isAuthed) return;
    (async () => {
      try {
        const me = (await Api.get('me')) as any;
        setRoles(me?.roles || []);
      } catch {}
      await loadAll();
    })();
  }, [isAuthed]);

  async function downloadReceipt(id: number) {
    try {
      setLoading(true);
      const res = (await Api.get(`paiements/${id}/receipt`)) as unknown as Response;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `recu-${id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Portail TVA — Démo Front</h1>

      {!isAuthed ? (
        <form onSubmit={login} className="space-y-3 max-w-sm">
          <div>
            <label className="block text-sm">Email</label>
            <input className="border rounded w-full p-2" value={email} onChange={e=>setEmail(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm">Mot de passe</label>
            <input type="password" className="border rounded w-full p-2" value={password} onChange={e=>setPassword(e.target.value)} />
          </div>
          {authErr && <div className="text-red-600 text-sm">{authErr}</div>}
          <button className="bg-blue-600 text-white px-4 py-2 rounded">Se connecter (API)</button>
        </form>
      ) : (
        <div className="space-y-8">
          {ok && <div className="p-2 bg-emerald-50 border border-emerald-300 text-emerald-800 text-sm">{ok}</div>}
          {err && <div className="p-2 bg-red-50 border border-red-300 text-red-800 text-sm">{err}</div>}
          <div className="flex items-end gap-3">
            <div>
              <label className="block text-xs">Recherche</label>
              <input className="border p-2 rounded" placeholder="q" value={q} onChange={e=>setQ(e.target.value)} />
            </div>
            <div>
              <label className="block text-xs">Par page</label>
              <select className="border p-2 rounded" value={perPage} onChange={e=>setPerPage(Number(e.target.value))}>
                {[5,10,20,50].map(n=> <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <button onClick={loadAll} className="bg-gray-800 text-white px-3 py-2 rounded disabled:opacity-60" disabled={loading}>Appliquer</button>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={loadAll} className="bg-gray-800 text-white px-3 py-1 rounded disabled:opacity-60" disabled={loading}>Rafraîchir</button>
            <button onClick={logout} className="bg-red-600 text-white px-3 py-1 rounded">Se déconnecter</button>
          </div>

          <section>
            <h2 className="font-semibold mb-2">Contribuables</h2>
            {canWrite && (
            <form onSubmit={createContribuable} className="grid md:grid-cols-5 gap-2 mb-3">
              <div>
                <input placeholder="NIF" className="border p-2 rounded w-full" value={nc.nif} onChange={e=>setNc({...nc, nif:e.target.value})} />
                <Err msgs={formErrC.nif} />
              </div>
              <div>
                <input placeholder="Nom/Raison sociale" className="border p-2 rounded w-full" value={nc.nom_ou_raison_sociale} onChange={e=>setNc({...nc, nom_ou_raison_sociale:e.target.value})} />
                <Err msgs={formErrC.nom_ou_raison_sociale} />
              </div>
              <div>
                <select className="border p-2 rounded w-full" value={nc.type_contribuable} onChange={e=>setNc({...nc, type_contribuable:e.target.value})}>
                  <option value="personne_morale">Personne morale</option>
                  <option value="personne_physique">Personne physique</option>
                </select>
                <Err msgs={formErrC.type_contribuable} />
              </div>
              <div>
                <input placeholder="Email" className="border p-2 rounded w-full" value={nc.email} onChange={e=>setNc({...nc, email:e.target.value})} />
                <Err msgs={formErrC.email} />
              </div>
              <div>
                <button className="bg-blue-600 text-white px-3 py-2 rounded w-full" disabled={loading}>Créer</button>
              </div>
            </form>
            )}
            <div className="overflow-auto border rounded">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="text-left p-2">ID</th>
                    <th className="text-left p-2">NIF</th>
                    <th className="text-left p-2">Nom/Raison sociale</th>
                    <th className="text-left p-2">Email</th>
                    <th className="text-left p-2">Téléphone</th>
                  </tr>
                </thead>
                <tbody>
                  {contribs.map(c => (
                    <tr key={c.id} className="border-t">
                      <td className="p-2">{c.id}</td>
                      <td className="p-2">{c.nif}</td>
                      <td className="p-2">
                        {editC.id===c.id ? (
                          <input className="border p-1 rounded w-full" value={editC.nom||''} onChange={e=>setEditC({...editC, nom:e.target.value})} />
                        ) : c.nom_ou_raison_sociale}
                      </td>
                      <td className="p-2">
                        {editC.id===c.id ? (
                          <input className="border p-1 rounded w-full" value={editC.email||''} onChange={e=>setEditC({...editC, email:e.target.value})} />
                        ) : c.email}
                      </td>
                      <td className="p-2 flex gap-2 items-center">
                        {editC.id===c.id ? (
                          <>
                            <input className="border p-1 rounded" value={editC.telephone||''} onChange={e=>setEditC({...editC, telephone:e.target.value})} />
                            <button onClick={saveContribuableRow} disabled={loadingContribId===c.id} className="bg-blue-600 text-white px-2 py-1 rounded disabled:opacity-50">{loadingContribId===c.id?'...':'Enregistrer'}</button>
                            <button onClick={()=>setEditC({id:null})} disabled={loadingContribId===c.id} className="px-2 py-1 border rounded disabled:opacity-50">Annuler</button>
                          </>
                        ) : (
                          <>
                            <span>{c.telephone || ''}</span>
                            {canWrite && <button onClick={()=>setEditC({id:c.id, nom:c.nom_ou_raison_sociale, email:c.email, telephone:c.telephone||''})} disabled={loadingContribId===c.id} className="bg-gray-600 text-white px-2 py-1 rounded disabled:opacity-50">Éditer</button>}
                            {canWrite && <button onClick={()=>deleteContribuable(c.id)} disabled={loadingContribId===c.id} className="bg-red-600 text-white px-2 py-1 rounded disabled:opacity-50">{loadingContribId===c.id?'...':'Supprimer'}</button>}
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pager meta={metaC} onChange={(p)=>{ setPageC(p); loadAll(); }} />
            </div>
          </section>

          <section>
            <h2 className="font-semibold mb-2">Cartes fiscales</h2>
            {canWrite && (
            <form onSubmit={createCarteFiscale} className="grid md:grid-cols-6 gap-2 mb-3">
              <div>
                <input type="number" placeholder="Contribuable ID" className="border p-2 rounded w-full" value={ncf.contribuable_id} onChange={e=>setNcf({...ncf, contribuable_id:Number(e.target.value)})} />
                <Err msgs={formErrCF.contribuable_id} />
              </div>
              <div>
                <input type="date" placeholder="Date délivrance" className="border p-2 rounded w-full" value={ncf.date_delivrance} onChange={e=>setNcf({...ncf, date_delivrance:e.target.value})} />
                <Err msgs={formErrCF.date_delivrance} />
              </div>
              <div>
                <input type="date" placeholder="Date expiration" className="border p-2 rounded w-full" value={ncf.date_expiration} onChange={e=>setNcf({...ncf, date_expiration:e.target.value})} />
                <Err msgs={formErrCF.date_expiration} />
              </div>
              <div>
                <select className="border p-2 rounded w-full" value={ncf.statut} onChange={e=>setNcf({...ncf, statut:e.target.value})}>
                  <option value="active">Active</option>
                  <option value="historique">Historique</option>
                </select>
                <Err msgs={formErrCF.statut} />
              </div>
              <div>
                <input placeholder="Mention" className="border p-2 rounded w-full" value={ncf.mention} onChange={e=>setNcf({...ncf, mention:e.target.value})} />
                <Err msgs={formErrCF.mention} />
              </div>
              <div>
                <button className="bg-blue-600 text-white px-3 py-2 rounded w-full" disabled={loading}>Créer</button>
              </div>
            </form>
            )}
            <div className="overflow-auto border rounded">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="text-left p-2">Numéro</th>
                    <th className="text-left p-2">Contribuable</th>
                    <th className="text-left p-2">Délivrance</th>
                    <th className="text-left p-2">Expiration</th>
                    <th className="text-left p-2">Statut/Mention</th>
                  </tr>
                </thead>
                <tbody>
                  {cartes.map(cf => (
                    <tr key={cf.id} className="border-t">
                      <td className="p-2">{cf.num_carte}</td>
                      <td className="p-2">{cf.contribuable ? `${cf.contribuable.nif} - ${cf.contribuable.nom_ou_raison_sociale}` : cf.contribuable_id}</td>
                      <td className="p-2">{cf.date_delivrance}</td>
                      <td className="p-2">
                        {editCF.id===cf.id ? (
                          <input type="date" className="border p-1 rounded" value={editCF.date_expiration ?? (cf.date_expiration||'')} onChange={e=>setEditCF({...editCF, date_expiration:e.target.value})} />
                        ) : (cf.date_expiration || '')}
                      </td>
                      <td className="p-2 flex gap-2 items-center">
                        {editCF.id===cf.id ? (
                          <>
                            <select className="border p-1 rounded" value={editCF.statut ?? cf.statut} onChange={e=>setEditCF({...editCF, statut:e.target.value})}>
                              <option value="active">Active</option>
                              <option value="historique">Historique</option>
                            </select>
                            <input className="border p-1 rounded" placeholder="Mention" value={editCF.mention ?? (cf.mention||'')} onChange={e=>setEditCF({...editCF, mention:e.target.value})} />
                            <button onClick={saveCarteRow} disabled={loadingCarteId===cf.id} className="bg-blue-600 text-white px-2 py-1 rounded disabled:opacity-50">{loadingCarteId===cf.id?'...':'Enregistrer'}</button>
                            <button onClick={()=>setEditCF({id:null})} disabled={loadingCarteId===cf.id} className="px-2 py-1 border rounded disabled:opacity-50">Annuler</button>
                          </>
                        ) : (
                          <>
                            <span>{cf.statut}</span>
                            <span className="text-gray-500">{cf.mention || ''}</span>
                            {canWrite && <button onClick={()=>setEditCF({id:cf.id, statut:cf.statut, mention:cf.mention||'', date_expiration:cf.date_expiration||''})} disabled={loadingCarteId===cf.id} className="bg-gray-600 text-white px-2 py-1 rounded disabled:opacity-50">Éditer</button>}
                            {canWrite && <button onClick={()=>deleteCarte(cf.id)} disabled={loadingCarteId===cf.id} className="bg-red-600 text-white px-2 py-1 rounded disabled:opacity-50">{loadingCarteId===cf.id?'...':'Supprimer'}</button>}
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pager meta={metaCF} onChange={(p)=>{ setPageCF(p); loadAll(); }} />
            </div>
          </section>

          <section>
            <h2 className="font-semibold mb-2">Rapprochement</h2>
            {canWrite && (
            <form onSubmit={doRapprochement} className="grid md:grid-cols-4 gap-2 max-w-3xl">
              <div>
                <input type="number" placeholder="Déclaration ID" className="border p-2 rounded w-full" value={nr.declaration_id} onChange={e=>setNr({...nr, declaration_id:Number(e.target.value)})} />
                <Err msgs={formErrR.declaration_id} />
              </div>
              <div>
                <input type="number" placeholder="Paiement ID" className="border p-2 rounded w-full" value={nr.paiement_id} onChange={e=>setNr({...nr, paiement_id:Number(e.target.value)})} />
                <Err msgs={formErrR.paiement_id} />
              </div>
              <div>
                <input type="number" placeholder="Montant associé" className="border p-2 rounded w-full" value={nr.montant_associe} onChange={e=>setNr({...nr, montant_associe:Number(e.target.value)})} />
                <Err msgs={formErrR.montant_associe} />
              </div>
              <div>
                <button className="bg-blue-600 text-white px-3 py-2 rounded w-full" disabled={loading}>Associer</button>
              </div>
            </form>
            )}
          </section>

          <section>
            <h2 className="font-semibold mb-2">Déclarations</h2>
            {canWrite && (
            <form onSubmit={createDeclaration} className="grid md:grid-cols-5 gap-2 mb-3">
              <div>
                <input type="number" placeholder="Contribuable ID" className="border p-2 rounded w-full" value={nd.contribuable_id} onChange={e=>setNd({...nd, contribuable_id:Number(e.target.value)})} />
                <Err msgs={formErrD.contribuable_id} />
              </div>
              <div>
                <input placeholder="Période (YYYY-MM)" className="border p-2 rounded w-full" value={nd.periode_imposition} onChange={e=>setNd({...nd, periode_imposition:e.target.value})} />
                <Err msgs={formErrD.periode_imposition} />
              </div>
              <div>
                <input type="number" placeholder="Montant" className="border p-2 rounded w-full" value={nd.montant_total} onChange={e=>setNd({...nd, montant_total:Number(e.target.value)})} />
                <Err msgs={formErrD.montant_total} />
              </div>
              <div>
                <input type="date" placeholder="Date déclaration" className="border p-2 rounded w-full" value={nd.date_declaration} onChange={e=>setNd({...nd, date_declaration:e.target.value})} />
                <Err msgs={formErrD.date_declaration} />
              </div>
              <div>
                <button className="bg-blue-600 text-white px-3 py-2 rounded w-full" disabled={loading}>Créer</button>
              </div>
            </form>
            )}
            <div className="overflow-auto border rounded">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="text-left p-2">Ref</th>
                    <th className="text-left p-2">Période</th>
                    <th className="text-left p-2">Montant</th>
                    <th className="text-left p-2">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {decls.map(d => (
                    <tr key={d.id} className="border-t">
                      <td className="p-2">{d.ref_declaration}</td>
                      <td className="p-2">{d.periode_imposition}</td>
                      <td className="p-2">
                        {editD.id===d.id ? (
                          <input type="number" className="border p-1 rounded" value={editD.montant_total ?? d.montant_total} onChange={e=>setEditD({...editD, montant_total:Number(e.target.value)})} />
                        ) : `${d.montant_total.toLocaleString()} MGA`}
                      </td>
                      <td className="p-2 flex gap-2 items-center">
                        <span>{d.statut}</span>
                        {canWrite && editD.id!==d.id && <>
                          <button onClick={()=>validateDecl(d.id)} disabled={loadingDeclId===d.id} className="bg-emerald-600 text-white px-2 py-1 rounded disabled:opacity-50">Valider</button>
                          <button onClick={()=>rejectDecl(d.id)} disabled={loadingDeclId===d.id} className="bg-amber-600 text-white px-2 py-1 rounded disabled:opacity-50">Rejeter</button>
                          <button onClick={()=>setEditD({id:d.id, montant_total:d.montant_total})} disabled={loadingDeclId===d.id} className="bg-gray-600 text-white px-2 py-1 rounded disabled:opacity-50">Éditer</button>
                          <button onClick={()=>deleteDeclaration(d.id)} disabled={loadingDeclId===d.id} className="bg-red-600 text-white px-2 py-1 rounded disabled:opacity-50">{loadingDeclId===d.id?'...':'Supprimer'}</button>
                        </>}
                        {canWrite && editD.id===d.id && <>
                          <button onClick={saveDeclarationRow} disabled={loadingDeclId===d.id} className="bg-blue-600 text-white px-2 py-1 rounded disabled:opacity-50">{loadingDeclId===d.id?'...':'Enregistrer'}</button>
                          <button onClick={()=>setEditD({id:null})} disabled={loadingDeclId===d.id} className="px-2 py-1 border rounded disabled:opacity-50">Annuler</button>
                        </>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pager meta={metaD} onChange={(p)=>{ setPageD(p); loadAll(); }} />
            </div>
          </section>

          <section>
            <h2 className="font-semibold mb-2">Paiements</h2>
            {canWrite && (
            <form onSubmit={createPaiement} className="grid md:grid-cols-5 gap-2 mb-3">
              <div>
                <input type="number" placeholder="Contribuable ID" className="border p-2 rounded w-full" value={np.contribuable_id} onChange={e=>setNp({...np, contribuable_id:Number(e.target.value)})} />
                <Err msgs={formErrP.contribuable_id} />
              </div>
              <div>
                <input type="date" placeholder="Date" className="border p-2 rounded w-full" value={np.date_paiement} onChange={e=>setNp({...np, date_paiement:e.target.value})} />
                <Err msgs={formErrP.date_paiement} />
              </div>
              <div>
                <input type="number" placeholder="Montant" className="border p-2 rounded w-full" value={np.montant} onChange={e=>setNp({...np, montant:Number(e.target.value)})} />
                <Err msgs={formErrP.montant} />
              </div>
              <div>
                <select className="border p-2 rounded w-full" value={np.mode_paiement} onChange={e=>setNp({...np, mode_paiement:e.target.value})}>
                  <option value="simulateur">Simulateur</option>
                  <option value="virement">Virement</option>
                </select>
                <Err msgs={formErrP.mode_paiement} />
              </div>
              <div>
                <button className="bg-blue-600 text-white px-3 py-2 rounded w-full" disabled={loading}>Créer</button>
              </div>
            </form>
            )}
            <div className="overflow-auto border rounded">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="text-left p-2">Ref</th>
                    <th className="text-left p-2">Date</th>
                    <th className="text-left p-2">Montant</th>
                    <th className="text-left p-2">Statut</th>
                    <th className="text-left p-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pays.map(p => (
                    <tr key={p.id} className="border-t">
                      <td className="p-2">{p.ref_paiement}</td>
                      <td className="p-2">
                        {editP.id===p.id ? (
                          <input type="date" className="border p-1 rounded" value={editP.date_paiement || p.date_paiement} onChange={e=>setEditP({...editP, date_paiement:e.target.value})} />
                        ) : p.date_paiement}
                      </td>
                      <td className="p-2">
                        {editP.id===p.id ? (
                          <input type="number" className="border p-1 rounded" value={editP.montant ?? p.montant} onChange={e=>setEditP({...editP, montant:Number(e.target.value)})} />
                        ) : `${p.montant.toLocaleString()} MGA`}
                      </td>
                      <td className="p-2 flex gap-2 items-center">
                        <span>{p.statut}</span>
                        {canWrite && editP.id!==p.id && <>
                          <button onClick={()=>markPaiementValide(p.id)} disabled={loadingPayId===p.id} className="bg-emerald-600 text-white px-2 py-1 rounded disabled:opacity-50">Marquer validé</button>
                          <button onClick={()=>setEditP({id:p.id, montant:p.montant, date_paiement:p.date_paiement})} disabled={loadingPayId===p.id} className="bg-gray-600 text-white px-2 py-1 rounded disabled:opacity-50">Éditer</button>
                        </>}
                        {canWrite && editP.id===p.id && <>
                          <button onClick={savePaiementRow} disabled={loadingPayId===p.id} className="bg-blue-600 text-white px-2 py-1 rounded disabled:opacity-50">{loadingPayId===p.id?'...':'Enregistrer'}</button>
                          <button onClick={()=>setEditP({id:null})} disabled={loadingPayId===p.id} className="px-2 py-1 border rounded disabled:opacity-50">Annuler</button>
                        </>}
                      </td>
                      <td className="p-2">
                        <button onClick={() => downloadReceipt(p.id)} disabled={loadingPayId===p.id} className="bg-green-600 text-white px-2 py-1 rounded disabled:opacity-50">Reçu PDF</button>
                        {canWrite && <button onClick={()=>deletePaiement(p.id)} disabled={loadingPayId===p.id} className="bg-red-600 text-white px-2 py-1 rounded ml-2 disabled:opacity-50">{loadingPayId===p.id?'...':'Supprimer'}</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pager meta={metaP} onChange={(p)=>{ setPageP(p); loadAll(); }} />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
