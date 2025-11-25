import React from 'react';
import { useNavigate } from 'react-router-dom';
import Section from '../ui/Section';
import StatCard from '../ui/StatCard';
import QuickAction from '../ui/QuickAction';
import { Api } from '../../../lib/api';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = React.useState({ pendingDecl: 0, pendingPayments: 0, balance: 0, dueInDays: null as number | null });
  const [loading, setLoading] = React.useState(false);
  const [err, setErr] = React.useState('');

  const extractList = (res: any) => Array.isArray(res?.data)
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
      setLoading(true); setErr('');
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

      const balance = unpaidDecls.reduce((sum: number, d: any) => sum + toNumber(d?.montant_total), 0);

      const deadlineDates = validatedDecls
        .map((d: any) => d?.echeance || d?.date_limite)
        .filter(Boolean)
        .map((date: string) => new Date(date))
        .filter((dt: Date) => !Number.isNaN(dt.getTime()));

      let dueInDays: number | null = null;
      if (deadlineDates.length) {
        const soonest = deadlineDates.reduce((min: Date, curr: Date) => (curr.getTime() < min.getTime() ? curr : min));
        const diff = Math.ceil((soonest.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        dueInDays = diff < 0 ? 0 : diff;
      }

      setStats({ pendingDecl, pendingPayments, balance, dueInDays });
    } catch (e: any) {
      setErr(e.message || 'Impossible de charger vos données.');
    } finally { setLoading(false); }
  }
  React.useEffect(() => { load(); }, []);

  const balanceDisplay = loading ? '…' : `${stats.balance.toLocaleString('fr-FR')} MGA`;
  const pendingDeclDisplay = loading ? '…' : stats.pendingDecl;
  const pendingPaymentsDisplay = loading ? '…' : stats.pendingPayments;
  const dueDisplay = loading
    ? '…'
    : stats.dueInDays === null
      ? '—'
      : `${stats.dueInDays} jour${stats.dueInDays > 1 ? 's' : ''}`;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold dark:text-gray-400 text-gray-900">Tableau de Bord Fiscal</h2>
        <p className="text-gray-600 dark:text-gray-400">Bienvenue sur votre espace personnel de gestion fiscale</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Déclarations en attente" value={pendingDeclDisplay} />
        <StatCard title="Paiements en cours" value={pendingPaymentsDisplay} />
        <StatCard title="Solde à régulariser" value={<span>{balanceDisplay}</span>} tone="warning" />
        <StatCard title="Échéances proches" value={<span>{dueDisplay}</span>} />
      </div>

      <Section title="Actions Rapides">
        <div className="flex flex-wrap gap-3">
          <QuickAction icon={<span>＋</span>} onClick={() => navigate('/app/declarations')}>
            Nouvelle Déclaration
          </QuickAction>
          <QuickAction color="success" icon={<span>💳</span>} onClick={() => navigate('/app/paiements')}>
            Effectuer un Paiement
          </QuickAction>
          <QuickAction color="warning" icon={<span>↺</span>} onClick={() => navigate('/app/consultation')}>
            Consulter l'Historique
          </QuickAction>
        </div>
      </Section>

      {err && <div className="text-sm px-2 py-1 rounded bg-red-50 border border-red-300 text-red-800">{err}</div>}
    </div>
  );
}
