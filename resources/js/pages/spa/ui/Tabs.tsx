import React from 'react';

type Tab = { key: string; label: string };

export default function Tabs({ tabs, value, onChange }: { tabs: Tab[]; value: string; onChange: (k: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      {tabs.map(t => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={`px-3 py-1.5 rounded-md border text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 ${
            value === t.key
              ? 'bg-[var(--primary)] text-[var(--primary-foreground)] border-transparent -translate-y-0.5 shadow-sm'
              : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50 hover:-translate-y-0.5'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
