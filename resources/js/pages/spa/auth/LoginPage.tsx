import React from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import Section from '../ui/Section';
import { Api, setToken, getToken } from '../../../lib/api';
import ToastProvider, { useToast } from '../ui/Toast';

export default function LoginPage() {
  const nav = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();
  const [nif, setNif] = React.useState('');
  const [password, setPassword] = React.useState('admin1234');
  const [loading, setLoading] = React.useState(false);
  const [err, setErr] = React.useState('');
  const [showPwd, setShowPwd] = React.useState(false);
  const [touched, setTouched] = React.useState<{ email: boolean; password: boolean }>({ email: false, password: false });
  const [fieldErr, setFieldErr] = React.useState<{ email?: string; password?: string }>({});
  const [capsOn, setCapsOn] = React.useState(false);
  const [hasLogo, setHasLogo] = React.useState(true);

  React.useEffect(() => {
    const t = getToken();
    if (t) nav('/app/dashboard', { replace: true });
  }, [nav]);

  React.useEffect(() => {
    const st: any = location.state;
    if (st?.loggedOut) {
      addToast({ tone: 'info', message: 'Vous avez été déconnecté.' });
    }
  }, [location.state, addToast]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      setLoading(true); setErr('');
      // Basic validations
      const nextErr: { email?: string; password?: string } = {};
      if (!nif) nextErr.email = 'NIF requis.';
      if (!password) nextErr.password = 'Mot de passe requis.';
      else if (password.length < 6) nextErr.password = 'Minimum 6 caractères.';
      setFieldErr(nextErr);
      setTouched({ email: true, password: true });
      if (Object.keys(nextErr).length) { setLoading(false); return; }
      const res: any = await Api.post('client/login', { nif, password });
      setToken(res.token);
      addToast({ tone: 'success', message: 'Connexion réussie.' });
      nav('/app/dashboard', { replace: true });
    } catch (e: any) {
      const m = e?.message || 'Identifiants invalides';
      setErr(m);
      addToast({ tone: 'error', message: m });
    } finally { setLoading(false); }
  }

  return (
    <ToastProvider>
      <div className="min-h-screen relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B3B64] via-[#0B3B64]/90 to-[#0B3B64]/80" />
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: 'radial-gradient(white 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }} />

        <div className="relative z-10 flex min-h-screen items-center justify-center p-4">
          <div className="w-full max-w-md">
            <div className="text-center mb-6 animate-in fade-in-0 slide-in-from-top-2">
              <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-white/10 text-white mb-2 ring-1 ring-white/20 shadow-sm overflow-hidden">
                {hasLogo ? (
                  <img src="/images/dgi-logo.svg" alt="DGI" className="h-7 w-7" onError={() => setHasLogo(false)} />
                ) : (
                  <svg viewBox="0 0 48 48" className="h-7 w-7" aria-hidden="true">
                    <defs>
                      <linearGradient id="dgiGrad" x1="0" x2="1">
                        <stop offset="0%" stopColor="#A7C5EB" />
                        <stop offset="100%" stopColor="#ffffff" />
                      </linearGradient>
                    </defs>
                    <circle cx="24" cy="24" r="22" fill="url(#dgiGrad)" fillOpacity="0.9" />
                    <text x="24" y="29" textAnchor="middle" fill="#0B3B64" fontSize="14" fontWeight="700">DGI</text>
                  </svg>
                )}
              </div>
              <h1 className="text-2xl font-semibold text-white">Connexion au Portail</h1>
              <p className="text-sm text-white/80">Accédez à votre espace sécurisé.</p>
            </div>

            <div className="rounded-xl bg-white shadow-xl ring-1 ring-black/5 animate-in fade-in-0 slide-in-from-bottom-2">
              <div className="p-6">
                <div className="mb-4 text-xs rounded-md bg-blue-50 border border-blue-200 text-blue-900 px-3 py-2 animate-in fade-in-0 slide-in-from-top-1">
                  <p className="font-semibold mb-1">Connexion contribuable</p>
                  <p className="mb-1">Utilisez votre <span className="font-medium">NIF</span> et le mot de passe défini lors de votre immatriculation pour accéder à votre espace.</p>
                  <p>Si vous ne disposez pas encore de NIF, vous pouvez effectuer une <span className="font-medium">demande d'immatriculation</span> en ligne.</p>
                </div>
                <form onSubmit={onSubmit} className="space-y-4">
                  <div className="animate-in fade-in-0 slide-in-from-bottom-1" style={{ transitionDelay: '40ms' }}>
                    <label className="block text-xs font-medium text-gray-700 mb-1">NIF</label>
                    <input
                      type="text"
                      className={`w-full border rounded-md px-3 py-2 text-[15px] placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 transition-shadow shadow-sm hover:shadow ${touched.email && fieldErr.email ? 'border-red-300' : ''}`}
                      value={nif}
                      onChange={e => { setNif(e.target.value); if (touched.email) {
                        setFieldErr(prev => ({ ...prev, email: !e.target.value ? 'NIF requis.' : undefined }));
                      }}}
                      placeholder="ex: 2025XXXXXXX"
                      autoComplete="username"
                      onBlur={() => { setTouched(t => ({ ...t, email: true })); setFieldErr(prev => ({ ...prev, email: !nif ? 'NIF requis.' : undefined })); }}
                    />
                    {touched.email && fieldErr.email && (
                      <p className="mt-1 text-xs text-red-600">{fieldErr.email}</p>
                    )}
                  </div>
                  <div className="animate-in fade-in-0 slide-in-from-bottom-1" style={{ transitionDelay: '80ms' }}>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Mot de passe</label>
                    <div className="relative">
                      <input
                        type={showPwd ? 'text' : 'password'}
                        className={`w-full border rounded-md pr-10 px-3 py-2 text-[15px] placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 transition-shadow shadow-sm hover:shadow ${touched.password && fieldErr.password ? 'border-red-300' : ''}`}
                        value={password}
                        onChange={e => { setPassword(e.target.value); if (touched.password) {
                          setFieldErr(prev => ({ ...prev, password: !e.target.value ? 'Mot de passe requis.' : (e.target.value.length < 6 ? 'Minimum 6 caractères.' : undefined) }));
                        }}}
                        placeholder="Votre mot de passe"
                        autoComplete="current-password"
                        onKeyUp={(e) => setCapsOn(e.getModifierState && e.getModifierState('CapsLock'))}
                        onBlur={() => { setTouched(t => ({ ...t, password: true })); setFieldErr(prev => ({ ...prev, password: !password ? 'Mot de passe requis.' : (password.length < 6 ? 'Minimum 6 caractères.' : undefined) })); }}
                      />
                      <button type="button" onClick={() => setShowPwd(s => !s)} aria-label={showPwd ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} className="absolute inset-y-0 right-0 px-3 text-gray-500 hover:text-gray-700">
                        {showPwd ? (
                          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 2l20 20"/><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20C7 20 2.73 16.11 1 12c.46-1.06 1.1-2.06 1.88-2.94M9.9 4.24A10.94 10.94 0 0 1 12 4c5 0 9.27 3.89 11 8-."></path></svg>
                        ) : (
                          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>
                        )}
                      </button>
                    </div>
                    {touched.password && fieldErr.password && (
                      <p className="mt-1 text-xs text-red-600">{fieldErr.password}</p>
                    )}
                    {!fieldErr.password && capsOn && (
                      <p className="mt-1 text-xs text-amber-600">Caps Lock activé</p>
                    )}
                  </div>

                  {err && (
                    <div className="animate-in fade-in-0 slide-in-from-bottom-1 text-xs px-3 py-2 rounded-md bg-red-50 border border-red-200 text-red-700" style={{ transitionDelay: '120ms' }}>
                      {err}
                    </div>
                  )}

                  <button
                    disabled={loading}
                    className="w-full px-4 py-2.5 rounded-md bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm ring-1 ring-black/5 transition-all duration-200 hover:translate-y-[-1px] hover:shadow-md hover:opacity-95 active:translate-y-0 active:shadow disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                    style={{ transitionDelay: '140ms' }}
                  >
                    {loading ? 'Connexion…' : 'Se connecter'}
                  </button>
                  <div className="mt-3 flex items-center justify-between text-xs text-gray-500" style={{ transitionDelay: '150ms' }}>
                    <span>
                      Nouveau contribuable ?{' '}
                      <Link to="/app/immatriculation" className="underline underline-offset-2 hover:text-gray-700 transition-colors">
                        S'enregistrer
                      </Link>
                    </span>
                    <a href="/app/forgot-password" className="hover:text-gray-700 underline underline-offset-2 transition-colors">Mot de passe oublié ?</a>
                  </div>
                </form>
              </div>
            </div>

            <div className="mt-6 text-center text-white/80 text-xs animate-in fade-in-0 slide-in-from-bottom-2" style={{ transitionDelay: '160ms' }}>
              Direction Générale des Impôts — Ministère de l’Économie et des Finances
            </div>
          </div>
        </div>
      </div>
    </ToastProvider>
  );
}
