import React, { useState, useRef, useCallback, useEffect } from 'react';

// ═══════════════════════════════════════════════════════════════════════════
// SLIDER WITH TOOLTIP - Inspired by Home Assistant ha-control-slider
// ═══════════════════════════════════════════════════════════════════════════

interface SliderProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (value: number) => void;
  onChangeEnd?: (value: number) => void;
  showTooltip?: 'never' | 'always' | 'interaction';
  tooltipFormatter?: (value: number) => string;
  color?: string;
  trackColor?: string;
  disabled?: boolean;
  className?: string;
  vertical?: boolean;
}

export function Slider({
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  onChangeEnd,
  showTooltip = 'interaction',
  tooltipFormatter = (v) => `${Math.round(v)}%`,
  color = 'bg-yellow-500',
  trackColor = 'bg-white/20',
  disabled = false,
  className = '',
  vertical = false
}: SliderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [localValue, setLocalValue] = useState(value);
  const sliderRef = useRef<HTMLDivElement>(null);

  // Sync local value with prop
  useEffect(() => {
    if (!isDragging) {
      setLocalValue(value);
    }
  }, [value, isDragging]);

  const calculateValue = useCallback((clientX: number, clientY: number) => {
    if (!sliderRef.current) return value;

    const rect = sliderRef.current.getBoundingClientRect();
    let percentage: number;

    if (vertical) {
      percentage = 1 - (clientY - rect.top) / rect.height;
    } else {
      percentage = (clientX - rect.left) / rect.width;
    }

    percentage = Math.max(0, Math.min(1, percentage));
    const rawValue = min + percentage * (max - min);
    const steppedValue = Math.round(rawValue / step) * step;
    
    return Math.max(min, Math.min(max, steppedValue));
  }, [min, max, step, vertical, value]);

  const handleStart = useCallback((clientX: number, clientY: number) => {
    if (disabled) return;
    
    setIsDragging(true);
    const newValue = calculateValue(clientX, clientY);
    setLocalValue(newValue);
    onChange(newValue);
  }, [disabled, calculateValue, onChange]);

  const handleMove = useCallback((clientX: number, clientY: number) => {
    if (!isDragging || disabled) return;

    const newValue = calculateValue(clientX, clientY);
    setLocalValue(newValue);
    onChange(newValue);
  }, [isDragging, disabled, calculateValue, onChange]);

  const handleEnd = useCallback(() => {
    if (isDragging) {
      setIsDragging(false);
      onChangeEnd?.(localValue);
    }
  }, [isDragging, localValue, onChangeEnd]);

  // Mouse events
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    handleStart(e.clientX, e.clientY);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const handleMouseUp = () => handleEnd();

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, handleMove, handleEnd]);

  // Touch events
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    handleStart(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    handleMove(touch.clientX, touch.clientY);
  };

  const handleTouchEnd = () => handleEnd();

  // Calculate percentage for display
  const percentage = ((localValue - min) / (max - min)) * 100;
  const showTooltipNow = showTooltip === 'always' || (showTooltip === 'interaction' && isDragging);

  return (
    <div 
      ref={sliderRef}
      className={`
        relative select-none touch-none
        ${vertical ? 'h-full w-8' : 'w-full h-8'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Track background */}
      <div 
        className={`
          absolute rounded-full ${trackColor}
          ${vertical 
            ? 'left-1/2 -translate-x-1/2 w-2 h-full' 
            : 'top-1/2 -translate-y-1/2 h-2 w-full'
          }
        `}
      />

      {/* Track fill */}
      <div 
        className={`
          absolute rounded-full ${color} transition-all duration-75
          ${vertical 
            ? 'left-1/2 -translate-x-1/2 w-2 bottom-0' 
            : 'top-1/2 -translate-y-1/2 h-2 left-0'
          }
        `}
        style={vertical 
          ? { height: `${percentage}%` }
          : { width: `${percentage}%` }
        }
      />

      {/* Thumb */}
      <div 
        className={`
          absolute w-5 h-5 rounded-full bg-white shadow-lg
          transform -translate-x-1/2 -translate-y-1/2
          transition-transform duration-75
          ${isDragging ? 'scale-125' : 'scale-100'}
        `}
        style={vertical
          ? { left: '50%', bottom: `${percentage}%`, transform: 'translate(-50%, 50%)' }
          : { top: '50%', left: `${percentage}%` }
        }
      >
        {/* Inner dot */}
        <div className={`
          absolute inset-1 rounded-full ${color}
        `} />
      </div>

      {/* Tooltip */}
      {showTooltipNow && (
        <div 
          className={`
            absolute px-2 py-1 bg-black/90 text-white text-xs font-medium rounded
            pointer-events-none whitespace-nowrap
            transform animate-in fade-in zoom-in-95 duration-150
            ${vertical 
              ? 'left-full ml-2 -translate-y-1/2' 
              : 'bottom-full mb-2 -translate-x-1/2'
            }
          `}
          style={vertical
            ? { bottom: `${percentage}%` }
            : { left: `${percentage}%` }
          }
        >
          {tooltipFormatter(localValue)}
          {/* Tooltip arrow */}
          <div 
            className={`
              absolute w-2 h-2 bg-black/90 transform rotate-45
              ${vertical 
                ? '-left-1 top-1/2 -translate-y-1/2' 
                : 'left-1/2 -bottom-1 -translate-x-1/2'
              }
            `}
          />
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// CIRCULAR SLIDER - For dimmers (inspired by HA round-slider)
// ═══════════════════════════════════════════════════════════════════════════

interface CircularSliderProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  onChangeEnd?: (value: number) => void;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  disabled?: boolean;
  children?: React.ReactNode;
}

export function CircularSlider({
  value,
  min = 0,
  max = 100,
  onChange,
  onChangeEnd,
  size = 120,
  strokeWidth = 8,
  color = '#EAB308',
  trackColor = 'rgba(255,255,255,0.2)',
  disabled = false,
  children
}: CircularSliderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = ((value - min) / (max - min)) * 100;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const calculateValueFromEvent = useCallback((clientX: number, clientY: number) => {
    if (!svgRef.current) return value;

    const rect = svgRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Calculate angle from center
    const angle = Math.atan2(clientY - centerY, clientX - centerX);
    // Convert to percentage (0 at top, clockwise)
    let percent = ((angle + Math.PI / 2) / (2 * Math.PI)) * 100;
    if (percent < 0) percent += 100;
    
    const newValue = min + (percent / 100) * (max - min);
    return Math.max(min, Math.min(max, Math.round(newValue)));
  }, [min, max, value]);

  const handleStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (disabled) return;
    setIsDragging(true);
    
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    
    onChange(calculateValueFromEvent(clientX, clientY));
  };

  useEffect(() => {
    const handleMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      
      onChange(calculateValueFromEvent(clientX, clientY));
    };

    const handleEnd = () => {
      if (isDragging) {
        setIsDragging(false);
        onChangeEnd?.(value);
      }
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMove);
      window.addEventListener('mouseup', handleEnd);
      window.addEventListener('touchmove', handleMove);
      window.addEventListener('touchend', handleEnd);
    }

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleEnd);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging, calculateValueFromEvent, onChange, onChangeEnd, value]);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        ref={svgRef}
        width={size}
        height={size}
        className={`transform -rotate-90 ${disabled ? 'opacity-50' : 'cursor-pointer'}`}
        onMouseDown={handleStart}
        onTouchStart={handleStart}
      >
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        
        {/* Progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-75"
        />
      </svg>

      {/* Center content */}
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}

export default Slider;
