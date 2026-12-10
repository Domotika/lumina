import { DeviceType } from '../types';

// ============================================================================
// DEVICE DETECTOR — Score-based detection (replaces fragile if/else chain)
// ============================================================================

interface DetectorRule {
  capabilities?: Record<string, number>;      // capability -> weight
  attributes?: Record<string, number>;        // attribute name -> weight
  namePatterns?: RegExp[];                    // regex patterns on device name/label
  manufacturers?: string[];                   // manufacturer names (lowercase)
  models?: string[];                          // model names (lowercase)
  minScore: number;                           // minimum score to match
  exclusive?: boolean;                        // if true, stops checking other types
}

interface HubitatDeviceInput {
  id: string;
  label: string;
  name: string;
  model?: string;
  manufacturer?: string;
  capabilities: string[];
  attributes: Array<{ name: string; currentValue: any }>;
}

const DETECTORS: Record<DeviceType, DetectorRule> = {
  // 1. Specific models (highest priority)
  [DeviceType.MOTION]: {
    models: ['sml001', 'sml002'],
    minScore: 100,
    exclusive: true,
  },
  [DeviceType.PRESENCE]: {
    namePatterns: [/mmwave/i, /radar/i],
    models: ['ts0601', 'ts0225'],
    minScore: 100,
    exclusive: true,
  },

  // 2. Molsmart IR/RF Remotes
  [DeviceType.IR_REMOTE]: {
    capabilities: { pushablebutton: 15 },
    namePatterns: [/molsmart/i, /gw8/i, /gw3/i, /ir\s/i, /\sir/i, /\(irweb\)/i, /infravermelho/i],
    manufacturers: ['molsmart'],
    attributes: { tv: 10, samsungtv: 10, thermostat: 10 },
    minScore: 15,
    exclusive: false,
  },

  // 3. Blind child switches (detected as SWITCH) - handled by fallback SWITCH with name patterns
  // 4. Molsmart child buttons (TV, AC, Audio)
  [DeviceType.BUTTON]: {
    capabilities: { switch: 5 },
    namePatterns: [
      /^tv\s[-]/i,
      /^ac\s[-]/i,
      /^audio\s[-]/i,
      /[-]\s(power|mute|volume|channel|hdmi|netflix|youtube|amazon|ir)$/i,
    ],
    minScore: 15,
    exclusive: false,
  },

  // 5. Cameras (v1.6)
  [DeviceType.CAMERA]: {
    capabilities: { imagecapture: 10, videostream: 10 },
    namePatterns: [/camera/i, /câmera/i, /cam\s/i, /ipcam/i],
    minScore: 10,
    exclusive: false,
  },

  // 6. Energy Meters (v1.6)
  [DeviceType.ENERGY]: {
    capabilities: { powermeter: 10, energymeter: 10 },
    namePatterns: [/energy/i, /energia/i, /power\s*meter/i, /medidor/i],
    minScore: 10,
    exclusive: false,
  },

  // 7. Security Sensors
  [DeviceType.WATER]: {
    capabilities: { watersensor: 15, 'water sensor': 15 },
    minScore: 15,
    exclusive: false,
  },
  [DeviceType.SMOKE]: {
    capabilities: { smokedetector: 15, smokesensor: 15, carbonmonoxidedetector: 15, carbondioxidesensor: 15 },
    minScore: 15,
    exclusive: false,
  },
  [DeviceType.LOCK]: {
    capabilities: { lock: 15 },
    minScore: 15,
    exclusive: false,
  },

  // 8. Siren/Alarm (v1.6.1)
  [DeviceType.SIREN]: {
    capabilities: { alarm: 10, tone: 8, chime: 8 },
    namePatterns: [/siren/i, /sirene/i, /alarme\s*sonoro/i],
    minScore: 10,
    exclusive: false,
  },

  // 9. Matter/Contact Sensors (v1.6.1)
  [DeviceType.CONTACT]: {
    capabilities: { contactsensor: 15, 'contact sensor': 15 },
    namePatterns: [/contact/i, /door/i, /window/i, /porta/i, /janela/i],
    attributes: { contact: 10 },
    minScore: 15,
    exclusive: false,
  },
  [DeviceType.HUMIDITY]: {
    capabilities: { relativehumiditymeasurement: 10, 'relative humidity measurement': 10 },
    minScore: 10,
    exclusive: false,
  },
  [DeviceType.TEMPERATURE]: {
    capabilities: { temperaturemeasurement: 10, 'temperature measurement': 10 },
    minScore: 10,
    exclusive: false,
  },
  [DeviceType.ILLUMINANCE]: {
    capabilities: { illuminancemeasurement: 10, 'illuminance measurement': 10 },
    namePatterns: [/lux/i, /light\s*sensor/i, /sensor\s*de\s*luz/i, /luminosidade/i],
    minScore: 10,
    exclusive: false,
  },
  [DeviceType.MATTER_SENSOR]: {
    manufacturers: ['matter', 'aqara', 'tuya'],
    attributes: { temperature: 5, humidity: 5, contact: 5 },
    minScore: 10,
    exclusive: false,
  },

  // 10. Blinds/Shades (v1.6.1 - before TV/AC)
  [DeviceType.BLIND]: {
    capabilities: { windowshade: 15, windowblind: 15, 'window shade': 15, 'window blind': 15, switchlevel: 8, switch: 5 },
    namePatterns: [/persiana/i, /cortina/i, /blind/i, /shade/i],
    minScore: 15,
    exclusive: false,
  },

  // 11. TVs (before AC)
  [DeviceType.SAMSUNG_TV]: {
    capabilities: { samsungtv: 20, audiovolume: 10 },
    namePatterns: [/samsung/i],
    minScore: 20,
    exclusive: false,
  },
  [DeviceType.TV]: {
    capabilities: { tv: 20, audiovolume: 10 },
    attributes: { channel: 8, mediaplayerstatus: 8, currentapp: 8, transportstatus: 8 },
    namePatterns: [/tv\s/i, /\stv/i, /lg\s/i, /samsung/i, /webos/i],
    minScore: 15,
    exclusive: false,
  },

  // 12. SoundSmart/Multiroom Audio (v1.6)
  [DeviceType.SOUNDSMART]: {
    capabilities: { musicplayer: 10, audiovolume: 10, pushablebutton: 5 },
    namePatterns: [/soundsmart/i, /molsmart\s*audio/i],
    minScore: 15,
    exclusive: false,
  },

  // 13. Audio/AVR/Multiroom (generic)
  [DeviceType.AVR]: {
    capabilities: { audiovolume: 10, musicplayer: 8 },
    namePatterns: [/receiver/i, /avr/i, /sonos/i, /multiroom/i, /group\s[-]/i],
    minScore: 10,
    exclusive: false,
  },

  // 14. AC/Thermostat (after TV)
  [DeviceType.AC]: {
    capabilities: { 
      thermostat: 15, 
      thermostatmode: 12, 
      thermostatcooling: 10, 
      thermostatheating: 10, 
      thermostatsetpoint: 10, 
      thermostatfanmode: 8 
    },
    attributes: { 
      thermostatmode: 10, 
      thermostatsetpoint: 8, 
      coolingsetpoint: 8, 
      heatingsetpoint: 8, 
      thermostatfanmode: 6, 
      thermostatoperatingstate: 6 
    },
    namePatterns: [/\b(ar|ac)\b/i, /clima/i, /split/i],
    minScore: 12,
    exclusive: false,
  },

  // 15. THERMOSTAT (separate from AC for generic thermostats)
  [DeviceType.THERMOSTAT]: {
    capabilities: { thermostat: 15, thermostatmode: 10 },
    attributes: { thermostatmode: 8, thermostatsetpoint: 8 },
    minScore: 10,
    exclusive: false,
  },

  // 16. Motion/Presence Sensors
  [DeviceType.MOTION]: {
    capabilities: { motionsensor: 15, 'motion sensor': 15 },
    minScore: 15,
    exclusive: false,
  },
  [DeviceType.PRESENCE]: {
    capabilities: { presencesensor: 15, 'presence sensor': 15 },
    minScore: 15,
    exclusive: false,
  },

  // 17. Lighting
  [DeviceType.RGB_CCT]: {
    capabilities: { colorcontrol: 10, colortemperature: 10, colormode: 8 },
    attributes: { colortemperature: 8, hue: 6, saturation: 6 },
    namePatterns: [/rgb/i, /rgbw/i, /rgbww/i],
    minScore: 10,
    exclusive: false,
  },
  [DeviceType.POOL]: {
    // Tholz SmartPool: o PAI declara os atributos heat0* (heat0Mode/heat0On/heat0Setpoint/heat0Temp/heat0T1/heat0T2)
    attributes: { heat0: 25 },
    namePatterns: [/tholz/i, /smartpool/i, /piscina/i, /aquecedor/i, /pool/i],
    minScore: 20,
    exclusive: false,
  },
  [DeviceType.DIMMER]: {
    capabilities: { switchlevel: 12, changelevel: 10 },
    attributes: { level: 5 },
    namePatterns: [/dimmer/i],
    minScore: 10,
    exclusive: false,
  },
  [DeviceType.LIGHT]: {
    capabilities: { switch: 5, colorcontrol: 5, colortemperature: 5 },
    namePatterns: [/luz/i, /led/i, /abajur/i, /light/i, /lustre/i, /arandela/i, /spot/i, /lamp/i],
    minScore: 5,
    exclusive: false,
  },

  // 18. MEDIA (generic media players)
  [DeviceType.MEDIA]: {
    capabilities: { musicplayer: 10, mediavolume: 8 },
    namePatterns: [/media/i, /player/i],
    minScore: 10,
    exclusive: false,
  },

  // 19. SCENE (fallback)
  [DeviceType.SCENE]: {
    capabilities: { pushablebutton: 5, holdablebutton: 5 },
    namePatterns: [/cena/i, /scene/i, /botão/i, /button/i],
    minScore: 5,
    exclusive: false,
  },

  // 20. Switch (fallback - also catches blind children, molsmart relays)
  [DeviceType.SWITCH]: {
    capabilities: { switch: 5 },
    namePatterns: [
      /relay/i, 
      /switch[-]0[1-9]/i,
      // Blind child switches
      /^subir\s.+(cortina|persiana|blind)/i,
      /^parar\s.+(cortina|persiana|blind)/i,
      /^descer\s.+(cortina|persiana|blind)/i,
      /(cortina|persiana|blind)\s[-]\s(subir|parar|descer|up|stop|down)/i,
    ],
    minScore: 5,
    exclusive: false,
  },
};

