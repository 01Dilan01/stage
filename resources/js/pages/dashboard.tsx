// Dashboard amélioré avec animations, charts, filtres, dark-mode
// (Code complet à insérer dans ton projet)

import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { BarChart3, CheckCircle, Clock, CreditCard, Search, Filter, Moon, Sun, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Dashboard', href: dashboard().url },
];

export default function Dashboard() {
  const page = usePage<{
    stats: {
      immatriculations_en_attente: number;
      immatriculations_approuvees: number;
      declarations_en_attente: number;
      total_paiements_valides: number;
      declarations_validees_mois: number;
      paiements_en_attente: number;
    };
    recent_immatriculations: {
      id: number;
      nom_ou_raison_sociale: string;
      email: string;
      statut: string;
      nif_attribue?: string | null;
      created_at: string;
    }[];
  }>();

  const { stats, recent_immatriculations } = page.props;

  const [searchTerm, setSearchTerm] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const filteredItems = recent_immatriculations.filter((item) =>
    item.nom_ou_raison_sociale.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const chartData = [
    {
      name: 'Immat. approuvées',
      valeur: stats.immatriculations_approuvees,
    },
    {
      name: 'Déclarations validées',
      valeur: stats.declarations_validees_mois,
    },
    {
      name: 'Paiements validés',
      valeur: stats.total_paiements_valides,
    },
  ];

  type StatCardProps = {
    label: string;
    value: number | string;
    icon: LucideIcon;
    index: number;
  };

  const StatCard = ({ label, value, icon: Icon, index }: StatCardProps) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      whileHover={{ scale: 1.02 }}
      className="relative rounded-2xl overflow-hidden bg-white/60 dark:bg-neutral-900/70 border border-neutral-300/30 dark:border-neutral-700/50 p-4 shadow-md backdrop-blur-md cursor-default"
    >
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-full bg-gradient-to-br from-blue-500/20 to-cyan-600/20 text-cyan-700 dark:text-cyan-300">
          <Icon size={18} />
        </div>
        <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">{label}</p>
      </div>
      <p className="text-3xl font-bold text-neutral-900 dark:text-white">{value}</p>
      <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent pointer-events-none" />
    </motion.div>
  );

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Dashboard" />

      <div className={theme === 'dark' ? 'dark' : ''}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 flex flex-col gap-4">
          {/* THEME SWITCH */}
          <div className="flex justify-end">
            <button
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="p-2 rounded-xl bg-neutral-200 dark:bg-neutral-800"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </div>

          {/* TOP CARDS */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Demandes en attente" value={stats.immatriculations_en_attente} icon={Clock} index={0} />
            <StatCard label="Approvals" value={stats.immatriculations_approuvees} icon={CheckCircle} index={1} />
            <StatCard label="Déclarations en attente" value={stats.declarations_en_attente} icon={BarChart3} index={2} />
            <StatCard label="Validées ce mois" value={stats.declarations_validees_mois} icon={BarChart3} index={3} />
          </div>

          {/* CHART */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border dark:border-neutral-700 bg-white/70 dark:bg-neutral-900/60 p-4 shadow-md"
          >
            <h3 className="font-medium text-neutral-700 dark:text-neutral-100 mb-2">Statistiques globales</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="valeur" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* TABLE CARD */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl border dark:border-neutral-700 bg-white/70 dark:bg-neutral-900/60 p-4 shadow-md"
          >
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-medium text-neutral-700 dark:text-neutral-100">Demandes récentes</h3>
              <div className="flex items-center gap-2 p-2 rounded-lg bg-neutral-200 dark:bg-neutral-800">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Recherche..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-transparent focus:outline-none text-sm"
                />
              </div>
            </div>

            {filteredItems.length === 0 ? (
              <p className="text-center text-neutral-500 dark:text-neutral-400 py-4">Aucun résultat</p>
            ) : (
              <table className="min-w-full border-separate border-spacing-y-2 text-sm">
                <thead>
                  <tr className="text-neutral-600 dark:text-neutral-400 text-xs">
                    <th className="px-2 py-1 text-left">ID</th>
                    <th className="px-2 py-1 text-left">Nom</th>
                    <th className="px-2 py-1 text-left">Email</th>
                    <th className="px-2 py-1 text-left">Statut</th>
                    <th className="px-2 py-1 text-left">NIF</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map((item, i) => (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 rounded-lg shadow-sm hover:shadow-md"
                    >
                      <td className="px-2 py-2">{item.id}</td>
                      <td className="px-2 py-2">{item.nom_ou_raison_sociale}</td>
                      <td className="px-2 py-2">{item.email}</td>
                      <td className="px-2 py-2">
                        <span className="px-2 py-1 rounded-full bg-neutral-300 dark:bg-neutral-700 text-xs">{item.statut}</span>
                      </td>
                      <td className="px-2 py-2">{item.nif_attribue ?? '-'}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            )}

            <PlaceholderPattern className="pointer-events-none absolute inset-0 opacity-10" />
          </motion.div>
        </motion.div>
      </div>
    </AppLayout>
  );
}
