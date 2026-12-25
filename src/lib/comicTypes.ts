export type ComicArtStyle =
  | 'colorful_anime'
  | 'anime'
  | 'pencil'
  | '3d'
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
  | 'lens_flare'
  | 'smoke_poof'
  | 'lightning_arcs'
  | 'beta_flash'
  | 'screen_crack'
  | 'crosshatch_shadow';

export type ComicReactionSymbolType =
  | 'anger_vein'
  | 'sweat_drop'
  | 'spark_shock'
  | 'question_mark'
  | 'exclaim_burst'
  | 'glowing_eye_trail';

export interface ComicReactionSymbol {
  type: ComicReactionSymbolType;
  x: number; // 0..1000 panel coords
  y: number;
  scale?: number;
  color?: string;
}

export interface ComicCustomVectorLayer {
  id: string;
  layer: 'bg' | 'mid' | 'fg';
  d?: string; // arbitrary SVG path string in 0..1000 panel coords
  primitive?: 'path' | 'polygon' | 'circle' | 'ellipse' | 'line' | 'rect';
  points?: string;
  x?: number;
  y?: number;
  x2?: number;
  y2?: number;
  radius?: number;
  width?: number;
  height?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  opacity?: number;
  glow?: boolean;
  label?: string;
}

export interface ComicPanelCamera {
  zoom?: number; // 0.8..1.8
  panX?: number; // -250..250
  panY?: number; // -250..250
  focalX?: number; // 100..900 speedline vanishing point
  focalY?: number; // 100..900
  dutchAngle?: number; // -12..12 degrees
}

export interface ComicPanel {
  id: string;
  label?: string;
  cameraAngle: ComicCameraAngle;
  camera?: ComicPanelCamera;
  clipPolygonPoints?: string; // optional custom panel polygon points (0..1000 page space)
  skyTop: string;
  skyMid?: string;
  skyBottom: string;
  accent: string;
  lighting?: 'dramatic' | 'backlit' | 'sunset' | 'moonlit' | 'flash' | 'studio_3d' | 'soft' | 'daylight' | 'chiaroscuro';
  fx: ComicPanelFx;
  extraFx?: ComicPanelFx[];
  sceneElements: ComicSceneElement[];
  customLayers?: ComicCustomVectorLayer[];
  characters: ComicPanelCharacter[];
  symbols?: ComicReactionSymbol[];
  caption?: string;
  captionPos?: 'tl' | 'tr' | 'bl' | 'br';
  dialogues: ComicDialogue[];
  sfx?: ComicSfx;
}

export type ComicHairStyle =
  | 'spiky'
  | 'bob'
  | 'long_flowing'
  | 'ponytail'
  | 'sleek'
  | 'hooded'
  | 'short_messy'
  | 'wavy_layered'
  | 'twin_tails'
  | 'undercut'
  | 'dreads'
  | 'afro'
  | 'bald';

export type ComicAccessory =
  | 'none'
  | 'glasses'
  | 'scarf'
  | 'cape'
  | 'katana'
  | 'hat'
  | 'visor'
  | 'coat_collar';

export type ComicJawline = 'soft' | 'oval' | 'sharp' | 'square' | 'heart';
export type ComicEyeShape = 'round' | 'almond' | 'sharp_shonen' | 'narrow_cool' | 'wide_expressive';
export type ComicBrowStyle = 'thin' | 'bold' | 'fierce' | 'arched' | 'scarred';
export type ComicFaceMark =
  | 'none'
  | 'whiskers'
  | 'cheek_scar'
  | 'eye_scar'
  | 'freckles'
  | 'blush'
  | 'war_paint'
  | 'glasses_wire'
  | 'forehead_mark'
  | 'goatee'
  | 'stubble';

export type ComicOutfitStyle =
  | 'tactical_jacket'
  | 'trench_coat'
  | 'school_uniform'
  | 'kimono_robe'
  | 'street_hoodie'
  | 'armor_plate'
  | 'suit_tie'
  | 'tracksuit'
  | 'bodysuit'
  | 'casual_tee';

