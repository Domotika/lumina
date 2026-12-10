import React from 'react';
import { 
  Lightbulb, 
  Power, 
  ThermometerSun, 
  Fan,
  Lock,
  LockOpen,
  Blinds,
  Volume2,
  VolumeX,
  Play,
  Pause,
  DoorOpen,
  DoorClosed,
  Tv,
  Sun,
  Moon,
  Droplets,
  Flame,
  Shield,
  ShieldOff,
  Camera,
  Zap,
  Speaker,
  ChevronUp,
  ChevronDown,
  Minus,
  Plus
} from 'lucide-react';
import { Device, DeviceType } from '../types';

interface MiniCardProps {
  device: Device;
  onCommand: (deviceId: string, command: string, args?: any[]) => void;
  compact?: boolean; // Extra compact for floorplan overlay
}

// ═══════════════════════════════════════════════════════════════════════════
// SWITCH / LIGHT MINI CARD - Simple on/off toggle
// ═══════════════════════════════════════════════════════════════════════════
export function SwitchMiniCard({ device, onCommand, compact }: MiniCardProps) {
  const isOn = device.state?.switch === 'on' || device.state?.isOn;
  
  const toggle = (e: React.MouseEvent) => {
    console.log(`[MiniCard] 🖱️ CLICK detected on ${device.name} (${device.id})`);
    console.log(`[MiniCard] 📞 Calling onCommand(${device.id}, ${isOn ? 'off' : 'on'})`);
    e.stopPropagation();
    onCommand(device.id, isOn ? 'off' : 'on');
  };

  return (
    <div 
      onClick={toggle}
      className={`cursor-pointer transition-all duration-300 ${
        compact ? 'p-2' : 'p-3'
      } rounded-xl ${
        isOn 
          ? 'bg-yellow-500 text-yellow-900 shadow-lg shadow-yellow-500/50' 
          : 'bg-gray-800/90 text-gray-400 hover:bg-gray-700'
      }`}
    >
      <div className="flex items-center gap-2">
        {device.type === DeviceType.LIGHT ? (
          <Lightbulb size={compact ? 18 : 22} className={isOn ? 'fill-current' : ''} />
        ) : (
          <Power size={compact ? 18 : 22} />
        )}
        {!compact && (
          <span className="text-xs font-medium truncate max-w-[60px]">
            {isOn ? 'ON' : 'OFF'}
          </span>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DIMMER MINI CARD - On/off + level control
// ═══════════════════════════════════════════════════════════════════════════
export function DimmerMiniCard({ device, onCommand, compact }: MiniCardProps) {
  const isOn = device.state?.switch === 'on' || device.state?.isOn;
  const level = device.state?.level || 0;
  const [showSlider, setShowSlider] = useState(false);

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCommand(device.id, isOn ? 'off' : 'on');
  };

  const setLevel = (newLevel: number) => {
    onCommand(device.id, 'setLevel', [Math.max(0, Math.min(100, newLevel))]);
  };

  return (
    <div 
      className={`cursor-pointer transition-all duration-300 ${
        compact ? 'p-2' : 'p-3'
      } rounded-xl ${
        isOn 
          ? 'bg-yellow-500 text-yellow-900 shadow-lg shadow-yellow-500/50' 
          : 'bg-gray-800/90 text-gray-400 hover:bg-gray-700'
      }`}
      onClick={toggle}
      onContextMenu={(e) => { e.preventDefault(); setShowSlider(!showSlider); }}
    >
      <div className="flex items-center gap-2">
        <Lightbulb size={compact ? 18 : 22} className={isOn ? 'fill-current' : ''} />
        {!compact && (
          <span className="text-xs font-medium">
            {isOn ? `${level}%` : 'OFF'}
          </span>
        )}
      </div>
      
      {/* Level controls - show on long press / right click */}
      {showSlider && (
        <div 
          className="absolute top-full left-1/2 -translate-x-1/2 mt-2 p-2 bg-gray-900 rounded-lg shadow-xl border border-white/20 z-50"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setLevel(level - 10)}
              className="p-1 bg-white/10 rounded hover:bg-white/20"
            >
              <Minus size={14} />
            </button>
            <span className="text-xs w-8 text-center text-white">{level}%</span>
            <button 
              onClick={() => setLevel(level + 10)}
              className="p-1 bg-white/10 rounded hover:bg-white/20"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// RGB/CCT MINI CARD - Color light with basic controls
// ═══════════════════════════════════════════════════════════════════════════
export function RgbMiniCard({ device, onCommand, compact }: MiniCardProps) {
  const isOn = device.state?.switch === 'on' || device.state?.isOn;
  const level = device.state?.level || 0;
  const hue = device.state?.hue || 0;
  const sat = device.state?.saturation || 100;

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCommand(device.id, isOn ? 'off' : 'on');
  };

  // Convert HSL to background color
  const bgColor = isOn ? `hsl(${hue}, ${sat}%, ${50 + level/4}%)` : undefined;

  return (
    <div 
      onClick={toggle}
      className={`cursor-pointer transition-all duration-300 ${
        compact ? 'p-2' : 'p-3'
      } rounded-xl ${
        isOn 
          ? 'text-white shadow-lg' 
          : 'bg-gray-800/90 text-gray-400 hover:bg-gray-700'
      }`}
      style={isOn ? { backgroundColor: bgColor, boxShadow: `0 8px 24px ${bgColor}80` } : undefined}
    >
      <div className="flex items-center gap-2">
        <Sun size={compact ? 18 : 22} className={isOn ? 'fill-current' : ''} />
        {!compact && (
          <span className="text-xs font-medium">
            {isOn ? `${level}%` : 'OFF'}
          </span>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// THERMOSTAT MINI CARD - Temperature display + setpoint
// ═══════════════════════════════════════════════════════════════════════════
export function ThermostatMiniCard({ device, onCommand, compact }: MiniCardProps) {
  const temp = device.state?.temperature || 0;
  const setpoint = device.state?.heatingSetpoint || device.state?.coolingSetpoint || device.state?.setpoint || 22;
  const mode = device.state?.thermostatMode || 'auto';

  const adjustSetpoint = (delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    onCommand(device.id, 'setHeatingSetpoint', [setpoint + delta]);
  };

  return (
    <div className={`transition-all duration-300 ${
      compact ? 'p-2' : 'p-3'
    } rounded-xl bg-gradient-to-br from-blue-600/80 to-orange-500/80 text-white`}>
      <div className="flex items-center gap-2">
        <ThermometerSun size={compact ? 18 : 22} />
        <div className="flex flex-col">
          <span className="text-sm font-bold">{temp}°</span>
          {!compact && (
            <div className="flex items-center gap-1">
              <button onClick={(e) => adjustSetpoint(-1, e)} className="p-0.5 hover:bg-white/20 rounded">
                <Minus size={10} />
              </button>
              <span className="text-[10px]">{setpoint}°</span>
              <button onClick={(e) => adjustSetpoint(1, e)} className="p-0.5 hover:bg-white/20 rounded">
                <Plus size={10} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// AC MINI CARD - Air conditioner with temp + mode
// ═══════════════════════════════════════════════════════════════════════════
export function AcMiniCard({ device, onCommand, compact }: MiniCardProps) {
  const isOn = device.state?.switch === 'on';
  const temp = device.state?.coolingSetpoint || 24;
  const mode = device.state?.thermostatMode || 'cool';

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCommand(device.id, isOn ? 'off' : 'on');
  };

  return (
    <div 
      onClick={toggle}
      className={`cursor-pointer transition-all duration-300 ${
        compact ? 'p-2' : 'p-3'
      } rounded-xl ${
        isOn 
          ? 'bg-cyan-500 text-cyan-900 shadow-lg shadow-cyan-500/50' 
          : 'bg-gray-800/90 text-gray-400 hover:bg-gray-700'
      }`}
    >
      <div className="flex items-center gap-2">
        <Fan size={compact ? 18 : 22} className={isOn ? 'animate-spin' : ''} style={isOn ? { animationDuration: '3s' } : undefined} />
        {!compact && (
          <span className="text-xs font-medium">
            {isOn ? `${temp}°` : 'OFF'}
          </span>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// BLIND MINI CARD - Window shade with up/down/stop
// ═══════════════════════════════════════════════════════════════════════════
export function BlindMiniCard({ device, onCommand, compact }: MiniCardProps) {
  const position = device.state?.position || device.state?.level || 0;
  const shade = device.state?.windowShade || 'unknown';
  const isOpen = shade === 'open' || position > 50;

  return (
    <div className={`transition-all duration-300 ${
      compact ? 'p-2' : 'p-3'
    } rounded-xl bg-gray-800/90 text-gray-300`}>
      <div className="flex items-center gap-1">
        <Blinds size={compact ? 18 : 22} />
        {!compact && (
          <div className="flex flex-col gap-0.5">
            <button 
              onClick={(e) => { e.stopPropagation(); onCommand(device.id, 'open'); }}
              className="p-0.5 hover:bg-white/20 rounded"
            >
              <ChevronUp size={12} />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onCommand(device.id, 'close'); }}
              className="p-0.5 hover:bg-white/20 rounded"
            >
              <ChevronDown size={12} />
            </button>
          </div>
        )}
        {compact && <span className="text-[10px]">{position}%</span>}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// LOCK MINI CARD - Lock/unlock toggle
// ═══════════════════════════════════════════════════════════════════════════
export function LockMiniCard({ device, onCommand, compact }: MiniCardProps) {
  const isLocked = device.state?.lock === 'locked' || device.state?.isLocked;

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCommand(device.id, isLocked ? 'unlock' : 'lock');
  };

  return (
    <div 
      onClick={toggle}
      className={`cursor-pointer transition-all duration-300 ${
        compact ? 'p-2' : 'p-3'
      } rounded-xl ${
        isLocked 
          ? 'bg-green-600 text-white shadow-lg shadow-green-500/50' 
          : 'bg-red-600 text-white shadow-lg shadow-red-500/50'
      }`}
    >
      <div className="flex items-center gap-2">
        {isLocked ? <Lock size={compact ? 18 : 22} /> : <LockOpen size={compact ? 18 : 22} />}
        {!compact && (
          <span className="text-xs font-medium">
            {isLocked ? 'LOCKED' : 'OPEN'}
          </span>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MEDIA MINI CARD - Play/pause + volume
// ═══════════════════════════════════════════════════════════════════════════
export function MediaMiniCard({ device, onCommand, compact }: MiniCardProps) {
  const isPlaying = device.state?.transportStatus === 'playing';
  const volume = device.state?.volume || device.state?.level || 50;
  const muted = device.state?.mute === 'muted' || device.state?.mute === true;

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCommand(device.id, isPlaying ? 'pause' : 'play');
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCommand(device.id, muted ? 'unmute' : 'mute');
  };

  return (
    <div className={`transition-all duration-300 ${
      compact ? 'p-2' : 'p-3'
    } rounded-xl bg-purple-600/80 text-white`}>
      <div className="flex items-center gap-2">
        <button onClick={togglePlay} className="hover:scale-110 transition-transform">
          {isPlaying ? <Pause size={compact ? 18 : 22} /> : <Play size={compact ? 18 : 22} />}
        </button>
        {!compact && (
          <button onClick={toggleMute} className="hover:scale-110 transition-transform">
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TV MINI CARD - Power toggle
// ═══════════════════════════════════════════════════════════════════════════
export function TvMiniCard({ device, onCommand, compact }: MiniCardProps) {
  const isOn = device.state?.switch === 'on' || device.state?.tvPower === 'on';

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCommand(device.id, isOn ? 'off' : 'on');
  };

  return (
    <div 
      onClick={toggle}
      className={`cursor-pointer transition-all duration-300 ${
        compact ? 'p-2' : 'p-3'
      } rounded-xl ${
        isOn 
          ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/50' 
          : 'bg-gray-800/90 text-gray-400 hover:bg-gray-700'
      }`}
    >
      <div className="flex items-center gap-2">
        <Tv size={compact ? 18 : 22} />
        {!compact && (
          <span className="text-xs font-medium">
            {isOn ? 'ON' : 'OFF'}
          </span>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// CONTACT SENSOR MINI CARD - Door/window state (read-only)
// ═══════════════════════════════════════════════════════════════════════════
export function ContactMiniCard({ device, compact }: Omit<MiniCardProps, 'onCommand'>) {
  const isOpen = device.state?.contact === 'open';

  return (
    <div className={`transition-all duration-300 ${
      compact ? 'p-2' : 'p-3'
    } rounded-xl ${
      isOpen 
        ? 'bg-orange-500 text-orange-900' 
        : 'bg-green-600/80 text-white'
    }`}>
      <div className="flex items-center gap-2">
        {isOpen ? <DoorOpen size={compact ? 18 : 22} /> : <DoorClosed size={compact ? 18 : 22} />}
        {!compact && (
          <span className="text-xs font-medium">
            {isOpen ? 'OPEN' : 'CLOSED'}
          </span>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MOTION SENSOR MINI CARD - Motion state (read-only)
// ═══════════════════════════════════════════════════════════════════════════
export function MotionMiniCard({ device, compact }: Omit<MiniCardProps, 'onCommand'>) {
  const active = device.state?.motion === 'active';

  return (
    <div className={`transition-all duration-300 ${
      compact ? 'p-2' : 'p-3'
    } rounded-xl ${
      active 
        ? 'bg-yellow-500 text-yellow-900 animate-pulse' 
        : 'bg-gray-700/80 text-gray-400'
    }`}>
      <div className="flex items-center gap-2">
        {active ? <Shield size={compact ? 18 : 22} /> : <ShieldOff size={compact ? 18 : 22} />}
        {!compact && (
          <span className="text-xs font-medium">
            {active ? 'MOTION' : 'CLEAR'}
          </span>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// TEMPERATURE SENSOR MINI CARD - Display only
// ═══════════════════════════════════════════════════════════════════════════
export function TemperatureMiniCard({ device, compact }: Omit<MiniCardProps, 'onCommand'>) {
  const temp = device.state?.temperature || 0;

  return (
    <div className={`transition-all duration-300 ${
      compact ? 'p-2' : 'p-3'
    } rounded-xl bg-gradient-to-br from-blue-500/80 to-red-500/80 text-white`}>
      <div className="flex items-center gap-1">
        <ThermometerSun size={compact ? 16 : 20} />
        <span className={`font-bold ${compact ? 'text-xs' : 'text-sm'}`}>{temp}°</span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// HUMIDITY SENSOR MINI CARD - Display only
// ═══════════════════════════════════════════════════════════════════════════
export function HumidityMiniCard({ device, compact }: Omit<MiniCardProps, 'onCommand'>) {
  const humidity = device.state?.humidity || 0;

  return (
    <div className={`transition-all duration-300 ${
      compact ? 'p-2' : 'p-3'
    } rounded-xl bg-cyan-600/80 text-white`}>
      <div className="flex items-center gap-1">
        <Droplets size={compact ? 16 : 20} />
        <span className={`font-bold ${compact ? 'text-xs' : 'text-sm'}`}>{humidity}%</span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// SCENE MINI CARD - Activate scene
// ═══════════════════════════════════════════════════════════════════════════
export function SceneMiniCard({ device, onCommand, compact }: MiniCardProps) {
  const [activating, setActivating] = useState(false);

  const activate = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActivating(true);
    onCommand(device.id, 'on');
    setTimeout(() => setActivating(false), 1500);
  };

  return (
    <div 
      onClick={activate}
      className={`cursor-pointer transition-all duration-300 ${
        compact ? 'p-2' : 'p-3'
      } rounded-xl ${
        activating 
          ? 'bg-purple-500 text-white scale-95' 
          : 'bg-purple-600/50 text-purple-200 hover:bg-purple-600/70'
      }`}
    >
      <div className="flex items-center gap-2">
        <Moon size={compact ? 18 : 22} className={activating ? 'animate-spin' : ''} />
        {!compact && (
          <span className="text-xs font-medium truncate max-w-[50px]">
            {device.name}
          </span>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// CAMERA MINI CARD - Show camera icon (tap to view)
// ═══════════════════════════════════════════════════════════════════════════
export function CameraMiniCard({ device, compact }: Omit<MiniCardProps, 'onCommand'>) {
  const isOnline = device.state?.status !== 'offline';

  return (
    <div className={`transition-all duration-300 ${
      compact ? 'p-2' : 'p-3'
    } rounded-xl ${
      isOnline 
        ? 'bg-green-600/80 text-white' 
        : 'bg-red-600/80 text-white'
    }`}>
      <div className="flex items-center gap-2">
        <Camera size={compact ? 18 : 22} />
        {!compact && (
          <span className="text-xs font-medium">
            {isOnline ? 'LIVE' : 'OFF'}
          </span>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// ENERGY MINI CARD - Power consumption display
// ═══════════════════════════════════════════════════════════════════════════
export function EnergyMiniCard({ device, compact }: Omit<MiniCardProps, 'onCommand'>) {
  const power = device.state?.power || 0;

  return (
    <div className={`transition-all duration-300 ${
      compact ? 'p-2' : 'p-3'
    } rounded-xl bg-amber-600/80 text-white`}>
      <div className="flex items-center gap-1">
        <Zap size={compact ? 16 : 20} />
        <span className={`font-bold ${compact ? 'text-xs' : 'text-sm'}`}>{power}W</span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT - Get correct mini card for device type
// ═══════════════════════════════════════════════════════════════════════════
export function FloorplanMiniCard({ device, onCommand, compact = true }: MiniCardProps) {
  const type = device.type;

  switch (type) {
    case DeviceType.LIGHT:
      return <SwitchMiniCard device={device} onCommand={onCommand} compact={compact} />;
    
    case DeviceType.DIMMER:
      return <DimmerMiniCard device={device} onCommand={onCommand} compact={compact} />;
    
    case DeviceType.RGB_CCT:
      return <RgbMiniCard device={device} onCommand={onCommand} compact={compact} />;
    
    case DeviceType.SWITCH:
      return <SwitchMiniCard device={device} onCommand={onCommand} compact={compact} />;
    
    case DeviceType.THERMOSTAT:
      return <ThermostatMiniCard device={device} onCommand={onCommand} compact={compact} />;
    
    case DeviceType.AC:
      return <AcMiniCard device={device} onCommand={onCommand} compact={compact} />;
    
    case DeviceType.BLIND:
      return <BlindMiniCard device={device} onCommand={onCommand} compact={compact} />;
    
    case DeviceType.LOCK:
      return <LockMiniCard device={device} onCommand={onCommand} compact={compact} />;
    
    case DeviceType.MEDIA:
    case DeviceType.AVR:
    case DeviceType.SOUNDSMART:
      return <MediaMiniCard device={device} onCommand={onCommand} compact={compact} />;
    
    case DeviceType.TV:
    case DeviceType.SAMSUNG_TV:
      return <TvMiniCard device={device} onCommand={onCommand} compact={compact} />;
    
    case DeviceType.CONTACT:
      return <ContactMiniCard device={device} compact={compact} />;
    
    case DeviceType.MOTION:
    case DeviceType.PRESENCE:
      return <MotionMiniCard device={device} compact={compact} />;
    
    case DeviceType.TEMPERATURE:
      return <TemperatureMiniCard device={device} compact={compact} />;
    
    case DeviceType.HUMIDITY:
      return <HumidityMiniCard device={device} compact={compact} />;
    
    case DeviceType.SCENE:
      return <SceneMiniCard device={device} onCommand={onCommand} compact={compact} />;
    
    case DeviceType.CAMERA:
      return <CameraMiniCard device={device} compact={compact} />;
    
    case DeviceType.ENERGY:
      return <EnergyMiniCard device={device} compact={compact} />;
    
    default:
      // Fallback to simple switch
      return <SwitchMiniCard device={device} onCommand={onCommand} compact={compact} />;
  }
}

export default FloorplanMiniCard;
