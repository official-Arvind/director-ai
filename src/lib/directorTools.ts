import { generateWithTools, type GeminiFunctionCall, type GeminiFunctionDeclaration } from './gemini';
import {
  saveBeatsBatch,
  saveScenesBatch,
  saveStory,
  saveToolLogsBatch,
} from './db';
import type {
  AnimationClip,
  BatchMode,
  BeatTone,
  CameraFocus,
  CameraMotion,
  CanvasDrawElement,
  Character,
  CharacterEmotion,
  CharacterOnStage,
  CharacterPose,
  DrawElementType,
  ElementAnimation,
  FxClipType,
  StagePalette,
  StagePreset,
  StageScene,
  Story,
  StoryBeat,
  StoryMemory,
  ToolCallLog,
  TransitionType,
  WeatherType,
  ZLayer,
} from './types';
import { STAGE_PRESETS } from './types';

export const DIRECTOR_TOOL_DECLARATIONS: GeminiFunctionDeclaration[] = [
  {
    name: 'set_scene_stage',
    description:
      'Create or switch to a live animated stage scene. Sets the title, act, atmosphere, weather, harmonious color palette, lighting, camera motion, and transition. Call this before drawing layers or writing beats for a new scene.',
    parameters: {
      type: 'OBJECT',
      properties: {
        title: { type: 'STRING', description: 'Evocative scene title, e.g. "Platform Nine in Amber Rain".' },
        actNumber: { type: 'INTEGER', description: 'Act number (1, 2, 3...).' },
        location: { type: 'STRING', description: 'Short physical setting label.' },
        timeOfDay: { type: 'STRING', description: 'e.g. midnight, dusk, dawn, twilight, golden_hour.' },
        weather: {
          type: 'STRING',
          enum: [
            'calm', 'rain', 'snow', 'embers', 'fog', 'starlight',
            'lightning', 'dust_motes', 'petals', 'aurora', 'neon_pulse', 'fireflies',
          ],
        },
        weatherIntensity: { type: 'NUMBER', description: '0.1 to 1.0' },
        skyTop: { type: 'STRING', description: 'Hex color for upper sky gradient.' },
        skyBottom: { type: 'STRING', description: 'Hex color for horizon sky gradient.' },
        ambient: { type: 'STRING', description: 'Hex color for atmospheric glow / mist.' },
        accent: { type: 'STRING', description: 'Hex accent color (e.g. #D8A96B warm amber).' },
        ground: { type: 'STRING', description: 'Hex color for foreground ground plane.' },
        lighting: { type: 'STRING', description: 'e.g. tungsten, chiaroscuro, moonlit, golden_hour, misty, backlit.' },
        cameraMotion: {
          type: 'STRING',
          enum: ['static', 'slow_zoom_in', 'slow_zoom_out', 'pan_left', 'pan_right', 'drift', 'handheld_shake', 'focus_pulse'],
        },
        transition: {
          type: 'STRING',
          enum: ['fade', 'iris', 'wipe', 'flash', 'ink_bleed'],
        },
      },
      required: ['title', 'actNumber', 'weather', 'skyTop', 'skyBottom', 'accent'],
    },
  },
  {
    name: 'draw_canvas_layer',
    description:
      'Draw an animated vector artwork element onto the current live canvas scene (normalized 0..1000 stage coordinates). Call this multiple times to compose layered atmospheric scenery, silhouettes, glowing moons, architectural SVG paths that draw themselves in, spotlights, and poetic kinetic text.',
    parameters: {
      type: 'OBJECT',
      properties: {
        elementId: { type: 'STRING', description: 'Short unique ID so animations can reference it.' },
        type: {
          type: 'STRING',
          enum: [
            'path', 'circle', 'ring', 'ellipse', 'rect', 'polygon', 'line', 'curve',
            'glow_orb', 'sun_moon', 'spotlight', 'silhouette_mountain', 'silhouette_city',
            'silhouette_tree', 'water_reflection', 'text_kinetic',
          ],
        },
        label: { type: 'STRING', description: 'Brief human description of what was drawn.' },
        layer: { type: 'STRING', enum: ['bg', 'mid', 'fg'] },
        x: { type: 'NUMBER', description: '0..1000 horizontal center or start.' },
        y: { type: 'NUMBER', description: '0..1000 vertical center or anchor.' },
        width: { type: 'NUMBER', description: 'Width in 0..1000 coords.' },
        height: { type: 'NUMBER', description: 'Height in 0..1000 coords.' },
        radius: { type: 'NUMBER', description: 'Radius for circle/ring/orb/sun_moon.' },
        x2: { type: 'NUMBER', description: 'End X for line/curve.' },
        y2: { type: 'NUMBER', description: 'End Y for line/curve.' },
        cx: { type: 'NUMBER', description: 'Control X for curve.' },
        cy: { type: 'NUMBER', description: 'Control Y for curve.' },
        d: { type: 'STRING', description: 'Valid SVG path d attribute in 0..1000 space when type is path.' },
        points: { type: 'STRING', description: 'SVG polygon points when type is polygon.' },
        text: { type: 'STRING', description: 'Short poetic phrase when type is text_kinetic.' },
        fill: { type: 'STRING', description: 'Hex/rgba fill or "none".' },
        stroke: { type: 'STRING', description: 'Hex/rgba stroke color.' },
        strokeWidth: { type: 'NUMBER', description: 'Stroke thickness (1..8).' },
        opacity: { type: 'NUMBER', description: '0..1 opacity.' },
        glow: { type: 'NUMBER', description: 'Glow blur radius 0..35.' },
        rotation: { type: 'NUMBER', description: 'Degrees rotation.' },
        animation: {
          type: 'STRING',
          enum: ['none', 'draw_in', 'fade_in', 'pulse', 'float', 'drift', 'spin', 'sway', 'flicker', 'orbit', 'wave', 'breathe', 'shake'],
        },
        animDuration: { type: 'NUMBER', description: 'Seconds per animation cycle.' },
        animDelay: { type: 'NUMBER', description: 'Seconds delay before animation starts.' },
      },
      required: ['type', 'layer', 'x', 'y'],
    },
  },
  {
    name: 'place_character_on_stage',
    description:
      'Place or reposition an animated character silhouette/actor on the current live canvas stage with pose, emotion, facing direction, and rim-light aura.',
    parameters: {
      type: 'OBJECT',
      properties: {
        characterId: { type: 'STRING', description: 'Exact ID from ACTIVE CAST.' },
        x: { type: 'NUMBER', description: '0..1000 horizontal stage position (e.g. 280 left, 720 right).' },
        y: { type: 'NUMBER', description: '0..1000 ground anchor (typically 700..790).' },
        scale: { type: 'NUMBER', description: '0.6 to 1.5 scale.' },
        facing: { type: 'STRING', enum: ['left', 'right'] },
        pose: { type: 'STRING', enum: ['standing', 'leaning', 'walking', 'kneeling', 'silhouetted', 'confronting', 'turning'] },
        emotion: {
          type: 'STRING',
          enum: ['calm', 'tense', 'angry', 'melancholy', 'joyful', 'afraid', 'mysterious', 'smirking', 'determined'],
        },
        auraColor: { type: 'STRING', description: 'Hex rim-light aura color.' },
        speaking: { type: 'BOOLEAN' },
      },
      required: ['characterId', 'x', 'y'],
    },
  },
  {
    name: 'add_custom_animation',
    description:
      'Trigger a cinematic animated FX clip on the live canvas OR attach keyframe motion to a drawn elementId.',
    parameters: {
      type: 'OBJECT',
      properties: {
        type: {
          type: 'STRING',
          enum: [
            'meteor_shower', 'ripple_pond', 'heartbeat_pulse', 'shatter',
            'lantern_rise', 'film_flash', 'spotlight_sweep', 'shockwave',
            'slash_arc', 'eclipse', 'rain_ripples', 'ink_bloom',
          ],
        },
        label: { type: 'STRING' },
        color: { type: 'STRING', description: 'Hex color tint for the animation.' },
        x: { type: 'NUMBER', description: 'Origin X 0..1000.' },
        y: { type: 'NUMBER', description: 'Origin Y 0..1000.' },
        intensity: { type: 'NUMBER', description: '0.3 to 1.8' },
        durationMs: { type: 'INTEGER', description: 'Duration in ms (1200..8000).' },
        loop: { type: 'BOOLEAN' },
        targetElementId: { type: 'STRING', description: 'Optional drawn element ID to animate.' },
      },
      required: ['type'],
    },
  },
  {
    name: 'write_story_beat',
    description:
      'Write a story beat directly onto the live canvas from ANY character POV (or "narrator"). Call this multiple times in order to weave a multi-POV scene or complete story in one single API call.',
    parameters: {
      type: 'OBJECT',
      properties: {
        characterId: { type: 'STRING', description: 'Character ID from ACTIVE CAST, or "narrator".' },
        beatTitle: { type: 'STRING', description: 'Short 2-5 word poetic beat title.' },
        content: { type: 'STRING', description: 'Vivid 2-4 sentence POV prose, internal thought, or dialogue.' },
        tone: {
          type: 'STRING',
          enum: ['whisper', 'confrontation', 'internal', 'action', 'revelation', 'tender', 'ominous', 'narration'],
        },
        cameraFocus: {
          type: 'STRING',
          enum: ['wide', 'left', 'center', 'right', 'closeup'],
        },
        durationMs: { type: 'INTEGER', description: 'Reading/film auto-play duration in ms (3800..9000).' },
        fxTrigger: {
          type: 'STRING',
          enum: [
            'meteor_shower', 'ripple_pond', 'heartbeat_pulse', 'shatter',
            'lantern_rise', 'film_flash', 'spotlight_sweep', 'shockwave',
            'slash_arc', 'eclipse', 'rain_ripples', 'ink_bloom',
          ],
        },
        cameraMotion: {
          type: 'STRING',
          enum: ['static', 'slow_zoom_in', 'slow_zoom_out', 'pan_left', 'pan_right', 'drift', 'handheld_shake', 'focus_pulse'],
        },
      },
      required: ['characterId', 'content'],
    },
  },
  {
    name: 'update_story_memory',
    description:
      'Compress the narrative state, relationship shifts, unresolved threads, and propose 3 next Director twist ideas. Call once at the end of every batch to keep future API calls ultra-compact.',
    parameters: {
      type: 'OBJECT',
      properties: {
        summary: { type: 'STRING', description: 'Concise 2-3 sentence summary of everything that happened so far.' },
        arcStage: { type: 'STRING', description: 'e.g. Inciting Incident, Rising Tension, Midpoint Reversal, Dark Night, Climax, Resolution.' },
        unresolvedThreads: {
          type: 'ARRAY',
          items: { type: 'STRING' },
          description: 'Up to 4 short open dramatic questions.',
        },
        twistSuggestions: {
          type: 'ARRAY',
          items: { type: 'STRING' },
          description: 'Exactly 3 crisp, clickable Director prompt ideas for the next act.',
        },
      },
      required: ['summary', 'arcStage', 'twistSuggestions'],
    },
  },
];