// ============================================================================
// SCORING ENGINE
// ============================================================================

function calculateScore(device: HubitatDeviceInput, rule: DetectorRule): number {
  let score = 0;

  // Capabilities
  const caps = device.capabilities.map(c => c.toLowerCase());
  if (rule.capabilities) {
    for (const [cap, weight] of Object.entries(rule.capabilities)) {
      if (caps.includes(cap.toLowerCase())) {
        score += weight;
      }
    }
  }

  // Attributes
  if (rule.attributes) {
    const attrNames = device.attributes
      .map(a => a.name?.toLowerCase() || '')
      .filter(Boolean);
    for (const [attr, weight] of Object.entries(rule.attributes)) {
      if (attrNames.some(a => a.includes(attr.toLowerCase()))) {
        score += weight;
      }
    }
  }

  // Name/Label patterns
  const label = (device.label || device.name || '').toLowerCase();
  if (rule.namePatterns) {
    for (const pattern of rule.namePatterns) {
      if (pattern.test(label)) {
        score += 10; // base weight for name match
        break; // only count once per rule
      }
    }
  }

  // Manufacturer
  if (rule.manufacturers) {
    const mfr = (device.manufacturer || '').toLowerCase();
    if (rule.manufacturers.some(m => mfr.includes(m))) {
      score += 8;
    }
  }

  // Model
  if (rule.models) {
    const model = (device.model || '').toLowerCase();
    if (rule.models.some(m => model.includes(m))) {
      score += 10;
    }
  }

  return score;
}

