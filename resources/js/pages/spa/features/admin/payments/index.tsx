import React from 'react';
import { NavLink } from 'react-router-dom';
import { FileCheck, Clock } from 'lucide-react';

export function PaymentsAdminMenu() {
  return (
    <nav className="space-y-1">
      <NavLink
        to="/app/admin/paiements"
        end
        className={({ isActive }) =>
          `flex items-center px-4 py-2 text-sm font-medium rounded-md ${
            isActive
              ? 'bg-indigo-50 text-indigo-700 border-l-4 border-indigo-500'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }`
        }
      >
        <Clock className="mr-3 h-5 w-5 text-gray-500" />
        En attente de validation
      </NavLink>
      <NavLink
        to="/app/admin/paiements/historique"
        className={({ isActive }) =>
          `flex items-center px-4 py-2 text-sm font-medium rounded-md ${
            isActive
              ? 'bg-indigo-50 text-indigo-700 border-l-4 border-indigo-500'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          }`
        }
      >
        <FileCheck className="mr-3 h-5 w-5 text-gray-500" />
        Historique des validations
      </NavLink>
    </nav>
  );
}