const clamp = (val: unknown, min: number, max: number, fallback: number): number => {
  const n = Number(val);
  if (Number.isNaN(n) || !Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
};

const NAMED_COLORS: Record<string, string> = {
  black: '#0E1015', white: '#F4EEE2', grey: '#7B808A', gray: '#7B808A', silver: '#C8CED6',
  gold: '#D8A96B', amber: '#D8A96B', brass: '#C9A96E', red: '#CF5C5C', crimson: '#A83240',
  rose: '#D97B8A', coral: '#E27D60', orange: '#E0824A', brown: '#5E4234', yellow: '#EBC86E',
  green: '#569870', sage: '#84A98C', teal: '#5FA8B2', cyan: '#7EC4CF', blue: '#3B6EA8',
  dark_blue: '#162845', midnight: '#0E1729', navy: '#14233C', slate: '#3D4859',
  purple: '#4B3A63', indigo: '#293059', lavender: '#9A8AB5',
};

const safeHex = (val: unknown, fallback: string): string => {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(trimmed)) return trimmed;
  if (/^rgba?\([\d\s.,%]+\)$/i.test(trimmed)) return trimmed;
  if (trimmed === 'none' || trimmed === 'transparent') return trimmed;
  const key = trimmed.toLowerCase().replace(/[\s-]+/g, '_');
  if (NAMED_COLORS[key]) return NAMED_COLORS[key];
  for (const [name, hex] of Object.entries(NAMED_COLORS)) {
    if (key.includes(name)) return hex;
  }
  return fallback;
};