export type ComicCapeStyle = 'none' | 'cape' | 'scarf' | 'muffler' | 'shoulder_mantle';
export type ComicBuild = 'petite' | 'slim' | 'athletic' | 'broad' | 'stocky' | 'towering';

export type ComicCharacterArchetype =
  | 'generic'
  | 'robot_cat'
  | 'school_boy'
  | 'school_girl'
  | 'big_bully'
  | 'rich_kid'
  | 'ninja_boy'
  | 'shadow_ninja';

export type ComicPropType =
  | 'none'
  | 'air_cannon'
  | 'bamboo_copter'
  | 'rasengan'
  | 'big_light'
  | 'kunai'
  | 'shuriken'
  | 'dorayaki'
  | 'ramen_bowl'
  | 'scroll'
  | 'katana'
  | 'energy_blade'
  | 'staff'
  | 'shield'
  | 'book';

export type ComicPose =
  | 'standing'
  | 'running'
  | 'action_leap'
  | 'pointing'
  | 'clashing'
  | 'looking_back'
  | 'kneeling'
  | 'closeup_face'
  | 'flying'
  | 'charging'
  | 'laughing'
  | 'panicking'
  | 'guarding';

export type ComicExpression =
  | 'neutral'
  | 'determined'
  | 'shocked'
  | 'angry'
  | 'smiling'
  | 'sad'
  | 'smirk'
  | 'scared'
  | 'intense'
  | 'grin'
  | 'panic';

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
  | 'streetlamp'
  | 'tokyo_park'
  | 'anywhere_door'
  | 'clouds_dramatic'
  | 'cracked_ground'
  | 'energy_clash'
  | 'shadow_clones'
  | 'konoha_trees'
  | 'torii_gate'
  | 'smoke_bank'
  | 'kunai_volley';

export interface ComicCharacterRig {
  id: string;
  name: string;
  role?: string;
  archetype?: ComicCharacterArchetype;
  accentColor: string;
  skinTone: string;
  skinShadowTone?: string;
  eyeColor?: string;
  eyeShape?: ComicEyeShape;
  eyebrowStyle?: ComicBrowStyle;
  jawline?: ComicJawline;
  faceMarks?: ComicFaceMark;
  hairColor: string;
  hairHighlightColor?: string;
  outfitColor: string;
  secondaryColor?: string;
  outfitStyle?: ComicOutfitStyle;
  capeOrScarf?: ComicCapeStyle;
  hairStyle: ComicHairStyle;
  accessory: ComicAccessory;
  defaultProp?: ComicPropType;
  build?: ComicBuild;
  heightRatio?: number; // 0.72..1.25
  // Freehand custom SVG paths rendered directly onto the character rig every page
  customHeadSvg?: string;
  customOutfitSvg?: string;
  customAuraSvg?: string;
  // Psychological Character Bible
  description?: string;
  personality?: string;
  voiceStyle?: string;
  coreDesire?: string;
  fatalFlaw?: string;
  secret?: string;
  backstory?: string;
  combatStyle?: string;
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
  count?: number;
}

export interface ComicPanelCharacter {
  characterId: string;
  x: number; // 0..1000 panel coords
  y: number; // ground/anchor 0..1000
  scale?: number; // 0.5..2.2
  facing?: 'left' | 'right';
  pose: ComicPose;
  expression: ComicExpression;
  prop?: ComicPropType;
  aura?: boolean;
  highlightColor?: string;
  rotation?: number;
}

export interface ComicDialogue {
  id: string;
  speakerId?: string;
  speakerName?: string;
  text: string;
  style: ComicSpeechStyle;
  x: number; // 0..1000 bubble center
  y: number;
  tailX?: number; // pointer target X inside panel 0..1000
  tailY?: number; // pointer target Y inside panel 0..1000
  maxWidth?: number; // 180..440
}

export interface ComicSfx {
  text: string;
  x: number;
  y: number;
  color?: string;
  rotation?: number;
  size?: number; // 1..3.2
}

