import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { hasRole } from '../../../../lib/auth';

export function AdminSidebar() {
  const location = useLocation();
  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <div className="w-64 bg-white shadow-md rounded-lg p-4">
      <h2 className="text-lg font-semibold mb-4 text-gray-800">Administration</h2>
      <nav className="space-y-1">
        <Link 
          to="/app/admin/dashboard"
          className={`flex items-center px-4 py-2 text-sm rounded-md ${isActive('/app/admin/dashboard') ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-100'}`}
        >
          Tableau de bord
        </Link>
        
        {/* Menu Paiements */}
        <div className="mt-6">
          <h3 className="px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Paiements</h3>
          <div className="mt-2 space-y-1">
            <Link 
              to="/app/admin/paiements"
              className={`flex items-center px-4 py-2 text-sm rounded-md ${isActive('/app/admin/paiements') ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-100'}`}
            >
              En attente de validation
            </Link>
            <Link 
              to="/app/admin/paiements/historique"
              className={`flex items-center px-4 py-2 text-sm rounded-md ${isActive('/app/admin/paiements/historique') ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-100'}`}
            >
              Historique des validations
            </Link>
          </div>
        </div>

        {/* Autres menus d'administration peuvent être ajoutés ici */}
        
      </nav>
    </div>
  );
}
