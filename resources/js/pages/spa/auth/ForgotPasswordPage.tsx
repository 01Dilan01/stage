import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Section from '../ui/Section';
import { Api } from '../../../lib/api';
import ToastProvider, { useToast } from '../ui/Toast';

export default function ForgotPasswordPage() {
  const nav = useNavigate();
  const { addToast } = useToast();
  const [email, setEmail] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [touched, setTouched] = React.useState(false);
  const [err, setErr] = React.useState<string | undefined>(undefined);
  const [step, setStep] = React.useState<1 | 2>(1);
  const [password, setPassword] = React.useState('');
  const [passwordConf, setPasswordConf] = React.useState('');
  const [pwdErr, setPwdErr] = React.useState<string | undefined>(undefined);

  function validateEmail(v: string) {
    if (!v) return 'Email requis.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Format email invalide.';
    return undefined;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step === 1) {
      const fe = validateEmail(email);
      setErr(fe); setTouched(true);
      if (fe) return;
      try {
        setLoading(true);
        await Api.post('client/forgot-password-start', { email });
        addToast({ tone: 'success', message: 'Compte trouvé. Vous pouvez choisir un nouveau mot de passe.' });
        setStep(2);
      } catch (e: any) {
        const m = e?.message || 'Impossible de vérifier cet email.';
        addToast({ tone: 'error', message: m });
        setErr(m);
      } finally {
        setLoading(false);
      }
    } else {
      // step 2: nouveau mot de passe
      if (!password || password.length < 6) {
        setPwdErr('Mot de passe : minimum 6 caractères.');
        return;
      }
      if (password !== passwordConf) {
        setPwdErr('La confirmation ne correspond pas.');
        return;
      }
      setPwdErr(undefined);
      try {
        setLoading(true);
        await Api.post('client/reset-password', {
          email,
          password,
          password_confirmation: passwordConf,
        });
        addToast({ tone: 'success', message: 'Mot de passe mis à jour. Vous pouvez vous connecter.' });
        nav('/app/login');
      } catch (e: any) {
        const m = e?.message || 'Impossible de mettre à jour le mot de passe.';
        addToast({ tone: 'error', message: m });
        setPwdErr(m);
      } finally {
        setLoading(false);
      }
    }
  }

  return (
    <ToastProvider>
      <div className="min-h-screen relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B3B64] via-[#0B3B64]/90 to-[#0B3B64]/80" />
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        <div className="relative z-10 flex min-h-screen items-center justify-center p-4">
          <div className="w-full max-w-md">
            <div className="text-center mb-6 animate-in fade-in-0 slide-in-from-top-2">
              <h1 className="text-2xl font-semibold text-white">Mot de passe oublié</h1>
              <p className="text-sm text-white/80">
                {step === 1
                  ? 'Entrez l\'email associé à votre compte contribuable.'
                  : 'Choisissez un nouveau mot de passe pour votre compte.'}
              </p>
            </div>
            <div className="rounded-xl bg-white shadow-xl ring-1 ring-black/5 animate-in fade-in-0 slide-in-from-bottom-2">
              <div className="p-6">
                <form onSubmit={onSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Email du compte</label>
                    <input
                      type="email"
                      className={`w-full border rounded-md px-3 py-2 text-[15px] placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 ${touched && err ? 'border-red-300' : ''}`}
                      value={email}
                      onChange={e => { setEmail(e.target.value); if (touched) setErr(validateEmail(e.target.value)); }}
                      onBlur={() => { setTouched(true); setErr(validateEmail(email)); }}
                      placeholder="ex: votrenom@domaine.tld"
                      autoComplete="username"
                      disabled={step === 2}
                    />
                    {touched && err && <p className="mt-1 text-xs text-red-600">{err}</p>}
                  </div>
                  {step === 2 && (
                    <>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Nouveau mot de passe</label>
                        <input
                          type="password"
                          className="w-full border rounded-md px-3 py-2 text-[15px] placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          autoComplete="new-password"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">Confirmer le mot de passe</label>
                        <input
                          type="password"
                          className="w-full border rounded-md px-3 py-2 text-[15px] placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                          value={passwordConf}
                          onChange={e => setPasswordConf(e.target.value)}
                          autoComplete="new-password"
                        />
                      </div>
                      {pwdErr && <p className="mt-1 text-xs text-red-600">{pwdErr}</p>}
                    </>
                  )}
                  <button disabled={loading} className="w-full px-4 py-2.5 rounded-md bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm ring-1 ring-black/5 transition-all duration-200 hover:translate-y-[-1px] hover:shadow-md hover:opacity-95 active:translate-y-0 active:shadow disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300">
                    {loading ? 'Envoi…' : step === 1 ? 'Continuer' : 'Mettre à jour le mot de passe'}
                  </button>
                  <div className="text-right">
                    <Link to="/app/login" className="text-xs text-gray-500 hover:text-gray-700 underline underline-offset-2">Retour à la connexion</Link>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToastProvider>
  );
}
