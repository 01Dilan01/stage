import React from 'react';
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="mt-10 bg-gradient-to-r from-[#0B3B64] to-[#0E1A2A] text-gray-200 shadow-inner">
      <div className="max-w-7xl mx-auto px-4 py-10 grid md:grid-cols-4 gap-8">
        {/* Section DG Impôts */}
        <div>
          <h4 className="font-semibold text-white mb-2 text-lg">Direction Générale des Impôts</h4>
          <p className="text-sm text-gray-400 leading-relaxed">
            Service public dédié à la gestion et au recouvrement des Impôts à Madagascar.
          </p>
        </div>

        {/* Liens utiles */}
        <div>
          <h4 className="font-semibold text-white mb-2 text-lg">Liens Utiles</h4>
          <ul className="space-y-1 text-sm text-gray-400">
            <li className="hover:text-white hover:underline transition duration-200 cursor-pointer">Textes législatifs</li>
            <li className="hover:text-white hover:underline transition duration-200 cursor-pointer">Guides pratiques</li>
            <li className="hover:text-white hover:underline transition duration-200 cursor-pointer">FAQ</li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-semibold text-white mb-2 text-lg">Contact</h4>
          <ul className="space-y-1 text-sm text-gray-400">
            <li className="flex items-center gap-2 hover:text-white transition duration-200">
              <FaPhoneAlt size={14} /> +261 20 22 222 22
            </li>
            <li className="flex items-center gap-2 hover:text-white transition duration-200">
              <FaEnvelope size={14} /> dgi@impots.mg
            </li>
            <li className="flex items-center gap-2 hover:text-white transition duration-200">
              <FaMapMarkerAlt size={14} /> Antananarivo 101
            </li>
          </ul>
        </div>

        {/* Assistance */}
        <div>
          <h4 className="font-semibold text-white mb-2 text-lg">Assistance</h4>
          <button className="px-4 py-2 rounded-md bg-[var(--primary)] text-[var(--primary-foreground)] shadow hover:shadow-lg hover:scale-105 transition-transform duration-200">
            Contacter le support
          </button>
          <p className="text-xs text-gray-400 mt-2">Disponible du lundi au vendredi, 8h-16h</p>
        </div>
      </div>

      {/* Bas de page */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 text-xs text-gray-400 text-center">
          © 2025 Direction Générale des Impôts Madagascar. Tous droits réservés.
        </div>
      </div>
    </footer>
  );
}
