import React from 'react';
import { Api } from '../../../lib/api';

type Contribuable = {
  id: number;
  nif: string;
  nom_ou_raison_sociale: string;
  email: string;
  telephone?: string | null;
};

type Meta = {
  current_page: number;
  last_page: number;
};

export default function ContribuablesPage() {
  const [items, setItems] = React.useState<Contribuable[]>([]);
  const [meta, setMeta] = React.useState<Meta | null>(null);
  const [q, setQ] = React.useState('');
  const [perPage, setPerPage] = React.useState(10);
  const [page, setPage] = React.useState(1);
  const [loading, setLoading] = React.useState(false);
  const [ok, setOk] = React.useState('');
  const [err, setErr] = React.useState('');

  const [nc, setNc] = React.useState({
    nif: '20250000001',
    nom_ou_raison_sociale: '',
    type_contribuable: 'personne_morale',
    email: '',
    telephone: '',
  });

  const [edit, setEdit] = React.useState<{ id: number | null; nom?: string; email?: string; telephone?: string | null }>({ id: null });
  const [loadingRowId, setLoadingRowId] = React.useState<number | null>(null);

  async function load() {
    try {
      setLoading(true); setOk(''); setErr('');
      const res = await Api.get('contribuables', { per_page: perPage, q, page });
      setItems(res.data || res);
      setMeta({
        current_page: res?.meta?.current_page ?? 1,
        last_page: res?.meta?.last_page ?? 1,
      });
    } catch (e: any) { setErr(e.message || 'Erreur'); }
    finally { setLoading(false); }
  }

  React.useEffect(() => { load(); }, [page, perPage]);

  function Pager() {
    if (!meta) return null;
    const start = Math.max(1, meta.current_page - 2);
    const end = Math.min(meta.last_page, meta.current_page + 2);
    const pages = Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i);
    return (
      <div className="flex items-center gap-2 text-sm mt-2">
        <button disabled={meta.current_page <= 1} className="px-2 py-1 border rounded disabled:opacity-50" onClick={() => setPage(meta.current_page - 1)}>Prev</button>
        {pages.map(p => (
          <button key={p} className={`px-2 py-1 border rounded ${p === meta.current_page ? 'bg-[var(--muted)]' : ''}`} onClick={() => setPage(p)}>{p}</button>
        ))}
        <button disabled={meta.current_page >= meta.last_page} className="px-2 py-1 border rounded disabled:opacity-50" onClick={() => setPage(meta.current_page + 1)}>Next</button>
      </div>
    );
  }

  async function onSearch(e: React.FormEvent) { e.preventDefault(); setPage(1); await load(); }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    try {
      setLoading(true); setErr(''); setOk('');
      await Api.post('contribuables', nc);
      setNc({ ...nc, nom_ou_raison_sociale: '', email: '', telephone: '' });
      await load();
      setOk('Contribuable créé');
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); }
  }

  async function saveRow() {
    if (!edit.id) return;
    try {
      setLoading(true); setErr(''); setOk(''); setLoadingRowId(edit.id);
      await Api.put(`contribuables/${edit.id}`, {
        nom_ou_raison_sociale: edit.nom,
        email: edit.email,
        telephone: edit.telephone || null,
      });
      setEdit({ id: null });
      await load(); setOk('Contribuable mis à jour');
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); setLoadingRowId(null); }
  }

  async function remove(id: number) {
    if (!window.confirm('Supprimer ce contribuable ?')) return;
    try {
      setLoading(true); setErr(''); setOk(''); setLoadingRowId(id);
      await Api.del(`contribuables/${id}`);
      await load(); setOk('Contribuable supprimé');
    } catch (e: any) { setErr(e.message); } finally { setLoading(false); setLoadingRowId(null); }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-end gap-3">
        <form onSubmit={onSearch} className="flex items-end gap-2">
          <div>
            <label className="block text-xs">Recherche</label>
            <input className="border rounded p-2" placeholder="q" value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs">Par page</label>
            <select className="border rounded p-2" value={perPage} onChange={e => setPerPage(Number(e.target.value))}>
              {[5, 10, 20, 50].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <button className="px-3 py-2 rounded bg-[var(--primary)] text-[var(--primary-foreground)]" disabled={loading}>Appliquer</button>
        </form>
        {ok && <div className="text-xs px-2 py-1 rounded bg-emerald-50 border border-emerald-300 text-emerald-800">{ok}</div>}
        {err && <div className="text-xs px-2 py-1 rounded bg-red-50 border border-red-300 text-red-800">{err}</div>}
      </div>

      <form onSubmit={create} className="grid sm:grid-cols-5 gap-2">
        <input className="border rounded p-2" placeholder="NIF" value={nc.nif} onChange={e => setNc({ ...nc, nif: e.target.value })} />
        <input className="border rounded p-2" placeholder="Nom/Raison sociale" value={nc.nom_ou_raison_sociale} onChange={e => setNc({ ...nc, nom_ou_raison_sociale: e.target.value })} />
        <select className="border rounded p-2" value={nc.type_contribuable} onChange={e => setNc({ ...nc, type_contribuable: e.target.value })}>
          <option value="personne_morale">Personne morale</option>
          <option value="personne_physique">Personne physique</option>
        </select>
        <input className="border rounded p-2" placeholder="Email" value={nc.email} onChange={e => setNc({ ...nc, email: e.target.value })} />
        <button className="px-3 py-2 rounded bg-[var(--secondary)] text-[var(--secondary-foreground)]" disabled={loading}>Créer</button>
      </form>

      <div className="overflow-auto border rounded">
        <table className="min-w-full text-sm">
          <thead className="bg-[var(--muted)]">
            <tr>
              <th className="text-left p-2">ID</th>
              <th className="text-left p-2">NIF</th>
              <th className="text-left p-2">Nom/Raison sociale</th>
              <th className="text-left p-2">Email</th>
              <th className="text-left p-2">Téléphone</th>
              <th className="text-left p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="p-2">{c.id}</td>
                <td className="p-2">{c.nif}</td>
                <td className="p-2">
                  {edit.id === c.id ? (
                    <input className="border p-1 rounded w-full" value={edit.nom ?? c.nom_ou_raison_sociale} onChange={e => setEdit({ ...edit, nom: e.target.value })} />
                  ) : c.nom_ou_raison_sociale}
                </td>
                <td className="p-2">
                  {edit.id === c.id ? (
                    <input className="border p-1 rounded w-full" value={edit.email ?? c.email} onChange={e => setEdit({ ...edit, email: e.target.value })} />
                  ) : c.email}
                </td>
                <td className="p-2">
                  {edit.id === c.id ? (
                    <input className="border p-1 rounded" value={edit.telephone ?? (c.telephone || '')} onChange={e => setEdit({ ...edit, telephone: e.target.value })} />
                  ) : (c.telephone || '')}
                </td>
                <td className="p-2 flex items-center gap-2">
                  {edit.id === c.id ? (
                    <>
                      <button onClick={saveRow} disabled={loadingRowId === c.id} className="px-2 py-1 rounded bg-[var(--primary)] text-[var(--primary-foreground)] disabled:opacity-50">{loadingRowId === c.id ? '...' : 'Enregistrer'}</button>
                      <button onClick={() => setEdit({ id: null })} disabled={loadingRowId === c.id} className="px-2 py-1 border rounded disabled:opacity-50">Annuler</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => setEdit({ id: c.id, nom: c.nom_ou_raison_sociale, email: c.email, telephone: c.telephone || '' })} disabled={loadingRowId === c.id} className="px-2 py-1 rounded bg-[var(--accent)] text-[var(--accent-foreground)] disabled:opacity-50">Éditer</button>
                      <button onClick={() => remove(c.id)} disabled={loadingRowId === c.id} className="px-2 py-1 rounded bg-[var(--destructive)] text-[var(--destructive-foreground)] disabled:opacity-50">{loadingRowId === c.id ? '...' : 'Supprimer'}</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager />
    </div>
  );
}
