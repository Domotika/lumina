import React, { useState, useEffect, useCallback } from 'react';
import { Device, Room } from '../types';
import { GlassCard } from './GlassCard';
import {
  Power, Home, ArrowLeft, VolumeX, Volume1,
  ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
  Circle, Play, Youtube, MonitorPlay,
} from 'lucide-react';

// ponytail: serviço ADB local (Omarchy) que controla o projetor via adb.
// base URL hardcoded — showroom roda na mesma LAN (192.168.2.x). Se o Omarchy
// mudar de IP ou o serviço sair da LAN, trocar só esta constante.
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
  }, [call]);

  // Só busca o status uma vez ao montar — nada de loop com onUpdate
  useEffect(() => { refresh(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const act = async (action: string) => {
    await call(action);
    if (action === 'power' || action === 'sleep' || action === 'wake') {
      await refresh();
    }
  };

  const togglePower = async () => {
    await call('power');
    await refresh();
    onUpdate(device.id, { isOn: !awake });
  };

  const btn = 'flex items-center justify-center rounded-lg border border-white/10 bg-white/5 hover:bg-white/15 active:scale-95 transition-all text-white/80 disabled:opacity-40';

  return (
    <GlassCard
      className="w-full h-full p-4 flex flex-col gap-2.5"
      active={awake === true}
      activeTint="amber"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <MonitorPlay size={18} className="text-amber-300 shrink-0" />
          <h3 className="font-medium text-white text-sm truncate">{device.name}</h3>
        </div>
        <span className={`text-[10px] font-semibold shrink-0 ${awake ? 'text-emerald-300' : 'text-white/40'}`}>
          {awake === null ? '...' : awake ? '● Ligado' : '● Desligado'}
        </span>
      </div>

      {/* Power */}
      <button
        onClick={togglePower}
        disabled={busy}
        className={`w-full py-3 rounded-xl text-sm font-semibold border transition-all flex items-center justify-center gap-2 ${
          awake
            ? 'bg-amber-500/20 text-amber-200 border-amber-500/40 hover:bg-amber-500/30'
            : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
        }`}
      >
        <Power size={16} /> {awake ? 'Desligar' : 'Ligar'}
      </button>

      {/* Volume */}
      <div className="grid grid-cols-3 gap-2">
        <button className={`${btn} py-2 text-xs`} onClick={() => act('vol_down')}><Volume1 size={15} /> −</button>
        <button className={`${btn} py-2 text-xs`} onClick={() => act('mute')}><VolumeX size={15} /></button>
        <button className={`${btn} py-2 text-xs`} onClick={() => act('vol_up')}>+ <Volume1 size={15} /></button>
      </div>

      {/* D-pad + apps */}
      <div className="flex gap-2">
        {/* D-pad */}
        <div className="grid grid-cols-3 grid-rows-3 gap-1 flex-1">
          <span />
          <button className={btn} onClick={() => act('up')}><ChevronUp size={16} /></button>
          <span />
          <button className={btn} onClick={() => act('left')}><ChevronLeft size={16} /></button>
          <button className={`${btn} text-amber-300`} onClick={() => act('ok')}><Circle size={14} /></button>
          <button className={btn} onClick={() => act('right')}><ChevronRight size={16} /></button>
          <span />
          <button className={btn} onClick={() => act('down')}><ChevronDown size={16} /></button>
          <span />
        </div>

        {/* Apps + nav */}
        <div className="flex flex-col gap-2 w-[42%]">
          <div className="grid grid-cols-2 gap-1.5">
            <button className={`${btn} py-2 text-[11px]`} onClick={() => act('home')}><Home size={14} /></button>
            <button className={`${btn} py-2 text-[11px]`} onClick={() => act('back')}><ArrowLeft size={14} /></button>
          </div>
          <button className={`${btn} py-2 text-[11px] gap-1.5`} onClick={() => act('jellyfin')}><Play size={14} /> Jellyfin</button>
          <button className={`${btn} py-2 text-[11px] gap-1.5`} onClick={() => act('youtube')}><Youtube size={14} /> YouTube</button>
        </div>
      </div>
    </GlassCard>
  );
};
