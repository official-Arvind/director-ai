export type ComicArtStyle =
  | 'pencil'
  | '3d'
  | 'anime'
  | 'colorful_anime'
  | 'noir_ink'
  | 'watercolor';

export type ComicPanelLayout =
  | 'splash'
  | 'two_panel'
  | 'three_panel_stack'
  | 'three_panel_hero'
  | 'four_grid'
  | 'manga_dynamic'
  | 'five_action'
  | 'diagonal_split';

export type ComicCameraAngle =
  | 'wide'
  | 'medium'
  | 'closeup'
  | 'extreme_closeup'
  | 'low_angle'
  | 'high_angle'
  | 'dutch_tilt'
  | 'over_shoulder';

export type ComicPanelFx =
  | 'none'
  | 'speed_lines'
  | 'impact_burst'
  | 'rain'
  | 'petals'
  | 'sparkles'
  | 'embers'
  | 'halftone_heavy'
  | 'energy_aura'
  | 'snow'
  | 'lens_flare';

export type ComicHairStyle =
  | 'spiky'
  | 'bob'
  | 'long_flowing'
  | 'ponytail'
  | 'sleek'
  | 'hooded'
  | 'short_messy';

export type ComicAccessory =
  | 'none'
  | 'glasses'
  | 'scarf'
  | 'cape'
  | 'katana'
  | 'hat'
  | 'visor'
  | 'coat_collar';

export type ComicPose =
  | 'standing'
  | 'running'
  | 'action_leap'
  | 'pointing'
  | 'clashing'
  | 'looking_back'
  | 'kneeling'
  | 'closeup_face';

export type ComicExpression =
  | 'neutral'
  | 'determined'
  | 'shocked'
  | 'angry'
  | 'smiling'
  | 'sad'
  | 'smirk'
  | 'scared'
  | 'intense';

export type ComicSpeechStyle = 'speech' | 'thought' | 'shout' | 'whisper';

export type ComicScenePrimitiveType =
  | 'path'
  | 'rect'
  | 'circle'
  | 'ellipse'
  | 'polygon'
  | 'line'
  | 'city'
  | 'mountains'
  | 'bridge'
  | 'forest'
  | 'interior_window'
  | 'rooftop'
  | 'moon_sun'
  | 'portal'
  | 'train'
  | 'streetlamp';

export interface ComicCharacterRig {
  id: string;
  name: string;
  role?: string;
  accentColor: string;
  skinTone: string;
  hairColor: string;
  outfitColor: string;
  secondaryColor?: string;
  hairStyle: ComicHairStyle;
  accessory: ComicAccessory;
  build?: 'slim' | 'athletic' | 'broad';
  description?: string;
}

export interface ComicSceneElement {
  type: ComicScenePrimitiveType;
  x?: number; // 0..1000 local panel coords
  y?: number;
  width?: number;
  height?: number;
  radius?: number;
  x2?: number;
  y2?: number;
  d?: string;
  points?: string;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
  seed?: number;
}

export interface ComicPanelCharacter {
  characterId: string;
  x: number; // 0..1000 panel coords
  y: number; // ground/anchor 0..1000
  scale?: number; // 0.5..2.2
  facing?: 'left' | 'right';
  pose: ComicPose;
  expression: ComicExpression;
  aura?: boolean;
  highlightColor?: string;
}

export interface ComicDialogue {
  id: string;
  speakerId?: string; // characterId or empty for offscreen
  speakerName?: string;
  text: string;
  style: ComicSpeechStyle;
  x: number; // 0..1000 bubble center
  y: number;
  tailX?: number; // target point near speaker head
  tailY?: number;
}

export interface ComicSfx {
  text: string;
  x: number;
  y: number;
  color?: string;
  rotation?: number;
  size?: number;
}

export interface ComicPanel {
  id: string;
  label?: string;
  cameraAngle: ComicCameraAngle;
  skyTop: string;
  skyBottom: string;
  accent: string;
  lighting?: 'dramatic' | 'backlit' | 'sunset' | 'moonlit' | 'flash' | 'studio_3d' | 'soft';
  fx: ComicPanelFx;
  sceneElements: ComicSceneElement[];
  characters: ComicPanelCharacter[];
  caption?: string;
  dialogues: ComicDialogue[];
  sfx?: ComicSfx;
}

export interface ComicPage {
  id: string;
  pageNumber: number; // 1-indexed
  title: string;
  layout: ComicPanelLayout;
  panels: ComicPanel[];
  mood?: string;
  createdAt: number;
}

export interface ComicMemory {
  summary: string;
  arcStage: string;
  cliffhanger?: string;
  nextSuggestions: string[];
  updatedAt: number;
}