const VALID_WEATHERS = new Set<WeatherType>([
  'calm', 'rain', 'snow', 'embers', 'fog', 'starlight',
  'lightning', 'dust_motes', 'petals', 'aurora', 'neon_pulse', 'fireflies',
]);

const VALID_CAMERAS = new Set<CameraMotion>([
  'static', 'slow_zoom_in', 'slow_zoom_out', 'pan_left', 'pan_right', 'drift', 'handheld_shake', 'focus_pulse',
]);

const VALID_TRANSITIONS = new Set<TransitionType>(['fade', 'iris', 'wipe', 'flash', 'ink_bleed']);

const VALID_ELEMENTS = new Set<DrawElementType>([
  'path', 'circle', 'ring', 'ellipse', 'rect', 'polygon', 'line', 'curve',
  'glow_orb', 'sun_moon', 'spotlight', 'silhouette_mountain', 'silhouette_city',
  'silhouette_tree', 'water_reflection', 'text_kinetic',
]);

const VALID_ANIMS = new Set<ElementAnimation>([
  'none', 'draw_in', 'fade_in', 'pulse', 'float', 'drift', 'spin', 'sway',
  'flicker', 'orbit', 'wave', 'breathe', 'shake',
]);

const VALID_FX = new Set<FxClipType>([
  'meteor_shower', 'ripple_pond', 'heartbeat_pulse', 'shatter',
  'lantern_rise', 'film_flash', 'spotlight_sweep', 'shockwave',
  'slash_arc', 'eclipse', 'rain_ripples', 'ink_bloom',
]);

const VALID_POSES = new Set<CharacterPose>([
  'standing', 'leaning', 'walking', 'kneeling', 'silhouetted', 'confronting', 'turning',
]);

const VALID_EMOTIONS = new Set<CharacterEmotion>([
  'calm', 'tense', 'angry', 'melancholy', 'joyful', 'afraid', 'mysterious', 'smirking', 'determined',
]);

const VALID_TONES = new Set<BeatTone>([
  'whisper', 'confrontation', 'internal', 'action', 'revelation', 'tender', 'ominous', 'narration',
]);

