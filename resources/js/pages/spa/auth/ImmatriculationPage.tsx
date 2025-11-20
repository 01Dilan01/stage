import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Section from '../ui/Section';
import ToastProvider, { useToast } from '../ui/Toast';
import { Api } from '../../../lib/api';

export default function ImmatriculationPage() {
  const nav = useNavigate();
  const { addToast } = useToast();
  const [form, setForm] = React.useState({
    nom: '',
    type: 'personne_physique',
    regime: '',
    email: '',
    telephone: '',
    adresse: '',
    fokontany: '',
    password: '',
    password_confirmation: '',
  });
  const [loading, setLoading] = React.useState(false);
  const [err, setErr] = React.useState('');
  const [ok, setOk] = React.useState('');

  function onChange<K extends keyof typeof form>(key: K, value: typeof form[K]) {
    setForm(f => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(''); setOk('');
    try {
      setLoading(true);
      await Api.post('client/register', {
        nom_ou_raison_sociale: form.nom,
        type_contribuable: form.type,
        regime_fiscal: form.regime || undefined,
        email: form.email,
        telephone: form.telephone || undefined,
        adresse: form.adresse || undefined,
        fokontany: form.fokontany || undefined,
        password: form.password,
        password_confirmation: form.password_confirmation,
      });
      setOk("Votre demande d'immatriculation a été enregistrée. Elle sera examinée par la DGI.");
      addToast({ tone: 'success', message: "Demande d'immatriculation envoyée." });
      setTimeout(() => nav('/app/login'), 1200);
    } catch (e: any) {
      const m = e?.message || 'Erreur lors de la demande.';
      setErr(m);
      addToast({ tone: 'error', message: m });
    } finally {
      setLoading(false);
    }
  }

  return (
    <ToastProvider>
      <div className="min-h-screen relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B3B64] via-[#0B3B64]/90 to-[#0B3B64]/80" />
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />

        <div className="relative z-10 flex min-h-screen items-center justify-center p-4">
          <div className="w-full max-w-xl">
            <div className="text-center mb-6 text-white animate-in fade-in-0 slide-in-from-top-2">
              <h1 className="text-2xl font-semibold">Demande d'immatriculation</h1>
              <p className="text-sm text-white/80">Créez votre dossier contribuable pour accéder à l'espace client.</p>
            </div>
            <Section>
              <div className="mb-4 text-xs rounded-md bg-blue-50 border border-blue-200 text-blue-900 px-3 py-2">
                <p className="font-semibold mb-1">Comment se déroule l'immatriculation&nbsp;?</p>
                <ol className="list-decimal ml-4 space-y-1">
                  <li>Vous remplissez ce formulaire avec vos informations exactes.</li>
                  <li>Votre demande est examinée et validée par l'administration fiscale.</li>
                  <li>Un <span className="font-medium">NIF</span> vous est attribué et un compte contribuable est créé.</li>
                  <li>Vous pourrez ensuite vous connecter à l'espace client avec votre NIF et votre mot de passe.</li>
                </ol>
              </div>
              <form onSubmit={onSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Nom / Raison sociale</label>
                    <input className="border rounded-md px-3 py-2 w-full" value={form.nom} onChange={e => onChange('nom', e.target.value)} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Type de contribuable</label>
                    <select className="border rounded-md px-3 py-2 w-full" value={form.type} onChange={e => onChange('type', e.target.value as any)}>
                      <option value="personne_physique">Personne physique</option>
                      <option value="personne_morale">Personne morale</option>
                    </select>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
                    <input type="email" className="border rounded-md px-3 py-2 w-full" value={form.email} onChange={e => onChange('email', e.target.value)} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Téléphone</label>
                    <input className="border rounded-md px-3 py-2 w-full" value={form.telephone} onChange={e => onChange('telephone', e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Adresse</label>
                  <input className="border rounded-md px-3 py-2 w-full" value={form.adresse} onChange={e => onChange('adresse', e.target.value)} />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Fokontany</label>
                    <input className="border rounded-md px-3 py-2 w-full" value={form.fokontany} onChange={e => onChange('fokontany', e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Régime fiscal (optionnel)</label>
                    <input className="border rounded-md px-3 py-2 w-full" value={form.regime} onChange={e => onChange('regime', e.target.value)} />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Mot de passe</label>
                    <input type="password" className="border rounded-md px-3 py-2 w-full" value={form.password} onChange={e => onChange('password', e.target.value)} required />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Confirmer le mot de passe</label>
                    <input type="password" className="border rounded-md px-3 py-2 w-full" value={form.password_confirmation} onChange={e => onChange('password_confirmation', e.target.value)} required />
                  </div>
                </div>
                {ok && <div className="text-xs px-2 py-1 rounded bg-emerald-50 border border-emerald-300 text-emerald-800">{ok}</div>}
                {err && <div className="text-xs px-2 py-1 rounded bg-red-50 border border-red-300 text-red-800">{err}</div>}
                <button disabled={loading} className="w-full px-4 py-2.5 rounded-md bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm ring-1 ring-black/5 transition-all duration-200 hover:translate-y-[-1px] hover:shadow-md hover:opacity-95 active:translate-y-0 active:shadow disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300">
                  {loading ? 'Envoi…' : "Envoyer la demande"}
                </button>
                <div className="text-xs text-gray-500 text-center mt-2">
                  Déjà immatriculé ? <Link to="/app/login" className="underline underline-offset-2">Retour à la connexion</Link>
                </div>
              </form>
            </Section>
          </div>
        </div>
      </div>
    </ToastProvider>
  );
}
