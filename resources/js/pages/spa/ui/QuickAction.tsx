import React from 'react';

export default function QuickAction({ color = 'primary', icon, children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { color?: 'primary' | 'success' | 'warning'; icon?: React.ReactNode; }) {
  const styles = color === 'success'
    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
    : color === 'warning'
    ? 'bg-amber-600 hover:bg-amber-700 text-white'
    : 'bg-[var(--primary)] hover:bg-[#0a3357] text-[var(--primary-foreground)]';
  return (
    <button className={`inline-flex items-center gap-2 px-4 py-2 rounded-md shadow-sm ${styles}`} {...props}>
      {icon}
      <span className="font-medium">{children}</span>
    </button>
  );
}