const VALID_FOCUS = new Set<CameraFocus>(['wide', 'left', 'center', 'right', 'closeup']);

export function summarizeToolCall(name: string, args: Record<string, unknown>, charMap: Record<string, Character>): string {
  switch (name) {
    case 'set_scene_stage':
      return `Stage "${String(args.title || 'Untitled')}" · Act ${Number(args.actNumber || 1)} · ${String(args.weather || 'calm')}`;
    case 'draw_canvas_layer':
      return `Draw ${String(args.type || 'shape')}${args.label ? ` — ${String(args.label)}` : ''} [${String(args.layer || 'mid')}]`;
    case 'place_character_on_stage': {
      const c = charMap[String(args.characterId || '')];
      return `Block ${c?.name || String(args.characterId || 'Actor')} (${String(args.pose || 'standing')}, ${String(args.emotion || 'calm')})`;
    }
    case 'add_custom_animation':
      return `FX ${String(args.type || 'pulse')}${args.label ? ` — ${String(args.label)}` : ''}`;
    case 'write_story_beat': {
      const cid = String(args.characterId || 'narrator');
      const who = cid === 'narrator' ? 'Narrator' : (charMap[cid]?.name || 'Character');
      return `POV ${who}${args.beatTitle ? ` · "${String(args.beatTitle)}"` : ''}`;
    }
    case 'update_story_memory':
      return `Memory compressed · ${String(args.arcStage || 'Updated')}`;
    default:
      return name;
  }
}

export interface ExecuteToolBatchResult {
  newScenes: StageScene[];
  updatedScenes: StageScene[];
  newBeats: StoryBeat[];
  newLogs: ToolCallLog[];
  updatedMemory: StoryMemory;
  activeSceneId: string;
}

/**
 * Pure deterministic executor: converts an array of tool calls (real Gemini calls OR demo script)
 * into rich animated StageScenes, CanvasDrawElements, Character placements, FX Clips, StoryBeats, and Logs.
 */
