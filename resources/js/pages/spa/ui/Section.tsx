import React from 'react';

export default function Section({ title, actions, children }: { title?: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 animate-in fade-in-0 slide-in-from-bottom-1">
      {(title || actions) && (
        <div className="px-5 sm:px-7 py-4 flex items-center justify-between">
          {title ? <h3 className="text-base font-semibold text-gray-900">{title}</h3> : <span />}
          {actions}
        </div>
      )}
      <div className={(title || actions) ? 'px-5 sm:px-7 pb-5' : 'p-5 sm:p-7'}>
        {children}
      </div>
    </div>
  );
}
