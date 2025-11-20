import React from 'react';

export default function Footer() {
  return (
    <footer className="mt-10 bg-[#0E1A2A] text-gray-200">
      <div className="max-w-7xl mx-auto px-4 py-10 grid md:grid-cols-4 gap-8">
        <div>
          <h4 className="font-semibold mb-2">Direction Générale des Impôts</h4>
          <p className="text-sm text-gray-400">Service public dédié à la gestion et au recouvrement des Impôts à Madagascar.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-2">Liens Utiles</h4>
          <ul className="space-y-1 text-sm text-gray-400">
            <li>Textes législatifs</li>
            <li>Guides pratiques</li>
            <li>FAQ</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-2">Contact</h4>
          <ul className="space-y-1 text-sm text-gray-400">
            <li>+261 20 22 222 22</li>
            <li>contact@impots.mg</li>
            <li>Antananarivo 101</li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-2">Assistance</h4>
          <button className="px-4 py-2 rounded-md bg-[var(--primary)] text-[var(--primary-foreground)]">Contacter le support</button>
          <p className="text-xs text-gray-400 mt-2">Disponible du lundi au vendredi, 8h-16h</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 text-xs text-gray-400">© 2024 Direction Générale des Impôts Madagascar. Tous droits réservés.</div>
      </div>
    </footer>
  );
}
