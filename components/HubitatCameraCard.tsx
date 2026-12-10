import React, { useState, useRef } from 'react';
import { Device } from '../types';
import { GlassCard } from './GlassCard';
import { Camera, RefreshCw, Maximize2, X } from 'lucide-react';

/**
 * Card para device de câmera RTSP que vem DIRETO do Hubitat (via Maker API /devices/all).
 * Diferente do CameraCard (que é pras câmeras locais do localStorage), este device não tem
 * `streamType`/`url`/`refreshInterval` — ele traz `imageUrl` (snapshot MJPG que o próprio
 * Hubitat gera em /hub2/videoStream/<id>.mjpg, sem precisar de auth de RTSP).
 */
interface HubitatCameraCardProps {
  device: Device;
}

export const HubitatCameraCard: React.FC<HubitatCameraCardProps> = ({ device }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const state = device.state as any;
  // O mapeamento de atributos (mapAttributesToState) grava imageUrl em `snapshotUrl`
  // e rtspUrl em `streamUrl`. imageUrl do Hubitat é relativo (ex: /hub2/videoStream/40.mjpg),
  // o browser resolve contra a origin (http://<hub-ip>/local/...), que é o próprio hub.
  const imageUrl = state?.snapshotUrl || state?.imageUrl || '';
  const status = state?.status || '';
  const name = device.name || 'Câmera';

  const handleFullscreen = () => {
    if (containerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
        setIsFullscreen(false);
      } else {
        containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      }
    }
  };

  return (
    <div ref={containerRef} className={`relative ${isFullscreen ? 'fixed inset-0 z-50 bg-black' : ''}`}>
      <GlassCard className={`relative overflow-hidden ${isFullscreen ? 'h-full rounded-none' : 'h-52'} group`}>
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-b from-black/70 to-transparent p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${hasError ? 'bg-red-500' : 'bg-green-500'} animate-pulse`} />
              <span className="text-xs font-medium text-white drop-shadow-md">{name}</span>
              <span className="px-1.5 py-0.5 bg-blue-500/50 rounded text-[8px] font-bold text-white">RTSP</span>
            </div>
            <button
              onClick={handleFullscreen}
              className="p-1.5 rounded-full bg-black/40 hover:bg-black/60 text-white/70 hover:text-white transition-colors opacity-0 group-hover:opacity-100"
              title={isFullscreen ? 'Sair' : 'Tela cheia'}
            >
              {isFullscreen ? <X size={12} /> : <Maximize2 size={12} />}
            </button>
          </div>
        </div>

        {/* Feed: snapshot MJPG do Hubitat */}
        <div className="relative w-full h-full bg-black flex items-center justify-center">
          {imageUrl && !hasError ? (
            <img
              key={refreshKey}
              src={imageUrl}
              alt={name}
              className={`w-full h-full ${isFullscreen ? 'object-contain max-h-screen' : 'object-cover'}`}
              onError={() => setHasError(true)}
            />
          ) : (
            <div className="text-center text-white/50">
              <Camera size={32} className="mx-auto mb-2 opacity-50" />
              <p className="text-xs">{hasError ? 'Stream indisponível' : status || 'Sem imagem'}</p>
              <button
                onClick={() => { setHasError(false); setRefreshKey(k => k + 1); }}
                className="mt-3 px-3 py-1.5 bg-white/10 rounded text-[10px] hover:bg-white/20 inline-flex items-center gap-1"
              >
                <RefreshCw size={10} /> Tentar novamente
              </button>
            </div>
          )}
        </div>

        {/* Live indicator */}
        <div className="absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/70 to-transparent p-3 flex items-center justify-between">
          <div className="px-2 py-0.5 bg-red-600 rounded text-[9px] font-bold text-white flex items-center gap-1">
            <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
            LIVE
          </div>
          <span className="text-[9px] text-white/50 truncate max-w-[60%]">{status}</span>
        </div>
      </GlassCard>
    </div>
  );
};

export default HubitatCameraCard;
