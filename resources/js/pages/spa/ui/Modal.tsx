import React from 'react';

type Action = {
  children: React.ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  loading?: boolean;
};

type Props = {
  open: boolean;
  title?: string;
  children?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  destructive?: boolean;
  actions?: Action[];
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl' | '7xl' | 'full';
};

const sizeClasses = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-md',
  lg: 'sm:max-w-lg',
  xl: 'sm:max-w-xl',
  '2xl': 'sm:max-w-2xl',
  '3xl': 'sm:max-w-3xl',
  '4xl': 'sm:max-w-4xl',
  '5xl': 'sm:max-w-5xl',
  '6xl': 'sm:max-w-6xl',
  '7xl': 'sm:max-w-7xl',
  full: 'sm:max-w-full',
};

export default function Modal({ 
  open, 
  title, 
  children, 
  confirmText = 'Confirmer', 
  cancelText = 'Annuler', 
  onConfirm, 
  onCancel, 
  destructive = false, 
  actions,
  size = 'md'
}: Props) {
  const [show, setShow] = React.useState(false);
  
  React.useEffect(() => {
    if (open) {
      const t = setTimeout(() => setShow(true), 10);
      return () => clearTimeout(t);
    } else {
      setShow(false);
    }
  }, [open]);

  if (!open) return null;

  const renderButton = (action: Action, index: number) => {
    const { 
      children, 
      onClick, 
      variant = 'secondary',
      disabled = false,
      loading = false
    } = action;

    const baseClasses = 'px-4 py-2 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
    
    const variantClasses = {
      primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
      secondary: 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 focus:ring-blue-500',
      danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
    };

    return (
      <button
        key={index}
        type="button"
        onClick={onClick}
        disabled={disabled || loading}
        className={`${baseClasses} ${variantClasses[variant]}`}
      >
        {loading ? 'Chargement...' : children}
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div 
        className="fixed inset-0 bg-black/30 transition-opacity"
        onClick={onCancel}
      />
      <div className="flex min-h-screen items-end justify-center p-4 sm:items-center sm:p-0">
        <div 
          className={`relative w-full ${sizeClasses[size]} bg-white rounded-t-lg sm:rounded-lg shadow-xl transform transition-all sm:my-8 ${show ? 'opacity-100 translate-y-0 sm:scale-100' : 'opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95'}`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* En-tête */}
          {title && (
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">{title}</h3>
            </div>
          )}
          
          {/* Contenu */}
          <div className="px-6 py-4">
            <div className="text-sm text-gray-700">
              {children}
            </div>
          </div>
          
          {/* Pied de page avec boutons */}
          <div className="px-6 py-4 bg-gray-50 rounded-b-lg flex flex-col sm:flex-row-reverse sm:justify-between">
            <div className="flex flex-col sm:flex-row gap-3">
              {actions ? (
                actions.map((action, index) => renderButton(action, index))
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onConfirm}
                    className={`inline-flex justify-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white ${
                      destructive ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
                    } focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                      destructive ? 'focus:ring-red-500' : 'focus:ring-blue-500'
                    }`}
                  >
                    {confirmText}
                  </button>
                  <button
                    type="button"
                    onClick={onCancel}
                    className="mt-3 inline-flex justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:ml-3"
                  >
                    {cancelText}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
