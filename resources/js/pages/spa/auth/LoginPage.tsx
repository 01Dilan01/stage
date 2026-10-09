import React, { useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Api, setToken, getToken } from '../../../lib/api';
import ToastProvider, { useToast } from '../ui/Toast';

export default function LoginPage() {
  const nav = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();
  const [nif, setNif] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [err, setErr] = React.useState('');
  const [showPwd, setShowPwd] = React.useState(false);
  const [touched, setTouched] = React.useState<{ email: boolean; password: boolean }>({ email: false, password: false });
  const [fieldErr, setFieldErr] = React.useState<{ email?: string; password?: string }>({});
  const [capsOn, setCapsOn] = React.useState(false);
  const [hasLogo, setHasLogo] = React.useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particles: any[] = [];

  React.useEffect(() => {
    const t = getToken();
    if (t) nav('/app/dashboard', { replace: true });
  }, [nav]);

  React.useEffect(() => {
    const st: any = location.state;
    if (st?.loggedOut) addToast({ tone: 'info', message: 'Vous avez été déconnecté.' });
  }, [location.state, addToast]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      setLoading(true); setErr('');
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

  // --- PARTICLES ANIMATION ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width = window.innerWidth;
    const h = canvas.height = window.innerHeight;

    const particleCount = 60;
    particles.length = 0;

    const renderFrame = (context: CanvasRenderingContext2D) => {
      context.clearRect(0, 0, w, h);
      context.fillStyle = 'rgba(255,255,255,0.7)';

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        context.beginPath();
        context.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        context.fill();
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            context.strokeStyle = `rgba(255,255,255,${1 - dist / 100})`;
            context.lineWidth = 0.5;
            context.beginPath();
            context.moveTo(particles[i].x, particles[i].y);
            context.lineTo(particles[j].x, particles[j].y);
            context.stroke();
          }
        }
      }
    };

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 2 + 1,
      });
    }

    let animationFrame: number;

    function draw() {
      if (!ctx) return;
      renderFrame(ctx);

      animationFrame = requestAnimationFrame(draw);
    }

    draw();
    return () => cancelAnimationFrame(animationFrame);
  }, []);

  return (
    <ToastProvider>
      <div className="min-h-screen relative overflow-hidden bg-gradient-to-tr from-[#0B3B64] via-[#1F4E7A] to-[#0B3B64]">
        {/* Animated canvas particles */}
        <canvas ref={canvasRef} className="absolute inset-0 z-0" />

        <div className="relative z-10 flex min-h-screen items-center justify-center p-4">
          <div className="w-full max-w-md">
            {/* Header */}
            <div className="text-center mb-6 animate-in fade-in-0 slide-in-from-top-2">
              <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-white/10 text-white mb-3 ring-1 ring-white/20 shadow-lg hover:scale-110 transition-transform duration-500">
                {hasLogo ? (
                  <img src="/logo.svg" alt="DGI" className="h-8 w-8" onError={() => setHasLogo(false)} />
                ) : (
                  <svg viewBox="0 0 48 48" className="h-8 w-8" aria-hidden="true">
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
              <h1 className="text-3xl font-extrabold text-white drop-shadow-lg">Connexion au Portail</h1>
              <p className="text-sm text-white/80 mt-1">Accédez à votre espace sécurisé.</p>
            </div>

            {/* Glassmorphic form card */}
            <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-xl animate-in fade-in-0 slide-in-from-bottom-2 hover:shadow-2xl hover:scale-[1.02] transition-transform duration-500">
              <div className="p-6 sm:p-8 space-y-5">
                {/* Info box */}
                <div className="text-xs rounded-lg bg-white/10 border border-white/20 text-white/90 px-4 py-3">
                  <p className="font-semibold mb-1">Connexion contribuable</p>
                  <p className="mb-1">Utilisez votre <span className="font-medium">NIF</span> et le mot de passe défini lors de votre immatriculation.</p>
                  <p>Si vous ne disposez pas encore de NIF, vous pouvez effectuer une <span className="font-medium">demande d'immatriculation</span> en ligne.</p>
                </div>

                {/* Form */}
                <form onSubmit={onSubmit} className="space-y-4">
                  {/* NIF */}
                  <div>
                    <label className="block text-xs font-semibold text-white/90 mb-1">NIF</label>
                    <input
                      type="text"
                      className={`w-full border rounded-lg px-3 py-2 text-sm placeholder:text-white/60 bg-white/10 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 shadow-md hover:shadow-lg ${touched.email && fieldErr.email ? 'border-red-400' : 'border-white/30'}`}
                      value={nif}
                      onChange={e => { setNif(e.target.value); if (touched.email) setFieldErr(prev => ({ ...prev, email: !e.target.value ? 'NIF requis.' : undefined })); }}
                      placeholder="ex: 2025XXXXXXX"
                      autoComplete="username"
                      onBlur={() => { setTouched(t => ({ ...t, email: true })); setFieldErr(prev => ({ ...prev, email: !nif ? 'NIF requis.' : undefined })); }}
                    />
                    {touched.email && fieldErr.email && <p className="mt-1 text-xs text-red-400">{fieldErr.email}</p>}
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-xs font-semibold text-white/90 mb-1">Mot de passe</label>
                    <div className="relative">
                      <input
                        type={showPwd ? 'text' : 'password'}
                        className={`w-full border rounded-lg pr-10 px-3 py-2 text-sm placeholder:text-white/60 bg-white/10 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 shadow-md hover:shadow-lg ${touched.password && fieldErr.password ? 'border-red-400' : 'border-white/30'}`}
                        value={password}
                        onChange={e => { setPassword(e.target.value); if (touched.password) setFieldErr(prev => ({ ...prev, password: !e.target.value ? 'Mot de passe requis.' : (e.target.value.length < 6 ? 'Minimum 6 caractères.' : undefined) })); }}
                        placeholder="Votre mot de passe"
                        autoComplete="current-password"
                        onKeyUp={(e) => setCapsOn(e.getModifierState && e.getModifierState('CapsLock'))}
                        onBlur={() => { setTouched(t => ({ ...t, password: true })); setFieldErr(prev => ({ ...prev, password: !password ? 'Mot de passe requis.' : (password.length < 6 ? 'Minimum 6 caractères.' : undefined) })); }}
                      />
                      <button type="button" onClick={() => setShowPwd(s => !s)} aria-label={showPwd ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} className="absolute inset-y-0 right-0 px-3 text-white/70 hover:text-white transition-colors">
                        {showPwd ? (
                          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 2l20 20"/><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20C7 20 2.73 16.11 1 12c.46-1.06 1.1-2.06 1.88-2.94M9.9 4.24A10.94 10.94 0 0 1 12 4c5 0 9.27 3.89 11 8-."></path></svg>
                        ) : (
                          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>
                        )}
                      </button>
                    </div>
                    {touched.password && fieldErr.password && <p className="mt-1 text-xs text-red-400">{fieldErr.password}</p>}
                    {!fieldErr.password && capsOn && <p className="mt-1 text-xs text-amber-300">Caps Lock activé</p>}
                  </div>

                  {err && <div className="text-xs px-3 py-2 rounded-md bg-red-50/30 border border-red-400 text-red-200 shadow-sm">{err}</div>}

                  {/* Submit button */}
                  <button
                    disabled={loading}
                    className="w-full px-4 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 text-white shadow-xl transition-transform duration-300 hover:scale-105 hover:shadow-2xl active:scale-100 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  >
                    {loading ? 'Connexion…' : 'Se connecter'}
                  </button>

                  {/* Links */}
                  <div className="mt-3 flex flex-col sm:flex-row items-center justify-between text-xs text-white/80 gap-2">
                    <span>
                      Nouveau contribuable ?{' '}
                      <Link to="/app/immatriculation" className="underline underline-offset-2 hover:text-white transition-colors">
                        S'enregistrer
                      </Link>
                    </span>
                    <Link to="/app/forgot-password" className="underline underline-offset-2 hover:text-white transition-colors">Mot de passe oublié ?</Link>
                  </div>
                </form>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-6 text-center text-white/50 text-xs">
              Direction Générale des Impôts — Ministère de l’Économie et des Finances
            </div>
          </div>
        </div>
      </div>
    </ToastProvider>
  );
}
