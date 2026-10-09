import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import AppShell from './layout/AppShell';
import ContribuablesPage from './features/ContribuablesPage';
import DeclarationsPage from './features/DeclarationsPage';
import DashboardPage from './features/DashboardPage';
import PaymentsPage from './features/PaymentsPage';
import ConsultationPage from './features/ConsultationPage';
import CarteFiscalePage from './features/CarteFiscalePage';
import { AdminLayout } from './features/admin/AdminLayout';
import PaymentsAdminPage from './features/admin/payments/PaymentsAdminPage';
import LoginPage from './auth/LoginPage';
import ImmatriculationPage from './auth/ImmatriculationPage';
import { getToken } from '../../lib/api';
import ForgotPasswordPage from './auth/ForgotPasswordPage';
import { hasRole } from '../../lib/auth';
import ToastProvider from './ui/Toast';

function Page({ title }: { title: string }) {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-2 text-[var(--primary)]">{title}</h2>
      <p className="text-sm text-[var(--muted-foreground)]">Contenu à venir…</p>
    </div>
  );
}

export default function SPAApp() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/app/login" replace />} />
        <Route path="/app/login" element={<LoginPage />} />
        <Route path="/app/immatriculation" element={<ImmatriculationPage />} />
        <Route path="/app/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/app/*" element={<AppLayout />} />
      </Routes>
    </BrowserRouter>
  );
}

function AppLayout() {
  return (
    <AppShell>
      <Routes>
        <Route path="" element={<Navigate to="/app/dashboard" replace />} />
        <Route path="dashboard" element={<RequireAuth><DashboardPage /></RequireAuth>} />
        <Route path="contribuables" element={<RequireAuth><ContribuablesPage /></RequireAuth>} />
        <Route path="declarations" element={<RequireAuth><DeclarationsPage /></RequireAuth>} />
        <Route path="paiements" element={<RequireAuth><PaymentsPage /></RequireAuth>} />
        <Route path="consultation" element={<RequireAuth><ConsultationPage /></RequireAuth>} />
        <Route path="cartes" element={<RequireAuth><CarteFiscalePage /></RequireAuth>} />
        
        {/* Administration des paiements */}
        {/* Routes d'administration */}
        <Route 
          path="admin" 
          element={
            <RequireAuth>
              <RequireRole roles={['admin', 'agent']}>
                <AdminLayout />
              </RequireRole>
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="paiements" replace />} />
          <Route path="paiements">
            <Route index element={<Navigate to="en-attente" replace />} />
            <Route 
              path=":tab" 
              element={<PaymentsAdminPage />} 
            />
          </Route>
        </Route>
        
        <Route path="rapprochement" element={<RequireAuth><Page title="Rapprochement" /></RequireAuth>} />
      </Routes>
    </AppShell>
  );
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const token = getToken();
  if (!token) return <Navigate to="/app/login" />;
  return <>{children}</>;
}

function RequireRole({ 
  children, 
  roles 
}: { 
  children: React.ReactNode;
  roles: string[];
}) {
  const token = getToken();
  if (!token) return <Navigate to="/app/login" />;

  let userRoles: string[] = [];

  try {
    const payloadPart = token.split('.')[1];
    if (payloadPart) {
      const payload = JSON.parse(atob(payloadPart));
      userRoles = Array.isArray(payload?.roles) ? payload.roles : [];
    }
  } catch (error) {
    console.error('Erreur lors de la lecture des rôles du token:', error);
    return <Navigate to="/app/login" replace />;
  }

  const hasRequiredRole = roles.some(role => userRoles.includes(role));
  
  if (!hasRequiredRole) {
    return <Navigate to="/app/dashboard" />;
  }
  
  return <ToastProvider>{children}</ToastProvider>;
}