export interface ComicBook {
  id: string;
  title: string;
  premise: string;
  artStyle: ComicArtStyle;
  targetInitialPages: number; // default 10
  characters: ComicCharacterRig[];
  pages: ComicPage[];
  memory?: ComicMemory;
  stats: {
    apiCalls: number;
    toolCalls: number;
    pagesGenerated: number;
    panelsDrawn: number;
  };
  isDemo?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface ComicStyleMeta {
  id: ComicArtStyle;
  name: string;
  subtitle: string;
  paperBg: string;
  inkColor: string;
  accent: string;
  gutterColor: string;
  captionBg: string;
  captionText: string;
  bubbleBg: string;
  bubbleBorder: string;
  bubbleText: string;
  previewGradient: string;
}

export const COMIC_STYLES: ComicStyleMeta[] = [
  {
    id: 'colorful_anime',
    name: 'Colorful Anime',
    subtitle: 'Vibrant cel-shading, luminous skies & glossy highlights',
    paperBg: '#FAF6F0',
    inkColor: '#191826',
    accent: '#E86A4A',
    gutterColor: '#FAF6F0',
    captionBg: '#191826',
    captionText: '#FFF8EE',
    bubbleBg: '#FFFFFF',
    bubbleBorder: '#191826',
    bubbleText: '#191826',
    previewGradient: 'linear-gradient(135deg, #274C77 0%, #E07A5F 55%, #F2CC8F 100%)',
  },
  {
    id: 'anime',
    name: 'Anime / Manga',
    subtitle: 'Crisp sumi ink, halftone screentones & speed lines',
    paperBg: '#FAF9F5',
    inkColor: '#111216',
    accent: '#2B2E36',
    gutterColor: '#FAF9F5',
    captionBg: '#111216',
    captionText: '#FAF9F5',
    bubbleBg: '#FFFFFF',
    bubbleBorder: '#111216',
    bubbleText: '#111216',
    previewGradient: 'linear-gradient(135deg, #16181D 0%, #6A6E78 55%, #F4F2EC 100%)',
  },
  {
    id: 'pencil',
    name: 'Pencil Sketch',
    subtitle: 'Warm archival paper, graphite hatching & drafted lines',
    paperBg: '#F3EDE0',
    inkColor: '#36332D',
    accent: '#6B665D',
    gutterColor: '#F3EDE0',
    captionBg: '#E6DEC9',
    captionText: '#2A2722',
    bubbleBg: '#FAF6EC',
    bubbleBorder: '#3F3B33',
    bubbleText: '#2A2722',
    previewGradient: 'linear-gradient(135deg, #4A463E 0%, #9E9689 55%, #F3EDE0 100%)',
  },
  {
    id: '3d',
    name: '3D Render',
    subtitle: 'Volumetric shading, specular rim lights & deep studio glow',
    paperBg: '#12151C',
    inkColor: '#D8A96B',
    accent: '#5FB4C7',
    gutterColor: '#0E1016',
    captionBg: 'rgba(18,21,28,0.92)',
    captionText: '#F4EEE2',
    bubbleBg: '#F6F4EF',
    bubbleBorder: '#2C3442',
    bubbleText: '#14171F',
    previewGradient: 'linear-gradient(135deg, #0D1B2A 0%, #315D75 55%, #D8A96B 100%)',
  },
  {
    id: 'noir_ink',
    name: 'Noir Ink',
    subtitle: 'High-contrast chiaroscuro shadows & amber spot color',
    paperBg: '#0E0F12',
    inkColor: '#F4EEE2',
    accent: '#D89B54',
    gutterColor: '#0B0C0F',
    captionBg: '#D89B54',
    captionText: '#120E08',
    bubbleBg: '#F4EEE2',
    bubbleBorder: '#121317',
    bubbleText: '#121317',
    previewGradient: 'linear-gradient(135deg, #07080A 0%, #262930 62%, #D89B54 100%)',
  },
  {
    id: 'watercolor',
    name: 'Watercolor',
    subtitle: 'Translucent pigment bleeds & delicate sepia linework',
    paperBg: '#F6F1E7',
    inkColor: '#3E332B',
    accent: '#C47D64',
    gutterColor: '#F6F1E7',
    captionBg: '#EFE5D5',
    captionText: '#3A2E26',
    bubbleBg: '#FFFDF8',
    bubbleBorder: '#57463A',
    bubbleText: '#2E251F',
    previewGradient: 'linear-gradient(135deg, #4B6A7A 0%, #C47D64 55%, #F2E3C9 100%)',
  },
];

export function getComicStyleMeta(style: ComicArtStyle): ComicStyleMeta {
  return COMIC_STYLES.find(s => s.id === style) || COMIC_STYLES[0];
}
