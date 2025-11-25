import React from 'react';
import { Link, usePage, Head } from '@inertiajs/react';

export default function AdminLayout({ children, title = 'Tableau de bord' }) {
    const isActive = (route) => {
        return window.location.pathname.startsWith(route) ? 'bg-gray-900 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white';
    };

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Navigation */}
            <nav className="bg-gray-800">
                <div className="mx-auto max-w-7xl px-2 sm:px-6 lg:px-8">
                    <div className="relative flex h-16 items-center justify-between">
                        <div className="flex-1 flex items-center justify-center sm:items-stretch sm:justify-start">
                            <div className="flex-shrink-0 flex items-center">
                                <span className="text-white font-bold">Administration</span>
                            </div>
                            <div className="hidden sm:ml-6 sm:block">
                                <div className="flex space-x-4">
                                    <Link
                                        href="/admin/dashboard"
                                        className={`${isActive('/admin/dashboard')} px-3 py-2 rounded-md text-sm font-medium`}
                                    >
                                        Tableau de bord
                                    </Link>
                                    <Link
                                        href="/admin/paiements"
                                        className={`${isActive('/admin/paiements')} px-3 py-2 rounded-md text-sm font-medium`}
                                    >
                                        Paiements
                                    </Link>
                                    <Link
                                        href="/admin/declarations"
                                        className={`${isActive('/admin/declarations')} px-3 py-2 rounded-md text-sm font-medium`}
                                    >
                                        Déclarations
                                    </Link>
                                    <Link
                                        href="/admin/cartes-fiscales"
                                        className={`${isActive('/admin/cartes-fiscales')} px-3 py-2 rounded-md text-sm font-medium`}
                                    >
                                        Cartes fiscales
                                    </Link>
                                    <Link
                                        href="/admin/contribuables"
                                        className={`${isActive('/admin/contribuables')} px-3 py-2 rounded-md text-sm font-medium`}
                                    >
                                        Contribuables
                                    </Link>
                                    <Link
                                        href="/admin/immatriculation-demandes"
                                        className={`${isActive('/admin/immatriculation-demandes')} px-3 py-2 rounded-md text-sm font-medium`}
                                    >
                                        Immatriculations
                                    </Link>
                                </div>
                            </div>
                        </div>
                        <div className="absolute inset-y-0 right-0 flex items-center pr-2 sm:static sm:inset-auto sm:ml-6 sm:pr-0">
                            {/* Profile dropdown */}
                            <div className="ml-3 relative">
                                <div>
                                    <form action="/logout" method="POST" className="inline">
                                        <input type="hidden" name="_token" value={document.querySelector('meta[name="csrf-token"]').getAttribute('content')} />
                                        <button
                                            type="submit"
                                            className="text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium"
                                        >
                                            Déconnexion
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>

            {/* En-tête */}
            <header className="bg-white shadow">
                <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
                </div>
            </header>

            {/* Contenu principal */}
            <main>
                <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                    {children}
                </div>
            </main>
        </div>
    );
}
