import React from 'react';

export default function StatCard({ title, value, icon, tone = 'default' }: { title: string; value: React.ReactNode; icon?: React.ReactNode; tone?: 'default' | 'warning' | 'success'; }) {
  const toneClasses = tone === 'warning'
    ? 'ring-amber-200 bg-amber-50'
    : tone === 'success'
    ? 'ring-emerald-200 bg-emerald-50'
    : 'ring-gray-200 bg-white';
  return (
    <div className={`rounded-xl border ring-1 ${toneClasses} p-4 flex items-start gap-3`}> 
      {icon && <div className="shrink-0 w-10 h-10 rounded-lg bg-[var(--muted)] flex items-center justify-center text-[var(--muted-foreground)]">{icon}</div>}
      <div className="min-w-0">
        <div className="text-sm text-gray-600">{title}</div>
        <div className="text-xl font-semibold text-gray-900">{value}</div>
      </div>
    </div>
  );
}