export function detectDeviceType(device: HubitatDeviceInput): DeviceType {
  const scores: Array<{ type: DeviceType; score: number }> = [];

  for (const [type, rule] of Object.entries(DETECTORS)) {
    const score = calculateScore(device, rule);
    if (score >= rule.minScore) {
      scores.push({ type: type as DeviceType, score });
    }
  }

  // Sort by score descending
  scores.sort((a, b) => b.score - a.score);

  // Check for exclusive matches (highest priority)
  for (const { type, score } of scores) {
    const rule = DETECTORS[type];
    if (rule.exclusive && score >= rule.minScore) {
      return type;
    }
  }

  // Return highest scoring non-exclusive match
  if (scores.length > 0) {
    return scores[0].type;
  }

  // Default fallback
  return DeviceType.SWITCH;
}

// ============================================================================
// ADAPTER — Converts Hubitat API response to HubitatDeviceInput
// ============================================================================

export function adaptHubitatDevice(item: any): HubitatDeviceInput {
  return {
    id: item.id,
    label: item.label || item.name || '',
    name: item.name || '',
    model: item.model || '',
    manufacturer: item.manufacturer || '',
    capabilities: item.capabilities || [],
    attributes: Array.isArray(item.attributes) 
      ? item.attributes 
      : Object.entries(item.attributes || {}).map(([name, currentValue]) => ({ name, currentValue })),
  };
}

// ============================================================================
// LEGACY COMPATIBILITY — Wrapper for existing mapHubitatTypeToAppType
// ============================================================================

export function mapHubitatTypeToAppType(
  capabilities: string[] | string, 
  name: string, 
  model?: string, 
  manufacturer?: string, 
  attributes?: string[]
): DeviceType {
  // Convert old format to new format
  const caps = Array.isArray(capabilities) 
    ? capabilities.map(c => c.toLowerCase()) 
    : (typeof capabilities === 'string' ? [capabilities.toLowerCase()] : []);
  
  const attrs = (attributes || []).map(a => a.toLowerCase());
  
  const device: HubitatDeviceInput = {
    id: '',
    label: name,
    name: name,
    model: model || '',
    manufacturer: manufacturer || '',
    capabilities: caps,
    attributes: attrs.map(a => ({ name: a, currentValue: true })),
  };

  return detectDeviceType(device);
}