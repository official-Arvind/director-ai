import type { ComicCharacterRig } from './comicTypes';

export type BatchMode = 'beat' | 'act' | 'full_story';

export type WeatherType =
  | 'calm'
  | 'rain'
  | 'snow'
  | 'embers'
  | 'fog'
  | 'starlight'
  | 'lightning'
  | 'dust_motes'
  | 'petals'
  | 'aurora'
  | 'neon_pulse'
  | 'fireflies';

export type CameraMotion =
  | 'static'
  | 'slow_zoom_in'
  | 'slow_zoom_out'
  | 'pan_left'
  | 'pan_right'
  | 'drift'
  | 'handheld_shake'
  | 'focus_pulse';

export type TransitionType = 'fade' | 'iris' | 'wipe' | 'flash' | 'ink_bleed';

export type CameraFocus = 'wide' | 'left' | 'center' | 'right' | 'closeup';

export type BeatTone =
  | 'whisper'
  | 'confrontation'
  | 'internal'
  | 'action'
  | 'revelation'
  | 'tender'
  | 'ominous'
  | 'narration';

export type DrawElementType =
  | 'path'
  | 'circle'
  | 'ring'
  | 'ellipse'
  | 'rect'
  | 'polygon'
  | 'line'
  | 'curve'
  | 'glow_orb'
  | 'sun_moon'
  | 'spotlight'
  | 'silhouette_mountain'
  | 'silhouette_city'
  | 'silhouette_tree'
  | 'water_reflection'
  | 'text_kinetic';

export type ElementAnimation =
  | 'none'
  | 'draw_in'
  | 'fade_in'
  | 'pulse'
  | 'float'
  | 'drift'
  | 'spin'
  | 'sway'
  | 'flicker'
  | 'orbit'
  | 'wave'
  | 'breathe'
  | 'shake';

export type ZLayer = 'bg' | 'mid' | 'fg';

export interface ElementKeyframe {
  offset: number; // 0..1
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
  opacity?: number;
}

export interface CanvasDrawElement {
  id: string;
  type: DrawElementType;
  label?: string;
  layer: ZLayer;
  // Normalized 0..1000 stage coordinates
  x: number;
  y: number;
  width?: number;
  height?: number;
  radius?: number;
  x2?: number;
  y2?: number;
  cx?: number; // curve control point
  cy?: number;
  d?: string; // SVG path data for 'path'
  points?: string; // SVG points for 'polygon'
  text?: string; // For 'text_kinetic'
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
  glow?: number; // 0..40 blur
  rotation?: number;
  scale?: number;
  animation?: ElementAnimation;
  animDuration?: number; // seconds
  animDelay?: number; // seconds
  keyframes?: ElementKeyframe[];
  seed?: number;
}

export type CharacterPose =
  | 'standing'
  | 'leaning'
  | 'walking'
  | 'kneeling'
  | 'silhouetted'
  | 'confronting'
  | 'turning';

export type CharacterEmotion =
  | 'calm'
  | 'tense'
  | 'angry'
  | 'melancholy'
  | 'joyful'
  | 'afraid'
  | 'mysterious'
  | 'smirking'
  | 'determined';

export interface CharacterOnStage {
  characterId: string;
  x: number; // 0..1000
  y: number; // 0..1000 (ground anchor ~680-820)
  scale?: number; // 0.5..1.8
  facing?: 'left' | 'right';
  pose?: CharacterPose;
  emotion?: CharacterEmotion;
  auraColor?: string;
  speaking?: boolean;
  opacity?: number;
  label?: string;
}

export type FxClipType =
  | 'meteor_shower'
  | 'ripple_pond'
  | 'heartbeat_pulse'
  | 'shatter'
  | 'lantern_rise'
  | 'film_flash'
  | 'spotlight_sweep'
  | 'shockwave'
  | 'slash_arc'
  | 'eclipse'
  | 'rain_ripples'
  | 'ink_bloom';

export interface AnimationClip {
  id: string;
  type: FxClipType;
  label?: string;
  color?: string;
  x?: number; // 0..1000
  y?: number; // 0..1000
  intensity?: number; // 0.2..2
  durationMs?: number;
  loop?: boolean;
  targetElementId?: string;
  keyframes?: ElementKeyframe[];
  triggeredAt?: number;
}

export interface StagePalette {
  skyTop: string;
  skyBottom: string;
  ambient: string;
  accent: string;
  ground: string;
  text?: string;
}

export interface StageScene {
  id: string;
  title: string;
  actNumber: number;
  location?: string;
  timeOfDay?: string;
  weather: WeatherType;
  weatherIntensity: number; // 0..1
  palette: StagePalette;
  lighting: string; // e.g., 'chiaroscuro', 'backlit', 'golden_hour', 'moonlit', 'tungsten', 'neon', 'misty'
  cameraMotion: CameraMotion;
  transition: TransitionType;
  elements: CanvasDrawElement[];
  characters: CharacterOnStage[];
  fxClips: AnimationClip[];
  createdAt: number;
}

export interface SketchPoint {
  x: number; // normalized 0..1000
  y: number;
}

export interface SketchStroke {
  id: string;
  sceneId: string;
  color: string;
  width: number;
  glow: boolean;
  points: SketchPoint[];
}

export interface StoryBeat {
  id: string;
  storyId: string;
  sceneId: string;
  order: number;
  actNumber: number;
  characterId: string; // character ID, 'narrator', 'director', or 'system'
  beatTitle?: string;
  content: string;
  tone: BeatTone;
  cameraFocus: CameraFocus;
  durationMs: number;
  timestamp: number;
  imageUrl?: string;
  nodeX: number; // position on spatial Story Map canvas
  nodeY: number;
  toolCallIds?: string[];
  // Optional overrides so every beat can animate characters or trigger FX on the stage
  stagePatch?: {
    activeCharacterId?: string;
    characterMoves?: Partial<CharacterOnStage>[];
    fxTrigger?: FxClipType;
    fxColor?: string;
    weather?: WeatherType;
    cameraMotion?: CameraMotion;
  };
}

