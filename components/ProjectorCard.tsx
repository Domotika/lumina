import React, { useState, useEffect, useCallback } from 'react';
import { Device, Room } from '../types';
import { GlassCard } from './GlassCard';
import {
  Power, Home, ArrowLeft, VolumeX, Volume1,
  ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
  Circle, Play, Youtube, MonitorPlay,
} from 'lucide-react';

// ponytail: serviço ADB local (Omarchy) que controla o projetor via adb.
const ADB_BASE = 'http://192.168.2.254:8092';

interface ProjectorCardProps {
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

export const ProjectorCard: React.FC<ProjectorCardProps> = ({
  device, onUpdate, onBeforeCommand,
}) => {
  const [awake, setAwake] = useState<boolean | null>(null);
  const [currentApp, setCurrentApp] = useState<string>('');
  const [busy, setBusy] = useState(false);

  const call = useCallback(async (action: string) => {
    onBeforeCommand?.();
    setBusy(true);
    try {
      const r = await fetch(`${ADB_BASE}/${action}`, { signal: AbortSignal.timeout(12000) });
      return await r.json();
    } catch {
      return null;
    } finally {
      setBusy(false);
    }
  }, [onBeforeCommand]);

  const refresh = useCallback(async () => {
    const j = await call('status');
    if (j && typeof j.awake === 'boolean') setAwake(j.awake);
    if (j && typeof j.app === 'string') setCurrentApp(j.app);
  }, [call]);

  useEffect(() => { refresh(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const act = async (action: string) => {
    await call(action);
    if (action === 'power' || action === 'sleep' || action === 'wake') await refresh();
  };

  const togglePower = async () => {
    await call('power');
    await refresh();
    onUpdate(device.id, { isOn: !awake });
  };

  const btn = 'flex items-center justify-center rounded-lg border border-white/10 bg-white/5 hover:bg-white/15 active:scale-95 transition-all text-white/80 disabled:opacity-40';

  return (
    <GlassCard
      className="w-full h-full p-4 flex flex-col gap-3"
      active={awake === true}
      activeTint="amber"
    >
      {/* Header: nome + power toggle circular (padrão AC) */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <MonitorPlay size={18} className="text-amber-300 shrink-0" />
          <h3 className="font-medium text-white text-sm truncate">{device.name}</h3>
        </div>
        <button
          onClick={togglePower}
          disabled={busy}
          className={`p-2.5 rounded-full transition-all duration-300 shrink-0 flex items-center justify-center border ${
            awake
              ? 'bg-green-500/20 text-green-400 border-green-500/50 shadow-[0_0_15px_rgba(34,197,94,0.3)]'
              : 'bg-white/10 text-white/50 border-white/10 hover:text-white'
          }`}
        >
          <Power size={20} />
        </button>
      </div>

      {/* Exibindo agora — linha maior */}
      <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-white/80">
        <Play size={14} className="shrink-0 text-amber-300" />
        {awake === null
          ? <span className="text-white/40 text-xs">conectando...</span>
          : awake
            ? <span className="truncate">{currentApp || 'Em execução'}</span>
            : <span className="text-white/40 text-xs">Desligado</span>}
      </div>

      {/* D-pad central */}
      <div className="flex flex-col items-center gap-1.5 flex-1 justify-center">
        <button className={`${btn} w-12 h-12`} onClick={() => act('up')}><ChevronUp size={20} /></button>
        <div className="flex items-center gap-2">
          <button className={`${btn} w-12 h-12`} onClick={() => act('left')}><ChevronLeft size={20} /></button>
          <button className={`${btn} w-16 h-16 text-amber-300`} onClick={() => act('ok')}><Circle size={24} /></button>
          <button className={`${btn} w-12 h-12`} onClick={() => act('right')}><ChevronRight size={20} /></button>
        </div>
        <button className={`${btn} w-12 h-12`} onClick={() => act('down')}><ChevronDown size={20} /></button>
      </div>

      {/* Volume */}
      <div className="grid grid-cols-3 gap-2">
        <button className={`${btn} py-2 text-xs`} onClick={() => act('vol_down')}><Volume1 size={15} /> −</button>
        <button className={`${btn} py-2 text-xs`} onClick={() => act('mute')}><VolumeX size={15} /></button>
        <button className={`${btn} py-2 text-xs`} onClick={() => act('vol_up')}>+ <Volume1 size={15} /></button>
      </div>

      {/* Nav */}
      <div className="grid grid-cols-2 gap-2">
        <button className={`${btn} py-2 text-[12px]`} onClick={() => act('home')}><Home size={14} /> Início</button>
        <button className={`${btn} py-2 text-[12px]`} onClick={() => act('back')}><ArrowLeft size={14} /> Voltar</button>
      </div>

      {/* Apps — botões grandes */}
      <div className="grid grid-cols-2 gap-2">
        <button className={`${btn} py-2.5 text-[13px] gap-1.5`} onClick={() => act('jellyfin')}><Play size={15} /> Jellyfin</button>
        <button className={`${btn} py-2.5 text-[13px] gap-1.5`} onClick={() => act('youtube')}><Youtube size={15} /> YouTube</button>
      </div>
    </GlassCard>
  );
};
