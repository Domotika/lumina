import React, { useState, useCallback } from 'react';
import { Loader2, Check, X } from 'lucide-react';

// ═══════════════════════════════════════════════════════════════════════════
// LOADING BUTTON - Shows loading, success, or error states
// ═══════════════════════════════════════════════════════════════════════════

type ButtonState = 'idle' | 'loading' | 'success' | 'error';

interface LoadingButtonProps {
  children: React.ReactNode;
  onClick: () => Promise<boolean> | boolean;
  className?: string;
  disabled?: boolean;
  loadingText?: string;
  successText?: string;
  errorText?: string;
  resetDelay?: number;
}

export function LoadingButton({
  children,
  onClick,
  className = '',
  disabled = false,
  loadingText,
  successText,
  errorText,
  resetDelay = 1500
}: LoadingButtonProps) {
  const [state, setState] = useState<ButtonState>('idle');

  const handleClick = useCallback(async () => {
    if (state !== 'idle' || disabled) return;

    setState('loading');

    try {
      const result = await onClick();
      setState(result ? 'success' : 'error');
    } catch {
      setState('error');
    }

    // Reset after delay
    setTimeout(() => setState('idle'), resetDelay);
  }, [onClick, state, disabled, resetDelay]);

  const stateStyles: Record<ButtonState, string> = {
    idle: '',
    loading: 'opacity-80 cursor-wait',
    success: 'bg-green-600 border-green-500',
    error: 'bg-red-600 border-red-500'
  };

  const renderContent = () => {
    switch (state) {
      case 'loading':
        return (
          <>
            <Loader2 size={16} className="animate-spin" />
            {loadingText && <span className="ml-2">{loadingText}</span>}
          </>
        );
      case 'success':
        return (
          <>
            <Check size={16} />
            {successText && <span className="ml-2">{successText}</span>}
          </>
        );
      case 'error':
        return (
          <>
            <X size={16} />
            {errorText && <span className="ml-2">{errorText}</span>}
          </>
        );
      default:
        return children;
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled || state !== 'idle'}
      className={`
        flex items-center justify-center transition-all duration-200
        ${stateStyles[state]}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}
      `}
    >
      {renderContent()}
    </button>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// OPTIMISTIC TOGGLE - Updates UI immediately, reverts on error
// ═══════════════════════════════════════════════════════════════════════════

interface OptimisticToggleProps {
  isOn: boolean;
  onToggle: () => Promise<boolean> | boolean;
  children: (props: { isOn: boolean; isLoading: boolean }) => React.ReactNode;
  className?: string;
}

export function OptimisticToggle({
  isOn,
  onToggle,
  children,
  className = ''
}: OptimisticToggleProps) {
  const [optimisticState, setOptimisticState] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const displayState = optimisticState !== null ? optimisticState : isOn;

  const handleToggle = useCallback(async () => {
    const newState = !displayState;
    
    // Optimistic update
    setOptimisticState(newState);
    setIsLoading(true);

    try {
      const success = await onToggle();
      
      if (!success) {
        // Revert on failure
        setOptimisticState(null);
      } else {
        // Clear optimistic state, rely on real state
        setTimeout(() => setOptimisticState(null), 500);
      }
    } catch {
      // Revert on error
      setOptimisticState(null);
    } finally {
      setIsLoading(false);
    }
  }, [displayState, onToggle]);

  return (
    <div onClick={handleToggle} className={`cursor-pointer ${className}`}>
      {children({ isOn: displayState, isLoading })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PULSE INDICATOR - Shows activity on device
// ═══════════════════════════════════════════════════════════════════════════

interface PulseIndicatorProps {
  active?: boolean;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function PulseIndicator({ 
  active = false, 
  color = 'bg-green-500',
  size = 'sm'
}: PulseIndicatorProps) {
  const sizes = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4'
  };

  if (!active) return null;

  return (
    <span className="relative flex">
      <span className={`
        animate-ping absolute inline-flex h-full w-full rounded-full opacity-75
        ${color} ${sizes[size]}
      `} />
      <span className={`
        relative inline-flex rounded-full
        ${color} ${sizes[size]}
      `} />
    </span>
  );
}

export default LoadingButton;