export function executeToolCalls(options: {
  story: Story;
  calls: GeminiFunctionCall[];
  existingScenes: StageScene[];
  existingBeats: StoryBeat[];
  characters: Record<string, Character>;
  apiCallNumber: number;
  isDemo?: boolean;
}): ExecuteToolBatchResult {
  const { story, calls, existingScenes, existingBeats, characters, apiCallNumber, isDemo } = options;
  const fallbackPreset: StagePreset =
    STAGE_PRESETS.find(p => p.id === story.visualStyle || p.name === story.visualStyle) || STAGE_PRESETS[0];

  const scenesById = new Map<string, StageScene>();
  for (const s of existingScenes) {
    scenesById.set(s.id, {
      ...s,
      elements: [...s.elements],
      characters: [...s.characters],
      fxClips: [...s.fxClips],
    });
  }

  let currentSceneId = story.activeSceneId || existingScenes[existingScenes.length - 1]?.id || '';
  const createdSceneIds: string[] = [];
  const touchedSceneIds = new Set<string>();
  const newBeats: StoryBeat[] = [];
  const newLogs: ToolCallLog[] = [];
  let nextOrder = existingBeats.length > 0 ? Math.max(...existingBeats.map(b => b.order)) + 1 : 0;

  let currentMemory: StoryMemory = story.memory || {
    summary: story.startingPoint,
    arcStage: 'Opening',
    unresolvedThreads: [],
    relationships: {},
    twistSuggestions: [
      'A secret message alters everything',
      'Shift the storm into sudden silence',
      'Reveal a betrayal from an unexpected POV',
    ],
    updatedAt: Date.now(),
  };

  const ensureCurrentScene = (): StageScene => {
    if (currentSceneId && scenesById.has(currentSceneId)) {
      return scenesById.get(currentSceneId)!;
    }
    const id = `scene-${crypto.randomUUID().slice(0, 8)}`;
    const scene: StageScene = {
      id,
      title: story.name || 'Opening Scene',
      actNumber: 1,
      weather: fallbackPreset.weather,
      weatherIntensity: fallbackPreset.weatherIntensity,
      palette: { ...fallbackPreset.palette },
      lighting: fallbackPreset.lighting,
      cameraMotion: fallbackPreset.cameraMotion,
      transition: 'fade',
      elements: [],
      characters: [],
      fxClips: [],
      createdAt: Date.now(),
    };
    scenesById.set(id, scene);
    createdSceneIds.push(id);
    currentSceneId = id;
    return scene;
  };

  const validCharIds = story.characterIds.filter(id => Boolean(characters[id]));

  const resolveCharacterId = (raw: unknown): string => {
    const val = String(raw || '').trim();
    if (val === 'narrator' || val === 'director' || val === 'system') return val;
    if (characters[val]) return val;
    // Try matching by name (case-insensitive) if the model passed a name instead of ID
    const lower = val.toLowerCase();
    for (const id of validCharIds) {
      if (characters[id].name.toLowerCase() === lower || characters[id].name.toLowerCase().includes(lower)) {
        return id;
      }
    }
    return validCharIds[newBeats.length % Math.max(validCharIds.length, 1)] || 'narrator';
  };

  const baseTime = Date.now();

  calls.forEach((call, seq) => {
    const args = call.args || {};
    const logId = `tool-${crypto.randomUUID().slice(0, 8)}`;
    newLogs.push({
      id: logId,
      storyId: story.id,
      apiCallNumber,
      sequence: seq,
      name: call.name,
      args,
      summary: summarizeToolCall(call.name, args, characters),
      timestamp: baseTime + seq * 12,
      isDemo,
    });

    switch (call.name) {
      case 'set_scene_stage': {
        const id = `scene-${crypto.randomUUID().slice(0, 8)}`;
        const rawWeather = String(args.weather || fallbackPreset.weather) as WeatherType;
        const rawCamera = String(args.cameraMotion || fallbackPreset.cameraMotion) as CameraMotion;
        const rawTrans = String(args.transition || 'fade') as TransitionType;
        const palette: StagePalette = {
          skyTop: safeHex(args.skyTop, fallbackPreset.palette.skyTop),
          skyBottom: safeHex(args.skyBottom, fallbackPreset.palette.skyBottom),
          ambient: safeHex(args.ambient, fallbackPreset.palette.ambient),
          accent: safeHex(args.accent, fallbackPreset.palette.accent),
          ground: safeHex(args.ground, fallbackPreset.palette.ground),
          text: '#F4EEE2',
        };
        const scene: StageScene = {
          id,
          title: String(args.title || `Scene ${existingScenes.length + createdSceneIds.length + 1}`),
          actNumber: Math.max(1, Math.round(Number(args.actNumber) || 1)),
          location: typeof args.location === 'string' ? args.location : undefined,
          timeOfDay: typeof args.timeOfDay === 'string' ? args.timeOfDay : undefined,
          weather: VALID_WEATHERS.has(rawWeather) ? rawWeather : fallbackPreset.weather,
          weatherIntensity: clamp(args.weatherIntensity, 0.05, 1, fallbackPreset.weatherIntensity),
          palette,
          lighting: typeof args.lighting === 'string' ? args.lighting : fallbackPreset.lighting,
          cameraMotion: VALID_CAMERAS.has(rawCamera) ? rawCamera : 'slow_zoom_in',
          transition: VALID_TRANSITIONS.has(rawTrans) ? rawTrans : 'fade',
          elements: [],
          characters: [],
          fxClips: [],
          createdAt: baseTime + seq * 50,
        };
        scenesById.set(id, scene);
        createdSceneIds.push(id);
        currentSceneId = id;
        touchedSceneIds.add(id);
        break;
      }

      case 'draw_canvas_layer': {
        const scene = ensureCurrentScene();
        const rawType = String(args.type || 'circle') as DrawElementType;
        const rawLayer = String(args.layer || 'mid') as ZLayer;
        const rawAnim = String(args.animation || 'draw_in') as ElementAnimation;
        const el: CanvasDrawElement = {
          id: typeof args.elementId === 'string' && args.elementId.trim()
            ? args.elementId.trim()
            : `el-${crypto.randomUUID().slice(0, 6)}`,
          type: VALID_ELEMENTS.has(rawType) ? rawType : 'circle',
          label: typeof args.label === 'string' ? args.label : undefined,
          layer: rawLayer === 'bg' || rawLayer === 'fg' ? rawLayer : 'mid',
          x: clamp(args.x, -100, 1100, 500),
          y: clamp(args.y, -100, 1100, 500),
          width: args.width !== undefined ? clamp(args.width, 4, 1400, 200) : undefined,
          height: args.height !== undefined ? clamp(args.height, 4, 1200, 200) : undefined,
          radius: args.radius !== undefined ? clamp(args.radius, 2, 700, 60) : undefined,
          x2: args.x2 !== undefined ? clamp(args.x2, -100, 1100, 700) : undefined,
          y2: args.y2 !== undefined ? clamp(args.y2, -100, 1100, 500) : undefined,
          cx: args.cx !== undefined ? clamp(args.cx, -100, 1100, 500) : undefined,
          cy: args.cy !== undefined ? clamp(args.cy, -100, 1100, 350) : undefined,
          d: typeof args.d === 'string' ? args.d.slice(0, 1200) : undefined,
          points: typeof args.points === 'string' ? args.points.slice(0, 600) : undefined,
          text: typeof args.text === 'string' ? args.text.slice(0, 120) : undefined,
          fill: args.fill !== undefined ? safeHex(args.fill, 'none') : undefined,
          stroke: args.stroke !== undefined ? safeHex(args.stroke, scene.palette.accent) : scene.palette.accent,
          strokeWidth: args.strokeWidth !== undefined ? clamp(args.strokeWidth, 0.5, 12, 2) : 2,
          opacity: clamp(args.opacity, 0.05, 1, 0.78),
          glow: clamp(args.glow, 0, 40, 8),
          rotation: args.rotation !== undefined ? clamp(args.rotation, -360, 360, 0) : 0,
          scale: args.scale !== undefined ? clamp(args.scale, 0.2, 3, 1) : 1,
          animation: VALID_ANIMS.has(rawAnim) ? rawAnim : 'draw_in',
          animDuration: clamp(args.animDuration, 0.5, 24, 3.2),
          animDelay: clamp(args.animDelay, 0, 8, Math.min(scene.elements.length * 0.22, 2.2)),
          seed: Math.floor(Math.random() * 10000),
        };
        const existingIdx = scene.elements.findIndex(e => e.id === el.id);
        if (existingIdx >= 0) scene.elements[existingIdx] = el;
        else scene.elements.push(el);
        touchedSceneIds.add(scene.id);
        break;
      }

      case 'place_character_on_stage': {
        const scene = ensureCurrentScene();
        const cid = resolveCharacterId(args.characterId);
        if (cid === 'narrator' || cid === 'system' || cid === 'director') break;
        const rawPose = String(args.pose || 'standing') as CharacterPose;
        const rawEmotion = String(args.emotion || 'calm') as CharacterEmotion;
        const placement: CharacterOnStage = {
          characterId: cid,
          x: clamp(args.x, 80, 920, 500),
          y: clamp(args.y, 460, 900, 745),
          scale: clamp(args.scale, 0.55, 1.55, 1),
          facing: args.facing === 'left' ? 'left' : 'right',
          pose: VALID_POSES.has(rawPose) ? rawPose : 'standing',
          emotion: VALID_EMOTIONS.has(rawEmotion) ? rawEmotion : 'calm',
          auraColor: safeHex(args.auraColor, characters[cid]?.accentColor || scene.palette.accent),
          speaking: Boolean(args.speaking),
          opacity: 1,
          label: characters[cid]?.name,
        };
        const idx = scene.characters.findIndex(c => c.characterId === cid);
        if (idx >= 0) scene.characters[idx] = placement;
        else scene.characters.push(placement);
        touchedSceneIds.add(scene.id);
        break;
      }

      case 'add_custom_animation': {
        const scene = ensureCurrentScene();
        const rawFx = String(args.type || 'shockwave') as FxClipType;
        const clip: AnimationClip = {
          id: `fx-${crypto.randomUUID().slice(0, 6)}`,
          type: VALID_FX.has(rawFx) ? rawFx : 'shockwave',
          label: typeof args.label === 'string' ? args.label : undefined,
          color: safeHex(args.color, scene.palette.accent),
          x: clamp(args.x, 50, 950, 500),
          y: clamp(args.y, 50, 950, 460),
          intensity: clamp(args.intensity, 0.2, 2, 1),
          durationMs: Math.round(clamp(args.durationMs, 900, 12000, 4200)),
          loop: Boolean(args.loop ?? true),
          targetElementId: typeof args.targetElementId === 'string' ? args.targetElementId : undefined,
          triggeredAt: baseTime,
        };
        scene.fxClips.push(clip);
        touchedSceneIds.add(scene.id);
        break;
      }

      case 'write_story_beat': {
        const scene = ensureCurrentScene();
        const cid = resolveCharacterId(args.characterId);
        const content = String(args.content || '').trim();
        if (!content) break;

        const rawTone = String(args.tone || (cid === 'narrator' ? 'narration' : 'internal')) as BeatTone;
        const rawFocus = String(args.cameraFocus || 'wide') as CameraFocus;
        const rawFx = typeof args.fxTrigger === 'string' ? (args.fxTrigger as FxClipType) : undefined;
        const rawCam = typeof args.cameraMotion === 'string' ? (args.cameraMotion as CameraMotion) : undefined;

        const order = nextOrder++;
        const actOffset = (scene.actNumber - 1) * 320;
        const col = order % 3;
        const row = Math.floor(order / 3);
        const nodeX = 120 + col * 340 + (row % 2 === 1 ? 60 : 0);
        const nodeY = 120 + row * 220 + (actOffset > 0 ? Math.min(actOffset * 0.25, 90) : 0);

        const beat: StoryBeat = {
          id: `beat-${crypto.randomUUID().slice(0, 8)}`,
          storyId: story.id,
          sceneId: scene.id,
          order,
          actNumber: scene.actNumber,
          characterId: cid,
          beatTitle: typeof args.beatTitle === 'string' ? args.beatTitle.trim() : undefined,
          content,
          tone: VALID_TONES.has(rawTone) ? rawTone : 'internal',
          cameraFocus: VALID_FOCUS.has(rawFocus) ? rawFocus : 'wide',
          durationMs: Math.round(clamp(args.durationMs, 3000, 12000, Math.min(Math.max(content.length * 42, 4200), 8500))),
          timestamp: baseTime + seq * 30,
          nodeX,
          nodeY,
          toolCallIds: [logId],
          stagePatch: (rawFx && VALID_FX.has(rawFx)) || (rawCam && VALID_CAMERAS.has(rawCam)) || cid !== 'narrator'
            ? {
                activeCharacterId: cid !== 'narrator' ? cid : undefined,
                fxTrigger: rawFx && VALID_FX.has(rawFx) ? rawFx : undefined,
                cameraMotion: rawCam && VALID_CAMERAS.has(rawCam) ? rawCam : undefined,
              }
            : undefined,
        };
        newBeats.push(beat);
        break;
      }

      case 'update_story_memory': {
        const threads = Array.isArray(args.unresolvedThreads)
          ? args.unresolvedThreads.map(String).filter(Boolean).slice(0, 5)
          : currentMemory.unresolvedThreads;
        const twists = Array.isArray(args.twistSuggestions)
          ? args.twistSuggestions.map(String).filter(Boolean).slice(0, 4)
          : currentMemory.twistSuggestions;
        currentMemory = {
          summary: String(args.summary || currentMemory.summary),
          arcStage: String(args.arcStage || currentMemory.arcStage),
          unresolvedThreads: threads,
          relationships: currentMemory.relationships,
          twistSuggestions: twists.length > 0 ? twists : currentMemory.twistSuggestions,
          updatedAt: Date.now(),
        };
        break;
      }

      default:
        break;
    }
  });

  const newScenes = createdSceneIds.map(id => scenesById.get(id)!).filter(Boolean);
  const updatedScenes = Array.from(touchedSceneIds)
    .filter(id => !createdSceneIds.includes(id))
    .map(id => scenesById.get(id)!)
    .filter(Boolean);

  return {
    newScenes,
    updatedScenes,
    newBeats,
    newLogs,
    updatedMemory: currentMemory,
    activeSceneId: currentSceneId || ensureCurrentScene().id,
  };
}