export interface ComicIssueBible {
  genre?: string;
  tone?: string;
  visualInfluences?: string;
  colorScript?: string;
  inkStyle?: 'gpen_crisp' | 'brush_bold' | 'pencil_sketch' | 'clean_cel';
  readingDirection?: 'ltr' | 'rtl';
  theme?: string;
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
  targetInitialPages: number;
  issueBible?: ComicIssueBible;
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
  shortName: string;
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
    name: 'Color Anime',
    shortName: 'Color',
    subtitle: 'Cel-shaded anime color & luminous skies',
    paperBg: '#FCFAF6',
    inkColor: '#14151C',
    accent: '#E86A33',
    gutterColor: '#FCFAF6',
    captionBg: '#FFE68C',
    captionText: '#14151C',
    bubbleBg: '#FFFFFF',
    bubbleBorder: '#14151C',
    bubbleText: '#14151C',
    previewGradient: 'linear-gradient(135deg, #2563A8 0%, #EE8434 58%, #FFE28A 100%)',
  },
  {
    id: 'anime',
    name: 'Manga Ink',
    shortName: 'Manga',
    subtitle: 'Crisp black ink & halftone screentones',
    paperBg: '#FAF8F3',
    inkColor: '#101114',
    accent: '#2B2E36',
    gutterColor: '#FAF8F3',
    captionBg: '#FFFFFF',
    captionText: '#101114',
    bubbleBg: '#FFFFFF',
    bubbleBorder: '#101114',
    bubbleText: '#101114',
    previewGradient: 'linear-gradient(135deg, #101114 0%, #6A6E78 58%, #F6F4EE 100%)',
  },
  {
    id: 'pencil',
    name: 'Pencil',
    shortName: 'Pencil',
    subtitle: 'Graphite cross-hatching on cream paper',
    paperBg: '#F2EBD9',
    inkColor: '#302C26',
    accent: '#635C52',
    gutterColor: '#F2EBD9',
    captionBg: '#E7DEC8',
    captionText: '#26231E',
    bubbleBg: '#FBF7EC',
    bubbleBorder: '#35312A',
    bubbleText: '#26231E',
    previewGradient: 'linear-gradient(135deg, #3D3830 0%, #9E9484 55%, #F2EBD9 100%)',
  },
  {
    id: '3d',
    name: '3D Cel',
    shortName: '3D',
    subtitle: 'Volumetric lighting & sculpted rim shades',
    paperBg: '#11141B',
    inkColor: '#D8A96B',
    accent: '#38B6E8',
    gutterColor: '#0C0E13',
    captionBg: '#1A2130',
    captionText: '#F4EEE2',
    bubbleBg: '#F8F6F1',
    bubbleBorder: '#1F2633',
    bubbleText: '#12151C',
    previewGradient: 'linear-gradient(135deg, #0D1B2A 0%, #2C678A 55%, #E8B86B 100%)',
  },
  {
    id: 'noir_ink',
    name: 'Noir',
    shortName: 'Noir',
    subtitle: 'Deep blacks with warm amber spot color',
    paperBg: '#0D0E11',
    inkColor: '#F2ECE0',
    accent: '#DF9B4A',
    gutterColor: '#0A0B0E',
    captionBg: '#DF9B4A',
    captionText: '#110D08',
    bubbleBg: '#F5EFE3',
    bubbleBorder: '#0E0F12',
    bubbleText: '#111216',
    previewGradient: 'linear-gradient(135deg, #060709 0%, #262930 62%, #DF9B4A 100%)',
  },
  {
    id: 'watercolor',
    name: 'Watercolor',
    shortName: 'Wash',
    subtitle: 'Soft pigment washes & sepia ink',
    paperBg: '#F6F0E4',
    inkColor: '#3B2F26',
    accent: '#C46F50',
    gutterColor: '#F6F0E4',
    captionBg: '#EFE3CE',
    captionText: '#31261F',
    bubbleBg: '#FFFDF8',
    bubbleBorder: '#503F34',
    bubbleText: '#2A211B',
    previewGradient: 'linear-gradient(135deg, #4B6E82 0%, #C46F50 55%, #F2E3C8 100%)',
  },
];

export function getComicStyleMeta(style: ComicArtStyle): ComicStyleMeta {
  return COMIC_STYLES.find(s => s.id === style) || COMIC_STYLES[0];
}
