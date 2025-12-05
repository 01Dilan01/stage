import React from 'react';
import { useNavigate } from 'react-router-dom';
import Section from '../ui/Section';
import StatCard from '../ui/StatCard';
import QuickAction from '../ui/QuickAction';
import { Api } from '../../../lib/api';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = React.useState({
    pendingDecl: 0,
    pendingPayments: 0,
    balance: 0,
    dueInDays: null as number | null,
  });
  const [loading, setLoading] = React.useState(false);
  const [err, setErr] = React.useState('');

  const extractList = (res: any) =>
    Array.isArray(res?.data)
      ? res.data
      : Array.isArray(res)
      ? res
      : Array.isArray(res?.data?.data)
      ? res.data.data
      : [];

  function toNumber(value: unknown) {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
  }

  async function load() {
    try {
      setLoading(true);
      setErr('');
      const [declsRes, paymentsRes] = await Promise.all([
        Api.get('declarations', { me: 1, per_page: 100 }),
        Api('paiements', { method: 'GET', query: { per_page: 100 } }),
      ]);

      const declarations = extractList(declsRes);
      const payments = extractList(paymentsRes);

      const pendingDecl = declarations.filter((d: any) => d?.statut === 'en_attente').length;
      const pendingPayments = payments.filter((p: any) => p?.statut === 'en_attente').length;

      const paymentsByDeclaration = new Map<number, any>();
      payments.forEach((p: any) => {
        if (p && typeof p === 'object' && 'declaration_id' in p) {
          paymentsByDeclaration.set(Number(p.declaration_id), p);
        }
      });

      const validatedDecls = declarations.filter((d: any) => d?.statut === 'validee');
      const unpaidDecls = validatedDecls.filter((d: any) => {
        const paiement = paymentsByDeclaration.get(Number(d?.id));
        return !paiement || paiement.statut !== 'valide';
      });

      const balance = unpaidDecls.reduce(
        (sum: number, d: any) => sum + toNumber(d?.montant_total),
        0
      );

      const deadlineDates = validatedDecls
        .map((d: any) => d?.echeance || d?.date_limite)
        .filter(Boolean)
        .map((date: string) => new Date(date))
        .filter((dt: Date) => !Number.isNaN(dt.getTime()));

      let dueInDays: number | null = null;
      if (deadlineDates.length) {
        const soonest = deadlineDates.reduce((min: Date, curr: Date) =>
          curr.getTime() < min.getTime() ? curr : min
        );
        const diff = Math.ceil(
          (soonest.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
        );
        dueInDays = diff < 0 ? 0 : diff;
      }

      setStats({ pendingDecl, pendingPayments, balance, dueInDays });
    } catch (e: any) {
      setErr(e.message || 'Impossible de charger vos données.');
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    load();
  }, []);

  const balanceDisplay = loading ? '…' : `${stats.balance.toLocaleString('fr-FR')} MGA`;
  const pendingDeclDisplay = loading ? '…' : stats.pendingDecl;
  const pendingPaymentsDisplay = loading ? '…' : stats.pendingPayments;
  const dueDisplay = loading
    ? '…'
    : stats.dueInDays === null
    ? '—'
    : `${stats.dueInDays} jour${stats.dueInDays > 1 ? 's' : ''}`;

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Header / Intro */}
      <div className="rounded-2xl bg-gradient-to-r from-sky-600 via-sky-500 to-blue-600 px-4 py-4 sm:px-6 sm:py-5 shadow-sm text-white">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-300 animate-pulse" />
              <span>Espace Contribuable</span>
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-semibold tracking-tight">
              Tableau de bord fiscal
            </h2>
            <p className="mt-1 text-sm sm:text-base text-sky-100">
              Suivez en temps réel vos déclarations, paiements et échéances.
            </p>
          </div>

          <div className="flex flex-row sm:flex-col items-start sm:items-end gap-2 text-xs sm:text-sm">
            {loading ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1">
                <span className="h-2 w-2 rounded-full bg-amber-300 animate-pulse" />
                Chargement des données…
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                Données à jour
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Statistiques principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
        <StatCard
          title="Déclarations en attente"
          value={pendingDeclDisplay}
        />
        <StatCard
          title="Paiements en cours"
          value={pendingPaymentsDisplay}
        />
        <StatCard
          title="Solde à régulariser"
          value={<span className="font-semibold">{balanceDisplay}</span>}
          tone="warning"
        />
        <StatCard
          title="Échéances proches"
          value={<span className="font-medium">{dueDisplay}</span>}
        />
      </div>

      {/* Actions rapides */}
      <Section title="Actions rapides">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <QuickAction
            icon={<span className="text-lg">📄</span>}
            onClick={() => navigate('/app/declarations')}
          >
            Nouvelle déclaration
          </QuickAction>
          <QuickAction
            color="success"
            icon={<span className="text-lg">💳</span>}
            onClick={() => navigate('/app/paiements')}
          >
            Effectuer un paiement
          </QuickAction>
          <QuickAction
            color="warning"
            icon={<span className="text-lg">📜</span>}
            onClick={() => navigate('/app/consultation')}
          >
            Consulter l&apos;historique
          </QuickAction>
        </div>
      </Section>

      {/* Erreur */}
      {err && (
        <div className="text-sm px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-800 shadow-sm">
          {err}
        </div>
      )}
    </div>
  );
}
