import React, { useState, useCallback, useRef } from 'react';

// ═══════════════════════════════════════════════════════════════════════════
// RIPPLE EFFECT COMPONENT
// Inspired by Material Design ripple effect
// ═══════════════════════════════════════════════════════════════════════════

interface RippleProps {
  children: React.ReactNode;
  color?: string;
  duration?: number;
  disabled?: boolean;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
  onLongPress?: () => void;
  longPressDelay?: number;
}

interface RippleEffect {
  id: number;
  x: number;
  y: number;
  size: number;
}

export function Ripple({
  children,
  color = 'rgba(255, 255, 255, 0.3)',
  duration = 600,
  disabled = false,
  className = '',
  onClick,
  onLongPress,
  longPressDelay = 500
}: RippleProps) {
  const [ripples, setRipples] = useState<RippleEffect[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const isLongPress = useRef(false);

  const createRipple = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (disabled || !containerRef.current) return;

    const container = containerRef.current;
    const rect = container.getBoundingClientRect();
    
    let x: number, y: number;
    
    if ('touches' in e) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
    }

    const size = Math.max(rect.width, rect.height) * 2;
    const id = Date.now();

    setRipples(prev => [...prev, { id, x, y, size }]);

    // Remove ripple after animation
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== id));
    }, duration);
  }, [disabled, duration]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    createRipple(e);
    isLongPress.current = false;

    if (onLongPress) {
      longPressTimer.current = setTimeout(() => {
        isLongPress.current = true;
        onLongPress();
      }, longPressDelay);
    }
  }, [createRipple, onLongPress, longPressDelay]);

  const handleMouseUp = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  const handleClick = useCallback((e: React.MouseEvent) => {
    if (!isLongPress.current && onClick) {
      onClick(e);
    }
  }, [onClick]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    createRipple(e);
    isLongPress.current = false;

    if (onLongPress) {
      longPressTimer.current = setTimeout(() => {
        isLongPress.current = true;
        onLongPress();
      }, longPressDelay);
    }
  }, [createRipple, onLongPress, longPressDelay]);

  const handleTouchEnd = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClick={handleClick}
    >
      {children}
      
      {/* Ripple effects */}
      {ripples.map(ripple => (
        <span
          key={ripple.id}
          className="absolute rounded-full pointer-events-none animate-ripple"
          style={{
            left: ripple.x - ripple.size / 2,
            top: ripple.y - ripple.size / 2,
            width: ripple.size,
            height: ripple.size,
            backgroundColor: color,
            animationDuration: `${duration}ms`
          }}
        />
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// PRESSABLE COMPONENT
// Combines ripple with press animations
// ═══════════════════════════════════════════════════════════════════════════

interface PressableProps {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent) => void;
  onLongPress?: () => void;
  disabled?: boolean;
  className?: string;
  activeScale?: number;
  rippleColor?: string;
}

export function Pressable({
  children,
  onClick,
  onLongPress,
  disabled = false,
  className = '',
  activeScale = 0.97,
  rippleColor
}: PressableProps) {
  const [isPressed, setIsPressed] = useState(false);

  return (
    <Ripple
      onClick={onClick}
      onLongPress={onLongPress}
      disabled={disabled}
      color={rippleColor}
      className={`
        transition-transform duration-150 cursor-pointer select-none
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}
      `}
    >
      <div
        style={{
          transform: isPressed ? `scale(${activeScale})` : 'scale(1)',
          transition: 'transform 150ms ease-out'
        }}
        onMouseDown={() => !disabled && setIsPressed(true)}
        onMouseUp={() => setIsPressed(false)}
        onMouseLeave={() => setIsPressed(false)}
        onTouchStart={() => !disabled && setIsPressed(true)}
        onTouchEnd={() => setIsPressed(false)}
      >
        {children}
      </div>
    </Ripple>
  );
}

export default Ripple;