function buildUserPromptForBatch(options: {
  story: Story;
  beats: StoryBeat[];
  directorNote?: string;
  batchMode: BatchMode;
}): string {
  const { story, beats, directorNote, batchMode } = options;
  const recentBeats = beats.slice(-8).map(b => {
    const label = b.characterId === 'narrator' ? 'NARRATOR' : b.characterId;
    return `[Act ${b.actNumber} | ${label} | ${b.beatTitle || b.tone}]: ${b.content}`;
  }).join('\n');

  const modeDirective =
    batchMode === 'full_story'
      ? `BATCH MODE: FULL STORY IN 1 CALL!
Build a COMPLETE, deeply satisfying 3-act animated story right now inside THIS SINGLE API response:
- Create 3 distinct visual scenes using \`set_scene_stage\` (Act 1 Setup, Act 2 Escalation/Turn, Act 3 Climax/Resolution), each with its own palette, weather, lighting, and camera motion.
- For EACH scene, call \`draw_canvas_layer\` 3–5 times (silhouettes, glowing sky elements, bespoke SVG \`path\` strokes with \`draw_in\`, kinetic motifs), \`place_character_on_stage\` for the cast, and \`add_custom_animation\` once.
- Write 9–12 rich, interconnected \`write_story_beat\` calls across all 3 acts alternating smoothly between ALL cast characters' POVs and brief narrator framing.
- End with \`update_story_memory\` summarizing the full arc and offering 3 epilogue/sequel twist suggestions.`
      : batchMode === 'act'
      ? `BATCH MODE: FULL ACT IN 1 CALL!
Choreograph a cohesive, unforgettable sequence in THIS SINGLE response:
- Call \`set_scene_stage\` ONCE to craft a stunning animated scene with rich palette & weather.
- Call \`draw_canvas_layer\` 4–6 times to paint layered silhouettes, glowing light sources, bespoke animated SVG paths (\`draw_in\`), and subtle motifs.
- Call \`place_character_on_stage\` for every active character with expressive pose, emotion, and rim-light aura.
- Call \`add_custom_animation\` 1–2 times for signature animated FX.
- Write 5–6 \`write_story_beat\` calls alternating cleanly across ALL cast characters' POVs (plus 1 optional brief narrator opener).
- End with \`update_story_memory\`.`
      : `BATCH MODE: SINGLE BEAT + LIVE STAGE UPDATE!
- If the mood or visual shifted, call \`set_scene_stage\` or \`draw_canvas_layer\` / \`add_custom_animation\` to update the canvas.
- Call \`place_character_on_stage\` if a character moves or shifts emotion.
- Write 1–2 razor-sharp \`write_story_beat\` calls responding directly to the latest beat or Director note.
- End with \`update_story_memory\`.`;

  const memoryBlock = story.memory
    ? `COMPRESSED STORY MEMORY:\n- Arc Stage: ${story.memory.arcStage}\n- Summary: ${story.memory.summary}\n- Open Threads: ${story.memory.unresolvedThreads.join('; ') || 'None yet'}`
    : `OPENING PREMISE:\n${story.startingPoint}`;

  return `${memoryBlock}

${recentBeats ? `RECENT BEATS (for tone & continuity):\n${recentBeats}\n` : ''}
${directorNote?.trim() ? `DIRECTOR INSTRUCTION (HIGHEST PRIORITY):\n"${directorNote.trim()}"\n` : `Proceed with the story from the opening premise: "${story.startingPoint}"\n`}

${modeDirective}`;
}

