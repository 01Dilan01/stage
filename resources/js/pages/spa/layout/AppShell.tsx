import React from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Api, setToken, getToken, clearToken } from '../../../lib/api';
import Footer from '../ui/Footer';
import ToastProvider from '../ui/Toast';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = React.useState('admin@dgi.local');
  const [password, setPassword] = React.useState('admin1234');
  const [authErr, setAuthErr] = React.useState('');
  const [authOk, setAuthOk] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [token, setTok] = React.useState<string>(getToken());
  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-md text-sm font-medium ${isActive ? 'bg-white/10 text-white' : 'text-white/80 hover:text-white hover:bg-white/10'}`;

  return (
    <ToastProvider>
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-20 bg-[#0B3B64] text-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/app" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-white/20" />
              <div className="hidden sm:block">
                <div className="text-sm leading-4">PORTAL.IMPOTS.MG</div>
                <div className="text-[10px] opacity-80 -mt-0.5">Direction Générale des Impôts</div>
              </div>
            </Link>
            <nav className="hidden md:flex items-center gap-1">
              <NavLink to="/app/dashboard" className={linkCls}>Tableau de Bord</NavLink>
              <NavLink to="/app/declarations" className={linkCls}>Télédéclaration</NavLink>
              <NavLink to="/app/paiements" className={linkCls}>Paiement</NavLink>
              <NavLink to="/app/consultation" className={linkCls}>Consultation</NavLink>
              <NavLink to="/app/cartes" className={linkCls}>Carte Fiscale</NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            {token ? (
              <>
                <span className="hidden sm:inline text-xs bg-white/10 px-2 py-1 rounded">Connecté</span>
                <button
                  onClick={() => { clearToken(); setTok(''); setAuthOk('Déconnecté'); navigate('/app/login', { replace: true, state: { loggedOut: true } }); }}
                  className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20"
                >Se déconnecter</button>
              </>
            ) : (
              <a href="/app/login" className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20">Se connecter</a>
            )}
          </div>
        </div>
        {(authErr || authOk) && (
          <div className="max-w-7xl mx-auto px-4 pb-2">
            {authOk && <div className="text-xs px-2 py-1 rounded bg-emerald-50 text-emerald-800">{authOk}</div>}
            {authErr && <div className="text-xs px-2 py-1 rounded bg-red-50 text-red-800">{authErr}</div>}
          </div>
        )}
      </header>
      <main className="flex-1">
        <div className="max-w-7xl mx-auto p-4">
          <div key={location.pathname} className="transition-opacity duration-200 opacity-100">
            {children}
          </div>
        </div>
      </main>
      <Footer />
    </div>
    </ToastProvider>
  );
}
