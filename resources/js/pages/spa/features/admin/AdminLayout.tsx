import React from 'react';
import { Outlet } from 'react-router-dom';
import { AdminSidebar } from './AdminSidebar';

export function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Barre latérale */}
      <div className="hidden md:flex w-64 flex-col">
        <AdminSidebar />
      </div>
      
      {/* Contenu principal */}
      <div className="flex-1 p-6 overflow-auto">
        <Outlet />
      </div>
    </div>
  );
}
