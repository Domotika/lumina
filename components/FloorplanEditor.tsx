import React, { useState, useRef, useEffect } from 'react';
import { 
  Lightbulb, 
  ThermometerSun, 
  DoorOpen, 
  Shield, 
  Camera,
  Power,
  X,
  Save,
  Upload,
  Trash2,
  Eye,
  Settings,
  Cog,
  ChevronLeft,
  ChevronRight,
  Plus,
  Home,
  Building2,
  Trees,
  Car,
  Bed,
  UtensilsCrossed,
  Bath,
  Sofa
} from 'lucide-react';
import { Device, DeviceType } from '../types';
import { FloorplanMiniCard } from './FloorplanMiniCards';

// Types
interface FloorplanElement {
  id: string;
  type: 'state-icon' | 'state-label' | 'image';
  deviceId: string;
  deviceName: string;
  deviceType: string;
  position: { top: number; left: number }; // Percentage
  icon?: string;
  size?: number;
  stateFilter?: {
    on: string;
    off: string;
  };
}

interface FloorplanPage {
  id: string;
  name: string;
  icon: string; // Icon name
  image: string; // Base64 or URL
  elements: FloorplanElement[];
}

interface FloorplanConfig {
  pages: FloorplanPage[];
  activePageIndex: number;
  createdAt: string;
}

interface FloorplanEditorProps {
  devices: Device[];
  onDeviceCommand: (deviceId: string, command: string) => void;
  className?: string;
}

// Icon mapping for page types
const pageIcons: Record<string, React.ReactNode> = {
  home: <Home size={16} />,
  building: <Building2 size={16} />,
  garden: <Trees size={16} />,
  garage: <Car size={16} />,
  bedroom: <Bed size={16} />,
  kitchen: <UtensilsCrossed size={16} />,
  bathroom: <Bath size={16} />,
  living: <Sofa size={16} />,
  default: <Home size={16} />
};

// Default CSS filters
const defaultFilters = {
  on: 'brightness(1.2) saturate(1.3) drop-shadow(0 0 8px rgba(255, 200, 0, 0.8))',
  off: 'brightness(0.5) saturate(0.5) grayscale(0.5)'
};

// Create empty page
const createEmptyPage = (name: string = 'Nova Planta', icon: string = 'home'): FloorplanPage => ({
  id: `page_${Date.now()}`,
  name,
  icon,
  image: '',
  elements: []
});