export interface ToolCallLog {
  id: string;
  storyId: string;
  apiCallNumber: number;
  sequence: number;
  name: string;
  args: Record<string, unknown>;
  summary: string;
  timestamp: number;
  isDemo?: boolean;
}

export interface StoryMemory {
  summary: string;
  arcStage: string;
  unresolvedThreads: string[];
  relationships: Record<string, string>;
  twistSuggestions: string[];
  updatedAt: number;
}

export interface StoryStats {
  apiCalls: number;
  toolCalls: number;
  beatsGenerated: number;
  scenesCreated: number;
  elementsDrawn: number;
  fxTriggered: number;
}

export interface Profile {
  id: string; // 'default'
  name: string;
  apiKeys: string[];
  pollinationsKey?: string;
  preferredModel?: string;
  defaultBatchMode?: BatchMode;
}

export interface Character {
  id: string;
  name: string;
  age: number;
  description: string;
  createdAt: number;
  imageUrl?: string;
  accentColor?: string;
  archetype?: string;
  comicRig?: ComicCharacterRig;
}

export interface Story {
  id: string;
  name: string;
  startingPoint: string;
  characterIds: string[];
  relationshipDynamics: string;
  createdAt: number;
  updatedAt?: number;
  orchestratorPrompt: string;
  visualStyle?: string;
  batchMode?: BatchMode;
  isDemo?: boolean;
  stats?: StoryStats;
  memory?: StoryMemory;
  activeSceneId?: string;
  sketches?: SketchStroke[];
}

export interface LegacyMessage {
  id: string;
  storyId: string;
  characterId: string;
  content: string;
  timestamp: number;
  imageUrl?: string;
}

export interface StagePreset {
  id: string;
  name: string;
  description: string;
  palette: StagePalette;
  weather: WeatherType;
  weatherIntensity: number;
  lighting: string;
  cameraMotion: CameraMotion;
}

export const STAGE_PRESETS: StagePreset[] = [
  {
    id: 'noir_rain',
    name: 'Noir Rain',
    description: 'Amber streetlights bleeding through wet slate midnight',
    palette: {
      skyTop: '#080A10',
      skyBottom: '#161D29',
      ambient: '#1E2A3A',
      accent: '#D8A96B',
      ground: '#0B0D12',
      text: '#F4EEE2',
    },
    weather: 'rain',
    weatherIntensity: 0.72,
    lighting: 'tungsten',
    cameraMotion: 'slow_zoom_in',
  },
  {
    id: 'gilded_dusk',
    name: 'Gilded Dusk',
    description: 'Warm burnt sienna twilight with drifting golden dust',
    palette: {
      skyTop: '#1A1118',
      skyBottom: '#4A2B29',
      ambient: '#804D36',
      accent: '#E8B872',
      ground: '#120D0F',
      text: '#FBF2E4',
    },
    weather: 'dust_motes',
    weatherIntensity: 0.6,
    lighting: 'golden_hour',
    cameraMotion: 'drift',
  },
  {
    id: 'starlight_myth',
    name: 'Starlight Myth',
    description: 'Deep obsidian sky pierced by silver constellations and aurora',
    palette: {
      skyTop: '#05080F',
      skyBottom: '#0F1C2A',
      ambient: '#1B3A4B',
      accent: '#7EC4CF',
      ground: '#070B11',
      text: '#EEF5F6',
    },
    weather: 'starlight',
    weatherIntensity: 0.7,
    lighting: 'moonlit',
    cameraMotion: 'slow_zoom_out',
  },
  {
    id: 'crimson_velvet',
    name: 'Crimson Velvet',
    description: 'Theater dark with rising embers and sharp dramatic rim light',
    palette: {
      skyTop: '#0C0608',
      skyBottom: '#2A0F14',
      ambient: '#4A181F',
      accent: '#DF7A66',
      ground: '#0A0607',
      text: '#F8EBE6',
    },
    weather: 'embers',
    weatherIntensity: 0.68,
    lighting: 'chiaroscuro',
    cameraMotion: 'focus_pulse',
  },
  {
    id: 'mist_ink',
    name: 'Mist & Ink',
    description: 'Sumi-e atmospheric fog with delicate falling petals',
    palette: {
      skyTop: '#111417',
      skyBottom: '#272D32',
      ambient: '#3D474F',
      accent: '#D6B89A',
      ground: '#0E1012',
      text: '#F2EFE9',
    },
    weather: 'petals',
    weatherIntensity: 0.65,
    lighting: 'misty',
    cameraMotion: 'pan_right',
  },
  {
    id: 'winter_glass',
    name: 'Winter Glass',
    description: 'Quiet charcoal frost lit by pale slate moonlight and snow',
    palette: {
      skyTop: '#090D12',
      skyBottom: '#1B2530',
      ambient: '#2F4154',
      accent: '#B7CFD9',
      ground: '#0D1218',
      text: '#EFF4F7',
    },
    weather: 'snow',
    weatherIntensity: 0.65,
    lighting: 'moonlit',
    cameraMotion: 'pan_left',
  },
];

export const CHARACTER_ACCENTS = [
  '#D8A96B', // Warm tungsten amber
  '#6CA6B2', // Slate teal moonlight
  '#D97B72', // Muted terracotta rose
  '#8EB58E', // Sage moss
  '#CFA2B4', // Dusty mauve
  '#C9C197', // Pale parchment brass
];