/**
 * Fires ONE single Gemini API call with Tool Calling to generate an entire beat, act, or complete 3-act animated story!
 */
export async function runDirectorBatch(options: {
  story: Story;
  scenes: StageScene[];
  beats: StoryBeat[];
  characters: Record<string, Character>;
  directorNote?: string;
  batchMode: BatchMode;
}): Promise<{
  story: Story;
  scenes: StageScene[];
  beats: StoryBeat[];
  logs: ToolCallLog[];
  result: ExecuteToolBatchResult;
  modelUsed: string;
}> {
  const { story, scenes, beats, characters, directorNote, batchMode } = options;
  const apiCallNumber = (story.stats?.apiCalls || 0) + 1;

  const userPrompt = buildUserPromptForBatch({
    story,
    beats,
    directorNote,
    batchMode,
  });

  const maxOutputTokens = batchMode === 'full_story' ? 12288 : batchMode === 'act' ? 8192 : 2048;

  const response = await generateWithTools({
    prompt: userPrompt,
    systemInstruction: story.orchestratorPrompt,
    tools: DIRECTOR_TOOL_DECLARATIONS,
    maxOutputTokens,
    toolMode: 'ANY',
    temperature: 0.92,
  });

  let calls = response.functionCalls;

  // Fallback parser if a model ignored functionCalling and emitted JSON or raw prose
  if (calls.length === 0 && response.text) {
    const cleaned = response.text.replace(/```json|```/g, '').trim();
    try {
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed)) {
        calls = parsed.filter(c => c && typeof c.name === 'string');
      } else if (parsed && Array.isArray(parsed.toolCalls)) {
        calls = parsed.toolCalls;
      } else if (parsed && typeof parsed.content === 'string') {
        calls = [
          {
            name: 'write_story_beat',
            args: {
              characterId: parsed.characterId || story.characterIds[0] || 'narrator',
              content: parsed.content,
              tone: 'internal',
            },
          },
        ];
      }
    } catch {
      calls = [
        {
          name: 'write_story_beat',
          args: {
            characterId: story.characterIds[0] || 'narrator',
            beatTitle: 'Unscripted Beat',
            content: cleaned.slice(0, 500),
            tone: 'internal',
          },
        },
      ];
    }
  }

  if (calls.length === 0) {
    throw new Error('The AI returned no tool calls or story beats. Try again or pick a different model in Profile.');
  }

  const execResult = executeToolCalls({
    story,
    calls,
    existingScenes: scenes,
    existingBeats: beats,
    characters,
    apiCallNumber,
    isDemo: false,
  });

  // Merge scenes cleanly
  const sceneMap = new Map<string, StageScene>();
  scenes.forEach(s => sceneMap.set(s.id, s));
  execResult.updatedScenes.forEach(s => sceneMap.set(s.id, s));
  execResult.newScenes.forEach(s => sceneMap.set(s.id, s));
  const mergedScenes = Array.from(sceneMap.values()).sort((a, b) => a.createdAt - b.createdAt);

  const mergedBeats = [...beats, ...execResult.newBeats];
  const prevStats = story.stats || {
    apiCalls: 0,
    toolCalls: 0,
    beatsGenerated: 0,
    scenesCreated: 0,
    elementsDrawn: 0,
    fxTriggered: 0,
  };

  const elementsDrawnInBatch = calls.filter(c => c.name === 'draw_canvas_layer').length;
  const fxInBatch = calls.filter(c => c.name === 'add_custom_animation').length;

  const updatedStory: Story = {
    ...story,
    updatedAt: Date.now(),
    activeSceneId: execResult.activeSceneId,
    memory: execResult.updatedMemory,
    stats: {
      apiCalls: prevStats.apiCalls + 1,
      toolCalls: prevStats.toolCalls + execResult.newLogs.length,
      beatsGenerated: prevStats.beatsGenerated + execResult.newBeats.length,
      scenesCreated: prevStats.scenesCreated + execResult.newScenes.length,
      elementsDrawn: prevStats.elementsDrawn + elementsDrawnInBatch,
      fxTriggered: prevStats.fxTriggered + fxInBatch,
    },
  };

  // Persist everything in parallel to IndexedDB
  await Promise.all([
    saveStory(updatedStory),
    saveScenesBatch(story.id, [...execResult.newScenes, ...execResult.updatedScenes]),
    saveBeatsBatch(execResult.newBeats),
    saveToolLogsBatch(execResult.newLogs),
  ]);

  return {
    story: updatedStory,
    scenes: mergedScenes,
    beats: mergedBeats,
    logs: execResult.newLogs,
    result: execResult,
    modelUsed: response.modelUsed,
  };
}