export function FloorplanEditor({ devices, onDeviceCommand, className = '' }: FloorplanEditorProps) {
  const [config, setConfig] = useState<FloorplanConfig>({
    pages: [createEmptyPage('Planta Principal')],
    activePageIndex: 0,
    createdAt: new Date().toISOString()
  });
  
  const [editMode, setEditMode] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showPageSettings, setShowPageSettings] = useState(false);
  const [showDeviceList, setShowDeviceList] = useState(false);
  const [pendingPosition, setPendingPosition] = useState<{top: number; left: number} | null>(null);
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [newPageName, setNewPageName] = useState('');
  const [newPageIcon, setNewPageIcon] = useState('home');
  
  const imageRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Current page helper
  const currentPage = config.pages[config.activePageIndex] || config.pages[0];
  const totalPages = config.pages.length;

  // Load config from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('lumina_floorplan_config_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Migration from old format
        if (parsed.image !== undefined && !parsed.pages) {
          // Old format - convert to new
          const migratedConfig: FloorplanConfig = {
            pages: [{
              id: 'page_migrated',
              name: parsed.name || 'Planta Principal',
              icon: 'home',
              image: parsed.image,
              elements: parsed.elements || []
            }],
            activePageIndex: 0,
            createdAt: parsed.createdAt || new Date().toISOString()
          };
          setConfig(migratedConfig);
          console.log('[Floorplan] Migrated old config to v2');
        } else {
          setConfig(parsed);
          console.log('[Floorplan] Loaded config with', parsed.pages?.length || 0, 'pages');
        }
      } catch (e) {
        console.error('[Floorplan] Failed to load config:', e);
      }
    } else {
      // Try loading old format
      const oldSaved = localStorage.getItem('lumina_floorplan_config');
      if (oldSaved) {
        try {
          const parsed = JSON.parse(oldSaved);
          const migratedConfig: FloorplanConfig = {
            pages: [{
              id: 'page_migrated',
              name: parsed.name || 'Planta Principal',
              icon: 'home',
              image: parsed.image || '',
              elements: parsed.elements || []
            }],
            activePageIndex: 0,
            createdAt: parsed.createdAt || new Date().toISOString()
          };
          setConfig(migratedConfig);
          console.log('[Floorplan] Migrated from v1 config');
        } catch (e) {
          console.error('[Floorplan] Failed to migrate config:', e);
        }
      }
    }
  }, []);

  // Save config to localStorage
  const saveConfig = (newConfig?: FloorplanConfig) => {
    const toSave = newConfig || config;
    localStorage.setItem('lumina_floorplan_config_v2', JSON.stringify(toSave));
    console.log('[Floorplan] Config saved!');
  };

  // Debug: log device state changes
  useEffect(() => {
    console.log('[Floorplan] Devices updated:', devices.length, 'total');
    devices.forEach(d => {
      if (d.type === 'switch' || d.type === 'light' || d.type === 'dimmer') {
        console.log(`[Floorplan] Device ${d.name}: ${d.state?.switch || 'unknown'}`);
      }
    });
  }, [devices]);

  // Navigation
  const goToPage = (index: number) => {
    if (index >= 0 && index < totalPages) {
      setConfig(prev => ({ ...prev, activePageIndex: index }));
      setSelectedElement(null);
    }
  };

  const nextPage = () => goToPage((config.activePageIndex + 1) % totalPages);
  const prevPage = () => goToPage((config.activePageIndex - 1 + totalPages) % totalPages);

  // Add new page
  const addPage = () => {
    const newPage = createEmptyPage(newPageName || `Planta ${totalPages + 1}`, newPageIcon);
    const newConfig = {
      ...config,
      pages: [...config.pages, newPage],
      activePageIndex: config.pages.length
    };
    setConfig(newConfig);
    saveConfig(newConfig);
    setNewPageName('');
    setShowPageSettings(false);
  };

  // Delete current page
  const deleteCurrentPage = () => {
    if (totalPages <= 1) {
      alert('Não é possível remover a última planta');
      return;
    }
    if (confirm(`Remover "${currentPage.name}"?`)) {
      const newPages = config.pages.filter((_, i) => i !== config.activePageIndex);
      const newConfig = {
        ...config,
        pages: newPages,
        activePageIndex: Math.min(config.activePageIndex, newPages.length - 1)
      };
      setConfig(newConfig);
      saveConfig(newConfig);
    }
  };

  // Handle image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      const newPages = [...config.pages];
      newPages[config.activePageIndex] = {
        ...currentPage,
        image: base64
      };
      const newConfig = { ...config, pages: newPages };
      setConfig(newConfig);
      saveConfig(newConfig);
      console.log('[Floorplan] Image uploaded for page:', currentPage.name);
    };
    reader.readAsDataURL(file);
  };

  // Handle click on image to place device
  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!editMode || !imageRef.current) return;

    const rect = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setPendingPosition({ top: y, left: x });
    setShowDeviceList(true);
  };

  // Add element at pending position
  const addElement = (device: Device) => {
    if (!pendingPosition) return;

    const newElement: FloorplanElement = {
      id: `element_${Date.now()}`,
      type: 'state-icon',
      deviceId: device.id,
      deviceName: device.name,
      deviceType: device.type,
      position: pendingPosition,
      size: 32,
      stateFilter: defaultFilters
    };

    const newPages = [...config.pages];
    newPages[config.activePageIndex] = {
      ...currentPage,
      elements: [...currentPage.elements, newElement]
    };
    const newConfig = { ...config, pages: newPages };
    setConfig(newConfig);
    saveConfig(newConfig);

    setShowDeviceList(false);
    setPendingPosition(null);
  };

  // Remove element
  const removeElement = (elementId: string) => {
    const newPages = [...config.pages];
    newPages[config.activePageIndex] = {
      ...currentPage,
      elements: currentPage.elements.filter(el => el.id !== elementId)
    };
    const newConfig = { ...config, pages: newPages };
    setConfig(newConfig);
    saveConfig(newConfig);
    setSelectedElement(null);
  };

  // Clear all elements from current page
  const clearCurrentPage = () => {
    if (confirm('Remover todos os dispositivos desta planta?')) {
      const newPages = [...config.pages];
      newPages[config.activePageIndex] = {
        ...currentPage,
        elements: []
      };
      const newConfig = { ...config, pages: newPages };
      setConfig(newConfig);
      saveConfig(newConfig);
    }
  };

  // Get full device object with memoization
  const getDevice = React.useCallback((deviceId: string): Device | undefined => {
    const device = devices.find(d => d.id === deviceId);
    if (device) {
      console.log(`[Floorplan] getDevice(${deviceId}): ${device.name}`);
      console.log('  → state:', JSON.stringify(device.state, null, 2));
      console.log('  → switch:', device.state?.switch, '| level:', device.state?.level);
    }
    return device;
  }, [devices]);

  // Handle command from mini-card
  const handleMiniCardCommand = (deviceId: string, command: string, args?: any[]) => {
    const device = devices.find(d => d.id === deviceId);
    console.log(`[Floorplan] 🔄 COMMAND: ${device?.name || deviceId} → ${command}`, args);
    console.log('  → Current state before command:', device?.state?.switch);
    onDeviceCommand(deviceId, command);
  };

  // Render light effect overlay (HA-style CSS blend)
  const renderLightEffect = (element: FloorplanElement) => {
    const device = getDevice(element.deviceId);
    if (!device) return null;

    const isOn = device.state?.switch === 'on' || device.state?.isOn;
    const level = device.state?.level || (isOn ? 100 : 0);
    const opacity = isOn ? Math.max(0.3, level / 100 * 0.8) : 0;
    
    // Different colors for different device types
    let lightColor = '#ffd60a'; // Default warm white
    if (device.type === 'light') {
      // RGB lights could have actual color here
      lightColor = '#ffd60a'; // Warm white
    } else if (device.type === 'dimmer') {
      lightColor = '#fff3cd'; // Slightly cooler
    }
    
    return (
      <div
        key={`light-${element.id}`}
        className="absolute transition-opacity duration-500 ease-in-out"
        style={{
          top: `${element.position.top}%`,
          left: `${element.position.left}%`,
          transform: 'translate(-50%, -50%)',
          opacity: opacity,
          pointerEvents: 'none',
          width: '120px',
          height: '120px',
          background: `radial-gradient(circle, ${lightColor}88 0%, ${lightColor}44 30%, transparent 70%)`,
          mixBlendMode: 'overlay',
          filter: `blur(8px) brightness(${isOn ? 1.2 : 0.8})`,
          borderRadius: '50%'
        }}
      />
    );
  };

  // Render element on floorplan
  const renderElement = (element: FloorplanElement) => {
    const device = getDevice(element.deviceId);
    const isSelected = selectedElement === element.id;

    if (!device) {
      return (
        <div
          key={element.id}
          className="absolute opacity-50"
          style={{
            top: `${element.position.top}%`,
            left: `${element.position.left}%`,
            transform: 'translate(-50%, -50%)',
            zIndex: 10
          }}
        >
          <div className="p-2 bg-red-500/50 rounded-lg text-white text-xs">?</div>
        </div>
      );
    }

    return (
      <div
        key={element.id}
        data-device-id={element.deviceId}
        className={`absolute transition-all duration-300 ${
          isSelected ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-transparent rounded-xl' : ''
        } ${editMode ? 'cursor-move' : 'cursor-pointer'}`}
        style={{
          top: `${element.position.top}%`,
          left: `${element.position.left}%`,
          transform: 'translate(-50%, -50%)',
          zIndex: isSelected ? 100 : 10
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (editMode) {
            e.preventDefault();
            setSelectedElement(isSelected ? null : element.id);
          }
        }}
        title={element.deviceName}
      >
        <div className={editMode ? 'border-2 border-dashed border-white/50 rounded-xl' : ''}>
          <FloorplanMiniCard 
            device={device}
            onCommand={handleMiniCardCommand}
            compact={true}
          />
        </div>
        
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 whitespace-nowrap pointer-events-none">
          <span className="text-[10px] bg-black/70 text-white px-1 py-0.5 rounded">
            {element.deviceName}
          </span>
        </div>

        {editMode && isSelected && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              removeElement(element.id);
            }}
            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 z-50"
          >
            <X size={12} />
          </button>
        )}
      </div>
    );
  };

  return (
    <div className={`relative ${className}`} style={{ height: 'calc(100vh - 200px)', maxHeight: '700px' }}>
      {/* Floorplan area */}
      <div className="absolute inset-0 bottom-16 overflow-hidden">
        {currentPage.image ? (
          <div
            ref={imageRef}
            className={`relative w-full h-full ${editMode ? 'cursor-crosshair' : 'cursor-default'}`}
            onClick={editMode ? handleImageClick : undefined}
          >
            {/* Background image */}
            <img
              src={currentPage.image}
              alt={currentPage.name}
              className="w-full h-full object-contain"
              draggable={false}
            />

            {/* Light effects overlay - behind elements */}
            <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 1 }}>
              {currentPage.elements
                .filter(el => {
                  const device = getDevice(el.deviceId);
                  return device && (device.type === 'switch' || device.type === 'dimmer' || device.type === 'light');
                })
                .map(el => renderLightEffect(el))
              }
            </div>

            {/* Elements overlay */}
            <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 20 }}>
              <div className="relative w-full h-full">
                {currentPage.elements.map(el => (
                  <div key={el.id} className="pointer-events-auto">
                    {renderElement(el)}
                  </div>
                ))}
              </div>
            </div>

            {/* Pending position marker */}
            {pendingPosition && (
              <div
                className="absolute w-4 h-4 bg-blue-500 rounded-full animate-pulse"
                style={{
                  top: `${pendingPosition.top}%`,
                  left: `${pendingPosition.left}%`,
                  transform: 'translate(-50%, -50%)'
                }}
              />
            )}

            {/* Edit mode indicator */}
            {editMode && (
              <div className="absolute top-4 left-4 bg-blue-500/80 text-white text-xs px-2 py-1 rounded">
                Clique para adicionar dispositivo
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-white/50">
            <Upload size={48} className="mb-4" />
            <p className="text-lg mb-2">Nenhuma imagem carregada</p>
            <p className="text-sm mb-4">Faça upload de uma planta ou render</p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 rounded-lg transition-colors"
            >
              Selecionar Imagem
            </button>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════════
            NAVIGATION ARROWS - Left & Right
        ══════════════════════════════════════════════════════════════════ */}
        {totalPages > 1 && (
          <>
            {/* Left Arrow */}
            <button
              onClick={prevPage}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-3 bg-black/40 hover:bg-black/60 backdrop-blur-sm rounded-full text-white/80 hover:text-white transition-all shadow-lg border border-white/10 hover:scale-110"
              title="Planta anterior"
            >
              <ChevronLeft size={28} />
            </button>

            {/* Right Arrow */}
            <button
              onClick={nextPage}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-black/40 hover:bg-black/60 backdrop-blur-sm rounded-full text-white/80 hover:text-white transition-all shadow-lg border border-white/10 hover:scale-110"
              title="Próxima planta"
            >
              <ChevronRight size={28} />
            </button>
          </>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          PAGE INDICATORS - Bottom (outside overflow container)
      ══════════════════════════════════════════════════════════════════ */}
      {totalPages > 1 && (
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex items-center gap-3 z-30 pb-2">
            {/* Dots on left */}
            <div className="flex gap-2">
              {config.pages.map((page, index) => (
                <button
                  key={page.id}
                  onClick={() => goToPage(index)}
                  className={`w-2.5 h-2.5 rounded-full transition-all ${
                    index === config.activePageIndex
                      ? 'bg-white scale-125'
                      : 'bg-white/40 hover:bg-white/60'
                  }`}
                  title={page.name}
                />
              ))}
            </div>
            
            {/* Page name + icon inline */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-black/60 backdrop-blur-sm rounded-full text-white text-sm font-medium border border-white/10">
              <span>{currentPage.name}</span>
              <span className="text-white/60">{pageIcons[currentPage.icon] || pageIcons.default}</span>
            </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          FLOATING SETTINGS BUTTON - Bottom right
      ══════════════════════════════════════════════════════════════════ */}
      <button
        onClick={() => setShowSettings(true)}
        className="absolute bottom-0 right-4 p-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full text-white/70 hover:text-white transition-all shadow-lg border border-white/10 mb-2"
        title="Configurações"
      >
        <Cog size={24} />
      </button>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* ══════════════════════════════════════════════════════════════════
          SETTINGS MODAL
      ══════════════════════════════════════════════════════════════════ */}
      {showSettings && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-900/95 border border-white/20 rounded-2xl p-6 w-80 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium">Configurações</h3>
              <button onClick={() => setShowSettings(false)} className="text-white/50 hover:text-white p-1">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Edit/View toggle */}
              <button
                onClick={() => { setEditMode(!editMode); if (!editMode) setShowSettings(false); }}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors ${
                  editMode 
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' 
                    : 'bg-white/5 text-white/70 hover:bg-white/10 border border-white/10'
                }`}
              >
                {editMode ? <Settings size={20} /> : <Eye size={20} />}
                <div className="text-left">
                  <p className="font-medium text-sm">{editMode ? 'Modo Edição' : 'Modo Visualização'}</p>
                  <p className="text-xs opacity-60">{editMode ? 'Clique para posicionar' : 'Clique para controlar'}</p>
                </div>
              </button>

              {/* Upload image for current page */}
              <button
                onClick={() => { fileInputRef.current?.click(); setShowSettings(false); }}
                className="w-full flex items-center gap-3 p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white/70 transition-colors"
              >
                <Upload size={20} />
                <div className="text-left">
                  <p className="font-medium text-sm">Trocar Imagem</p>
                  <p className="text-xs opacity-60">{currentPage.name}</p>
                </div>
              </button>

              {/* Add new page */}
              <button
                onClick={() => { setShowSettings(false); setShowPageSettings(true); }}
                className="w-full flex items-center gap-3 p-3 bg-green-500/10 hover:bg-green-500/20 border border-green-500/20 rounded-xl text-green-300 transition-colors"
              >
                <Plus size={20} />
                <div className="text-left">
                  <p className="font-medium text-sm">Adicionar Planta</p>
                  <p className="text-xs opacity-60">Novo andar ou área</p>
                </div>
              </button>

              {/* Page info */}
              <div className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-xl text-white/50">
                {pageIcons[currentPage.icon] || pageIcons.default}
                <div className="text-left">
                  <p className="font-medium text-sm text-white/70">{currentPage.elements.length} Dispositivos</p>
                  <p className="text-xs">{totalPages} planta{totalPages > 1 ? 's' : ''}</p>
                </div>
              </div>

              {/* Clear current page */}
              {currentPage.elements.length > 0 && (
                <button
                  onClick={() => { clearCurrentPage(); setShowSettings(false); }}
                  className="w-full flex items-center gap-3 p-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl text-red-300 transition-colors"
                >
                  <Trash2 size={20} />
                  <div className="text-left">
                    <p className="font-medium text-sm">Limpar Dispositivos</p>
                    <p className="text-xs opacity-60">Desta planta</p>
                  </div>
                </button>
              )}

              {/* Delete current page */}
              {totalPages > 1 && (
                <button
                  onClick={() => { deleteCurrentPage(); setShowSettings(false); }}
                  className="w-full flex items-center gap-3 p-3 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl text-red-300 transition-colors"
                >
                  <X size={20} />
                  <div className="text-left">
                    <p className="font-medium text-sm">Remover Planta</p>
                    <p className="text-xs opacity-60">{currentPage.name}</p>
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          ADD PAGE MODAL
      ══════════════════════════════════════════════════════════════════ */}
      {showPageSettings && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-900/95 border border-white/20 rounded-2xl p-6 w-80 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium">Nova Planta</h3>
              <button onClick={() => setShowPageSettings(false)} className="text-white/50 hover:text-white p-1">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Name input */}
              <div>
                <label className="text-xs text-white/50 mb-1 block">Nome</label>
                <input
                  type="text"
                  value={newPageName}
                  onChange={(e) => setNewPageName(e.target.value)}
                  placeholder="Ex: Segundo Andar"
                  className="w-full p-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-white/30 focus:border-blue-500/50 outline-none"
                />
              </div>

              {/* Icon selection */}
              <div>
                <label className="text-xs text-white/50 mb-2 block">Ícone</label>
                <div className="grid grid-cols-4 gap-2">
                  {Object.entries(pageIcons).filter(([k]) => k !== 'default').map(([key, icon]) => (
                    <button
                      key={key}
                      onClick={() => setNewPageIcon(key)}
                      className={`p-3 rounded-xl flex items-center justify-center transition-colors ${
                        newPageIcon === key
                          ? 'bg-blue-500/30 text-blue-300 border border-blue-500/50'
                          : 'bg-white/5 text-white/50 hover:bg-white/10 border border-white/10'
                      }`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>

              {/* Create button */}
              <button
                onClick={addPage}
                className="w-full p-3 bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/30 rounded-xl font-medium transition-colors"
              >
                Criar Planta
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════
          DEVICE SELECTION MODAL
      ══════════════════════════════════════════════════════════════════ */}
      {showDeviceList && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-gray-900 border border-white/20 rounded-xl p-4 w-96 max-h-[80vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium">Selecionar Dispositivo</h3>
              <button
                onClick={() => { setShowDeviceList(false); setPendingPosition(null); }}
                className="text-white/50 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-2">
              {devices.map(device => (
                <button
                  key={device.id}
                  onClick={() => addElement(device)}
                  className="w-full flex items-center gap-3 p-3 bg-white/5 hover:bg-white/10 rounded-lg text-left transition-colors"
                >
                  <div className="p-2 bg-white/10 rounded-lg">
                    <Lightbulb size={16} />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{device.name}</p>
                    <p className="text-xs text-white/50">{device.type}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-white/10 text-center text-xs text-white/40">
              Posição: {pendingPosition?.left.toFixed(1)}% x {pendingPosition?.top.toFixed(1)}%
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default FloorplanEditor;
