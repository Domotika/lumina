import React, { useState } from 'react';
import { Device, Room } from '../types';
import { GlassCard } from './GlassCard';
import { sendHubitatCommand } from '../services/hubitatService';
import { Droplets, Flame, Power } from 'lucide-react';

/**
 * ValveCard — card para válvula de gás/água (Moes TS0601_TZE284 valve).
 * capability Valve + atributo `valve` (open/closed). Comandos open/close.
 * É essencialmente um switch de duas posições com estado visual forte
 * (verde = aberto / âmbar = fechado).
 */
interface ValveCardProps {
  device: Device;
  onUpdate: (id: string, newState: Partial<Device['state']>) => void;
  onBeforeCommand?: () => void;
  allDevices: Device[];
  rooms?: Room[];
  onDuplicate?: (device: Device) => void;
  onRename?: (id: string, name: string) => void;
  onAssignAction?: (id: string, roomId: string) => void;
  onDelete?: (id: string) => void;
}

export const ValveCard: React.FC<ValveCardProps> = ({
  device,
  onUpdate,
  onBeforeCommand,
}) => {
  const [isChanging, setIsChanging] = useState(false);

  const isOpen = device.state.isOn === true || device.state.valve === 'open';
  const hubitatId = device.hubitatId;

  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isChanging) return;
    setIsChanging(true);
    onBeforeCommand?.();
    const cmd = isOpen ? 'close' : 'open';
    await sendHubitatCommand(hubitatId, cmd);
    onUpdate(device.id, { isOn: !isOpen, valve: isOpen ? 'closed' : 'open' });
    setTimeout(() => setIsChanging(false), 500);
  };

  return (
    <GlassCard
      className="w-full h-full p-5 flex flex-col items-center justify-center gap-4 cursor-pointer active:scale-[0.98] transition-transform"
      onClick={handleToggle}
      active={isOpen}
      activeTint="amber"
    >
      <div
        className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 ${
          isOpen
            ? 'bg-sky-400/20 text-sky-300 shadow-[0_0_25px_rgba(56,189,248,0.4)]'
            : 'bg-amber-400/15 text-amber-300 shadow-[0_0_25px_rgba(251,191,36,0.25)]'
        }`}
      >
        <Droplets size={30} />
      </div>

      <div className="text-center">
        <h3 className="font-medium text-white text-base leading-tight">{device.name}</h3>
        <p className={`text-[11px] mt-1 font-semibold ${isOpen ? 'text-sky-300' : 'text-amber-300'}`}>
          {isOpen ? '● Aberta' : '● Fechada'}
        </p>
      </div>

      <button
        onClick={handleToggle}
        disabled={isChanging}
        className={`w-full py-2.5 rounded-xl text-xs font-medium border transition-all flex items-center justify-center gap-2 ${
          isOpen
            ? 'bg-sky-500/20 text-sky-200 border-sky-500/40 hover:bg-sky-500/30'
            : 'bg-amber-500/20 text-amber-200 border-amber-500/40 hover:bg-amber-500/30'
        }`}
      >
        <Power size={14} />
        {isOpen ? 'Fechar' : 'Abrir'}
      </button>
    </GlassCard>
  );
};
