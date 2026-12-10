import React, { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { X, Check, AlertTriangle, Info, Loader2 } from 'lucide-react';

// ═══════════════════════════════════════════════════════════════════════════
// TOAST TYPES
// ═══════════════════════════════════════════════════════════════════════════
export type ToastType = 'success' | 'error' | 'warning' | 'info' | 'loading';

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastContextType {
  toasts: Toast[];
  showToast: (toast: Omit<Toast, 'id'>) => string;
  dismissToast: (id: string) => void;
  updateToast: (id: string, updates: Partial<Toast>) => void;
}

// ═══════════════════════════════════════════════════════════════════════════
// TOAST CONTEXT
// ═══════════════════════════════════════════════════════════════════════════
const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
}

// ═══════════════════════════════════════════════════════════════════════════
// TOAST PROVIDER
// ═══════════════════════════════════════════════════════════════════════════
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((toast: Omit<Toast, 'id'>): string => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newToast: Toast = {
      ...toast,
      id,
      duration: toast.duration ?? (toast.type === 'loading' ? 0 : 3000)
    };
    
    setToasts(prev => [...prev, newToast]);

    // Auto dismiss (unless loading or duration is 0)
    if (newToast.duration && newToast.duration > 0) {
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, newToast.duration);
    }

    return id;
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const updateToast = useCallback((id: string, updates: Partial<Toast>) => {
    setToasts(prev => prev.map(t => 
      t.id === id ? { ...t, ...updates } : t
    ));

    // If updating to non-loading type with duration, auto-dismiss
    if (updates.type && updates.type !== 'loading') {
      const duration = updates.duration ?? 3000;
      if (duration > 0) {
        setTimeout(() => {
          setToasts(prev => prev.filter(t => t.id !== id));
        }, duration);
      }
    }
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, showToast, dismissToast, updateToast }}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TOAST CONTAINER
// ═══════════════════════════════════════════════════════════════════════════
function ToastContainer({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: string) => void }) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TOAST ITEM
// ═══════════════════════════════════════════════════════════════════════════
function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void }) {
  const [isExiting, setIsExiting] = useState(false);

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(() => onDismiss(toast.id), 200);
  };

  const icons: Record<ToastType, React.ReactNode> = {
    success: <Check size={18} className="text-green-400" />,
    error: <X size={18} className="text-red-400" />,
    warning: <AlertTriangle size={18} className="text-yellow-400" />,
    info: <Info size={18} className="text-blue-400" />,
    loading: <Loader2 size={18} className="text-white/70 animate-spin" />
  };

  const bgColors: Record<ToastType, string> = {
    success: 'bg-green-900/90 border-green-500/30',
    error: 'bg-red-900/90 border-red-500/30',
    warning: 'bg-yellow-900/90 border-yellow-500/30',
    info: 'bg-blue-900/90 border-blue-500/30',
    loading: 'bg-gray-900/90 border-white/10'
  };

  return (
    <div 
      className={`
        pointer-events-auto flex items-center gap-3 px-4 py-3 
        rounded-xl border backdrop-blur-md shadow-lg
        transform transition-all duration-200
        ${bgColors[toast.type]}
        ${isExiting ? 'opacity-0 translate-y-2 scale-95' : 'opacity-100 translate-y-0 scale-100'}
        animate-in slide-in-from-bottom-4 fade-in duration-300
      `}
    >
      {icons[toast.type]}
      
      <span className="text-white text-sm font-medium">
        {toast.message}
      </span>

      {toast.action && (
        <button
          onClick={() => {
            toast.action?.onClick();
            handleDismiss();
          }}
          className="ml-2 px-2 py-1 text-xs font-medium text-blue-300 hover:text-blue-200 hover:bg-blue-500/20 rounded transition-colors"
        >
          {toast.action.label}
        </button>
      )}

      {toast.type !== 'loading' && (
        <button
          onClick={handleDismiss}
          className="ml-1 p-1 text-white/50 hover:text-white/80 transition-colors"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// CONVENIENCE HOOKS
// ═══════════════════════════════════════════════════════════════════════════
export function useDeviceToast() {
  const { showToast, updateToast, dismissToast } = useToast();

  const commandWithFeedback = useCallback(async (
    deviceName: string,
    command: string,
    executeCommand: () => Promise<boolean> | boolean
  ) => {
    // Show loading toast
    const toastId = showToast({
      type: 'loading',
      message: `${deviceName}: ${command}...`
    });

    try {
      const result = await executeCommand();
      
      if (result) {
        updateToast(toastId, {
          type: 'success',
          message: `${deviceName}: ${command === 'on' ? 'Ligado' : command === 'off' ? 'Desligado' : command}`
        });
      } else {
        updateToast(toastId, {
          type: 'error',
          message: `${deviceName}: Falha ao executar`
        });
      }
    } catch (error) {
      updateToast(toastId, {
        type: 'error',
        message: `${deviceName}: Erro de conexão`
      });
    }
  }, [showToast, updateToast]);

  return { commandWithFeedback, showToast, dismissToast };
}

export default ToastProvider;
