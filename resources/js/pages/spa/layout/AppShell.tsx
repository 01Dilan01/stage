import React, { useEffect, useState, Fragment } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Api, setToken, getToken, clearToken } from '../../../lib/api';
import Footer from '../ui/Footer';
import ToastProvider from '../ui/Toast';
import { Menu, Transition } from '@headlessui/react';
import { BellIcon, UserCircleIcon, PlusIcon } from '@heroicons/react/24/outline';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [authErr, setAuthErr] = useState('');
  const [authOk, setAuthOk] = useState('');
  const [token, setTok] = useState<string>(getToken());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, message: 'Nouvelle déclaration reçue', time: '2 min', read: false },
    { id: 2, message: 'Paiement validé', time: '10 min', read: false },
  ]);
  const [showMobileToast, setShowMobileToast] = useState(false);
  const [mobileToastMessage, setMobileToastMessage] = useState('');

  // Shadow effect on scroll
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Mobile toast effect
  useEffect(() => {
    const unread = notifications.find(n => !n.read);
    if (unread) {
      setMobileToastMessage(unread.message);
      setShowMobileToast(true);
      // mark as read after showing
      setTimeout(() => {
        setShowMobileToast(false);
        setNotifications((prev) =>
          prev.map((n) => (n.id === unread.id ? { ...n, read: true } : n))
        );
      }, 4000); // show 4s
    }
  }, [notifications]);

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `relative px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
      isActive
        ? 'text-white font-semibold after:absolute after:-bottom-1 after:left-0 after:w-full after:h-0.5 after:bg-emerald-400 after:rounded'
        : 'text-white/80 hover:text-white hover:bg-white/10'
    }`;

  return (
    <ToastProvider>
      <div className="min-h-screen flex flex-col bg-gray-50">
        {/* Header */}
        <header
          className={`sticky top-0 z-30 bg-[#0B3B64] text-white transition-shadow duration-300 ${
            scrolled ? 'shadow-xl' : 'shadow-md'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
            {/* Logo + nav */}
            <div className="flex items-center gap-6">
              <Link to="/app" className="flex items-center gap-2">
                <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-emerald-400 to-blue-500 flex items-center justify-center text-lg font-bold text-white transform transition-all duration-500 hover:rotate-12 hover:scale-110">
                  D
                </div>
                <div className="hidden sm:block">
                  <div className="text-sm font-bold text-white transition-colors duration-200 hover:text-emerald-400">
                    PORTAL.IMPOTS.MG
                  </div>
                  <div className="text-[10px] opacity-80 -mt-0.5 transition-opacity duration-300">
                    Direction Générale des Impôts
                  </div>
                </div>
              </Link>

              {/* Desktop nav */}
              <nav className="hidden md:flex items-center gap-2">
                <NavLink to="/app/dashboard" className={linkCls}>
                  Tableau de Bord
                </NavLink>
                <NavLink to="/app/declarations" className={linkCls}>
                  Télédéclaration
                </NavLink>
                <NavLink to="/app/paiements" className={linkCls}>
                  Paiement
                </NavLink>
                <NavLink to="/app/consultation" className={linkCls}>
                  Consultation
                </NavLink>
                <NavLink to="/app/cartes" className={linkCls}>
                  Carte Fiscale
                </NavLink>
              </nav>
            </div>

            {/* User actions */}
            <div className="flex items-center gap-3">
              {/* Desktop Quick Action Dropdown */}
              {token && (
                <Menu as="div" className="relative hidden md:block">
                  <Menu.Button className="flex items-center justify-center p-2 rounded-full hover:bg-white/20 transition-colors duration-200">
                    <PlusIcon className="h-6 w-6 text-white" />
                  </Menu.Button>
                  <Transition
                    as={Fragment}
                    enter="transition ease-out duration-200"
                    enterFrom="transform opacity-0 scale-95"
                    enterTo="transform opacity-100 scale-100"
                    leave="transition ease-in duration-150"
                    leaveFrom="transform opacity-100 scale-100"
                    leaveTo="transform opacity-0 scale-95"
                  >
                    <Menu.Items className="absolute right-0 mt-2 w-44 origin-top-right bg-white text-gray-900 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                      <div className="py-1">
                        <Menu.Item>
                          {({ active }) => (
                            <Link
                              to="/app/declarations"
                              className={`block px-4 py-2 text-sm ${active ? 'bg-gray-100' : ''}`}
                            >
                              Ajouter Déclaration
                            </Link>
                          )}
                        </Menu.Item>
                        <Menu.Item>
                          {({ active }) => (
                            <Link
                              to="/app/Paiements"
                              className={`block px-4 py-2 text-sm ${active ? 'bg-gray-100' : ''}`}
                            >
                              Nouveau Paiement
                            </Link>
                          )}
                        </Menu.Item>
                      </div>
                    </Menu.Items>
                  </Transition>
                </Menu>
              )}

              {/* Notifications dropdown */}
              {token && (
                <Menu as="div" className="relative">
                  <Menu.Button className="relative p-2 rounded-full hover:bg-white/20 transition-colors duration-200">
                    <BellIcon className="h-6 w-6 text-white" />
                    {notifications.some(n => !n.read) && (
                      <span className="absolute top-0 right-0 inline-flex h-2 w-2 rounded-full bg-red-500 animate-ping"></span>
                    )}
                  </Menu.Button>
                  <Transition
                    as={Fragment}
                    enter="transition ease-out duration-200"
                    enterFrom="transform opacity-0 scale-95"
                    enterTo="transform opacity-100 scale-100"
                    leave="transition ease-in duration-150"
                    leaveFrom="transform opacity-100 scale-100"
                    leaveTo="transform opacity-0 scale-95"
                  >
                    <Menu.Items className="absolute right-0 mt-2 w-60 origin-top-right bg-white text-gray-900 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                      <div className="py-2">
                        {notifications.length === 0 && (
                          <div className="px-4 py-2 text-sm text-gray-500">Pas de notifications</div>
                        )}
                        {notifications.map((notif) => (
                          <Menu.Item key={notif.id}>
                            {({ active }) => (
                              <div
                                className={`px-4 py-2 text-sm cursor-pointer ${
                                  active ? 'bg-gray-100' : ''
                                }`}
                              >
                                <div>{notif.message}</div>
                                <div className="text-xs text-gray-400">{notif.time}</div>
                              </div>
                            )}
                          </Menu.Item>
                        ))}
                      </div>
                    </Menu.Items>
                  </Transition>
                </Menu>
              )}

              {/* User menu */}
              {token ? (
                <Menu as="div" className="relative">
                  <Menu.Button className="flex items-center gap-2 p-1 rounded-full hover:bg-white/20 transition-colors duration-200">
                    <UserCircleIcon className="h-8 w-8 text-white" />
                    <span className="hidden sm:inline text-sm font-medium"></span>
                  </Menu.Button>
                  <Transition
                    as={Fragment}
                    enter="transition ease-out duration-200"
                    enterFrom="transform opacity-0 scale-95"
                    enterTo="transform opacity-100 scale-100"
                    leave="transition ease-in duration-150"
                    leaveFrom="transform opacity-100 scale-100"
                    leaveTo="transform opacity-0 scale-95"
                  >
                    <Menu.Items className="absolute right-0 mt-2 w-44 origin-top-right bg-white text-gray-900 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
                      <div className="py-1">
                        <Menu.Item>
                          {({ active }) => (
                            <Link
                              to="/app/profile"
                              className={`block px-4 py-2 text-sm ${active ? 'bg-gray-100' : ''}`}
                            >
                              Profil
                            </Link>
                          )}
                        </Menu.Item>
                        <Menu.Item>
                          {({ active }) => (
                            <Link
                              to="/app/settings"
                              className={`block px-4 py-2 text-sm ${active ? 'bg-gray-100' : ''}`}
                            >
                              Paramètres
                            </Link>
                          )}
                        </Menu.Item>
                        <Menu.Item>
                          {({ active }) => (
                            <button
                              onClick={() => {
                                clearToken();
                                setTok('');
                                setAuthOk('Déconnecté');
                                navigate('/app/login', { replace: true, state: { loggedOut: true } });
                              }}
                              className={`w-full text-left px-4 py-2 text-sm ${active ? 'bg-gray-100' : ''}`}
                            >
                              Se déconnecter
                            </button>
                          )}
                        </Menu.Item>
                      </div>
                    </Menu.Items>
                  </Transition>
                </Menu>
              ) : (
                <Link
                  to="/app/login"
                  className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-all duration-200 text-sm font-medium transform hover:scale-105"
                >
                  Se connecter
                </Link>
              )}

              {/* Mobile menu button */}
              <button
                className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-white hover:bg-white/20 transition-colors duration-200"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {mobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>

          {/* Mobile nav */}
          <div
            className={`md:hidden fixed top-0 left-0 h-full w-full bg-[#0B3B64]/95 backdrop-blur-sm transition-transform duration-300 z-20 ${
              mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            <div className="px-6 py-6 flex flex-col gap-4 mt-16">
              <NavLink to="/app/dashboard" className={linkCls} onClick={() => setMobileMenuOpen(false)}>
                Tableau de Bord
              </NavLink>
              <NavLink to="/app/declarations" className={linkCls} onClick={() => setMobileMenuOpen(false)}>
                Télédéclaration
              </NavLink>
              <NavLink to="/app/paiements" className={linkCls} onClick={() => setMobileMenuOpen(false)}>
                Paiement
              </NavLink>
              <NavLink to="/app/consultation" className={linkCls} onClick={() => setMobileMenuOpen(false)}>
                Consultation
              </NavLink>
              <NavLink to="/app/cartes" className={linkCls} onClick={() => setMobileMenuOpen(false)}>
                Carte Fiscale
              </NavLink>
            </div>
          </div>
        </header>

        {/* Mobile Quick Action Floating Buttons */}
        {token && (
          <div className="fixed bottom-4 left-0 right-0 flex justify-center gap-4 md:hidden z-40">
            <Link
              to="/app/declarations/new"
              className="flex items-center justify-center bg-emerald-400 text-white rounded-full w-14 h-14 shadow-lg hover:scale-110 transform transition duration-200"
              title="Ajouter Déclaration"
            >
              D
            </Link>
            <Link
              to="/app/paiements/new"
              className="flex items-center justify-center bg-blue-500 text-white rounded-full w-14 h-14 shadow-lg hover:scale-110 transform transition duration-200"
              title="Nouveau Paiement"
            >
              P
            </Link>
          </div>
        )}

        {/* Mobile toast notifications */}
        {showMobileToast && (
          <div className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-white border border-gray-300 text-gray-900 px-4 py-2 rounded shadow-lg animate-fadeInOut z-50">
            {mobileToastMessage}
          </div>
        )}

        {/* Main content */}
        <main className="flex-1">
          <div className="max-w-7xl mx-auto p-4">
            <div key={location.pathname} className="transition-opacity duration-200 opacity-100">
              {children}
            </div>
          </div>
        </main>

        <Footer />

        {/* Auth messages */}
        {(authErr || authOk) && (
          <div className="max-w-7xl mx-auto px-4 pb-2">
            {authOk && <div className="text-xs px-2 py-1 rounded bg-emerald-50 text-emerald-800">{authOk}</div>}
            {authErr && <div className="text-xs px-2 py-1 rounded bg-red-50 text-red-800">{authErr}</div>}
          </div>
        )}
      </div>
      <style>
        {`
          @keyframes fadeInOut {
            0%, 100% { opacity: 0; transform: translateY(10px); }
            10%, 90% { opacity: 1; transform: translateY(0); }
          }
          .animate-fadeInOut {
            animation: fadeInOut 4s ease-in-out forwards;
          }
        `}
      </style>
    </ToastProvider>
  );
}
