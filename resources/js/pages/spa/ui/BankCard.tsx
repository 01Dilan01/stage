import React, { ReactNode } from 'react';

interface BankCardProps {
  title: string;
  account: string;
  code: string;
  tone?: 'blue' | 'green' | 'indigo' | 'purple';
  icon?: ReactNode;
  className?: string;
}

export default function BankCard({ 
  title, 
  account, 
  code, 
  tone = 'blue',
  icon,
  className = ''
}: BankCardProps) {
  const colorMap = {
    blue: {
      bg: 'bg-blue-50',
      ring: 'ring-blue-200',
      text: 'text-blue-800',
      icon: 'text-blue-500',
      border: 'border-blue-100',
    },
    green: {
      bg: 'bg-emerald-50',
      ring: 'ring-emerald-200',
      text: 'text-emerald-800',
      icon: 'text-emerald-500',
      border: 'border-emerald-100',
    },
    indigo: {
      bg: 'bg-indigo-50',
      ring: 'ring-indigo-200',
      text: 'text-indigo-800',
      icon: 'text-indigo-500',
      border: 'border-indigo-100',
    },
    purple: {
      bg: 'bg-purple-50',
      ring: 'ring-purple-200',
      text: 'text-purple-800',
      icon: 'text-purple-500',
      border: 'border-purple-100',
    },
  };

  const colors = colorMap[tone] || colorMap.blue;

  return (
    <div 
      className={`
        rounded-xl p-4 ring-1 ${colors.bg} ${colors.ring} ${colors.text} 
        transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md
        border ${colors.border} ${className}
      `}
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-base">{title}</h3>
          <div className="mt-2 space-y-1">
            <div className="flex items-center text-sm">
              <svg className="w-4 h-4 mr-2 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              <span>Compte: <span className="font-medium">{account}</span></span>
            </div>
            <div className="flex items-center text-sm">
              <svg className="w-4 h-4 mr-2 opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <span>Code: <span className="font-medium">{code}</span></span>
            </div>
          </div>
        </div>
        {icon && (
          <div className={`p-2 rounded-full ${colors.bg} ${colors.icon} flex items-center justify-center`}>
            <div className="w-6 h-6" aria-hidden="true">
              {icon}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
