import React, { useState, useEffect, useRef } from 'react';
import { Device, Room } from '../types';
import { GlassCard } from './GlassCard';
import { sendHubitatCommand } from '../services/hubitatService';
import {
  Waves, Flame, Fan, Lightbulb, Power, Settings, Minus, Plus,
  PenLine, ArrowRightLeft, Copy, Trash2, X, Save, Thermometer
} from 'lucide-react';

/**
 * PoolControllerCard — card para o controlador de piscina Tholz SmartConnect (TCP).
 * Cobre o driver inteiro: aquecimento (heat0), bombas (filtro/aux1/aux2) e iluminação RGBW.
 *
 * Comandos do driver: heatOn/heatOff, setHeatMode, heatUp1C/heatDown1C,
 * filterOn/filterOff, aux1On/aux1Off, aux2On/aux2Off,
 * lightsOn/lightsOff, setLightBrightness, chooseLightColor.
 */

interface PoolControllerCardProps {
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

const HEAT_MODES = ['Off', 'Ligado', 'Automático', 'Econômico', 'Aquecer', 'Resfriar'];

const LIGHT_COLORS: Array<{ name: string; hex: string }> = [
  { name: 'RED', hex: '#FC2A00' },
  { name: 'GREEN', hex: '#04FC00' },
  { name: 'BLUE', hex: '#005CFC' },
  { name: 'YELLOW', hex: '#FCFC00' },
  { name: 'PINK', hex: '#F800FC' },
  { name: 'ORANGE', hex: '#F2A616' },
  { name: 'WHITE', hex: '#FFFFFF' },
];

export const PoolControllerCard: React.FC<PoolControllerCardProps> = ({
  device,
  onUpdate,
  onBeforeCommand,
  allDevices,
  rooms = [],
  onDuplicate,
  onRename,
  onAssignAction,
  onDelete,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showRename, setShowRename] = useState(false);
  const [showMove, setShowMove] = useState(false);
  const [newName, setNewName] = useState(device.name);
  const [selectedRoomId, setSelectedRoomId] = useState(device.roomId);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setShowMenu(false);
    };
    if (showMenu) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMenu]);

  const send = (command: string, args?: (string | number)[]) => {
    onBeforeCommand?.();
    sendHubitatCommand(device.hubitatId, command, args);
  };

  const s = device.state;

  // ── Estado derivado ──
  const heatOn = s.heat0On === 'on' || (s.heat0Mode && s.heat0Mode !== 'Off');
  const heatTemp = s.heat0Temp ?? s.temperature;
  const heatMode = s.heat0Mode || 'Off';
  const lightsOn = s.lights === 'on';
  const filterOn = s.filter === 'on';
  const aux1On = s.aux1 === 'on';
  const aux2On = s.aux2 === 'on';
  const brightness = s.lightBrightness ?? s.level ?? 0;

  const toggleHeat = () => {
    const next = !heatOn;
    onUpdate(device.id, { heat0On: next ? 'on' : 'off' });
    send(next ? 'heatOn' : 'heatOff');
  };

  const toggleLights = () => {
    const next = !lightsOn;
    onUpdate(device.id, { lights: next ? 'on' : 'off' });
    send(next ? 'lightsOn' : 'lightsOff');
  };

  const togglePump = (key: 'filter' | 'aux1' | 'aux2', current: boolean, onCmd: string, offCmd: string) => {
    const next = !current;
    onUpdate(device.id, { [key]: next ? 'on' : 'off' });
    send(next ? onCmd : offCmd);
  };

  const Toggle: React.FC<{ on: boolean; onToggle: () => void; label: string; icon: React.ReactNode }> = ({ on, onToggle, label, icon }) => (
    <button
      onClick={onToggle}
      className={`flex-1 rounded-lg px-2 py-2 flex flex-col items-center gap-1 border transition-all ${
        on ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : 'bg-white/5 text-white/40 border-white/10 hover:bg-white/10'
      }`}
    >
      {icon}
      <span className="text-[9px] uppercase tracking-wide">{label}</span>
      <span className={`text-[9px] font-semibold ${on ? 'text-emerald-300' : 'text-white/30'}`}>{on ? 'Ligado' : 'Desligado'}</span>
    </button>
  );

  return (
    <GlassCard className="w-full max-w-xs mx-auto p-4 flex flex-col gap-3 bg-black/40 border-white/10 relative">
      {/* ── Modais (renomear / mover) ── */}
      {showRename && (
        <div className="absolute inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-6 rounded-2xl">
          <div className="w-full max-w-xs space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="text-sm font-bold uppercase text-white">Renomear</span>
              <button onClick={() => setShowRename(false)}><X size={18} className="text-white/50" /></button>
            </div>
            <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-xs text-white" autoFocus />
            <button onClick={() => { if (onRename && newName.trim()) { onRename(device.id, newName.trim()); setShowRename(false); } }} className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg text-xs"><Save size={14} className="inline mr-2" />Salvar</button>
          </div>
        </div>
      )}
      {showMove && (
        <div className="absolute inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-6 rounded-2xl">
          <div className="w-full max-w-xs space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <span className="text-sm font-bold uppercase text-white">Mover para</span>
              <button onClick={() => setShowMove(false)}><X size={18} className="text-white/50" /></button>
            </div>
            <select value={selectedRoomId} onChange={(e) => setSelectedRoomId(e.target.value)} className="w-full bg-white/10 border border-white/20 rounded-lg p-3 text-xs text-white">
              {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
            <button onClick={() => { if (onAssignAction) { onAssignAction(device.id, selectedRoomId); setShowMove(false); } }} className="w-full bg-purple-600 text-white font-bold py-3 rounded-lg text-xs"><ArrowRightLeft size={14} className="inline mr-2" />Mover</button>
          </div>
        </div>
      )}

      {/* ── Header ── */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-full bg-sky-500/20 text-sky-300"><Waves size={18} /></div>
          <div>
            <h2 className="text-sm font-medium text-white">{device.name}</h2>
            <p className="text-[9px] text-white/40 uppercase tracking-widest">Piscina · Tholz</p>
          </div>
        </div>
        <div className="relative">
          <button onClick={() => setShowMenu(!showMenu)} className="p-2 rounded-full bg-white/5 text-white/30 hover:text-white transition-all"><Settings size={14} /></button>
          {showMenu && (
            <div ref={menuRef} className="absolute top-8 right-0 w-36 bg-black/90 border border-white/10 rounded-lg shadow-2xl z-50 overflow-hidden">
              <button onClick={() => { setShowMenu(false); setShowRename(true); }} className="w-full text-left px-3 py-2 text-[10px] hover:bg-white/10 flex items-center gap-2"><PenLine size={12} />Renomear</button>
              <button onClick={() => { setShowMenu(false); onDuplicate?.(device); }} className="w-full text-left px-3 py-2 text-[10px] hover:bg-white/10 flex items-center gap-2"><Copy size={12} />Duplicar</button>
              <button onClick={() => { setShowMenu(false); setShowMove(true); }} className="w-full text-left px-3 py-2 text-[10px] hover:bg-white/10 flex items-center gap-2"><ArrowRightLeft size={12} />Mover</button>
              {onDelete && (
                <button onClick={() => { setShowMenu(false); onDelete(device.id); }} className="w-full text-left px-3 py-2 text-[10px] text-red-400 hover:bg-white/10 flex items-center gap-2"><Trash2 size={12} />Excluir</button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Aquecimento ── */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-wide text-white/50 flex items-center gap-1.5"><Flame size={12} className="text-orange-400" />Aquecimento</span>
          <button onClick={toggleHeat} className={`w-9 h-5 rounded-full transition-colors ${heatOn ? 'bg-orange-500' : 'bg-white/20'}`}>
            <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${heatOn ? 'translate-x-4' : 'translate-x-0.5'}`} />
          </button>
        </div>

        <div className="flex items-end justify-center gap-1">
          <span className="text-3xl font-light text-white">{heatTemp != null ? heatTemp.toFixed(1) : '--'}</span>
          <span className="text-xs text-white/50 mb-1">°C</span>
        </div>

        <div className="flex items-center justify-center gap-2">
          <button onClick={() => send('heatDown1C')} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 border border-white/10"><Minus size={14} /></button>
          <div className="text-center min-w-[72px]">
            <div className="flex items-center justify-center gap-0.5 text-white/60"><Thermometer size={10} /><span className="text-[9px]">Alvo</span></div>
            <span className="text-sm font-medium text-white">{s.heat0Setpoint != null ? `${s.heat0Setpoint.toFixed(1)}°` : '--'}</span>
          </div>
          <button onClick={() => send('heatUp1C')} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 border border-white/10"><Plus size={14} /></button>
        </div>

        <select
          value={heatMode}
          onChange={(e) => { const v = e.target.value; onUpdate(device.id, { heat0Mode: v, heat0On: v === 'Off' ? 'off' : 'on' }); send('setHeatMode', [v]); }}
          className="w-full bg-black/30 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none"
        >
          {HEAT_MODES.map(m => <option key={m} value={m}>{m}</option>)}
        </select>

        {(s.heat0T1 != null || s.heat0T2 != null) && (
          <div className="flex justify-center gap-4 text-[9px] text-white/40">
            {s.heat0T1 != null && <span>T1 {s.heat0T1.toFixed(1)}°</span>}
            {s.heat0T2 != null && <span>T2 {s.heat0T2.toFixed(1)}°</span>}
          </div>
        )}
      </div>

      {/* ── Bombas ── */}
      <div className="space-y-1">
        <span className="text-[10px] uppercase tracking-wide text-white/50 flex items-center gap-1.5"><Fan size={12} className="text-cyan-400" />Bombas</span>
        <div className="flex gap-2">
          <Toggle on={filterOn} onToggle={() => togglePump('filter', filterOn, 'filterOn', 'filterOff')} label="Filtro" icon={<Fan size={14} />} />
          <Toggle on={aux1On} onToggle={() => togglePump('aux1', aux1On, 'aux1On', 'aux1Off')} label="Aux 1" icon={<Power size={14} />} />
          <Toggle on={aux2On} onToggle={() => togglePump('aux2', aux2On, 'aux2On', 'aux2Off')} label="Aux 2" icon={<Power size={14} />} />
        </div>
      </div>

      {/* ── Iluminação RGBW ── */}
      <div className="bg-white/5 border border-white/10 rounded-xl p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-wide text-white/50 flex items-center gap-1.5"><Lightbulb size={12} className="text-yellow-400" />Iluminação</span>
          <button onClick={toggleLights} className={`w-9 h-5 rounded-full transition-colors ${lightsOn ? 'bg-yellow-500' : 'bg-white/20'}`}>
            <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform ${lightsOn ? 'translate-x-4' : 'translate-x-0.5'}`} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="range"
            min={0}
            max={100}
            value={brightness}
            onChange={(e) => { const v = parseInt(e.target.value); onUpdate(device.id, { lightBrightness: v, lights: v > 0 ? 'on' : 'off' }); }}
            onMouseUp={(e) => send('setLightBrightness', [parseInt((e.target as HTMLInputElement).value)])}
            onTouchEnd={(e) => send('setLightBrightness', [parseInt((e.target as HTMLInputElement).value)])}
            className="flex-1 accent-yellow-400"
          />
          <span className="text-[10px] text-white/60 w-8 text-right">{brightness}%</span>
        </div>

        <div className="flex justify-between">
          {LIGHT_COLORS.map(c => (
            <button
              key={c.name}
              onClick={() => { onUpdate(device.id, { lightColorRGB: c.hex }); send('chooseLightColor', [c.name]); }}
              title={c.name}
              className="w-6 h-6 rounded-full border border-white/20 transition-transform hover:scale-110"
              style={{ backgroundColor: c.hex, boxShadow: `0 0 6px ${c.hex}66` }}
            />
          ))}
        </div>
      </div>
    </GlassCard>
  );
};

export default PoolControllerCard;
