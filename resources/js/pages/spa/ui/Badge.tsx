import React from 'react';

export default function Badge({ tone = 'default', children }: { tone?: 'default' | 'success' | 'warning'; children: React.ReactNode }) {
  const cls = tone === 'success'
    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
    : tone === 'warning'
    ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
    : 'bg-gray-100 text-gray-700 ring-1 ring-gray-200';
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs ${cls}`}>{children}</span>;
}
