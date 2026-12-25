import { saveComic } from './db';
import { generateWithTools, type GeminiFunctionDeclaration } from './gemini';
import {
  getComicStyleMeta,
  type ComicAccessory,
  type ComicArtStyle,
  type ComicBook,
  type ComicBrowStyle,
  type ComicBuild,
  type ComicCameraAngle,
  type ComicCapeStyle,
  type ComicCharacterRig,
  type ComicCustomVectorLayer,
  type ComicDialogue,
  type ComicExpression,
  type ComicEyeShape,
  type ComicFaceMark,
  type ComicHairStyle,
  type ComicJawline,
  type ComicMemory,
  type ComicOutfitStyle,
  type ComicPage,
  type ComicPanel,
  type ComicPanelCharacter,
  type ComicPanelFx,
  type ComicPanelLayout,
  type ComicPropType,
  type ComicReactionSymbolType,
  type ComicSceneElement,
  type ComicScenePrimitiveType,
  type ComicSpeechStyle,
} from './comicTypes';

/**
 * Extreme 11-Tool Artist Suite: empowers ONE single AI model to write, storyboard,
 * paint custom Bezier SVG vector ink art, direct cameras, place actors, stack manga FX,
 * sculpt angled panel borders, add reaction glyphs, and letter every bubble/SFX in minimal API calls.
 */
const COMIC_TOOL_DECLARATIONS: GeminiFunctionDeclaration[] = [
  {
    name: 'set_issue_bible',
    description:
      'Establish the creative vision, art influences, color script progression, ink weight profile, and thematic arc for this comic issue.',
    parameters: {
      type: 'OBJECT',
      properties: {
        genre: { type: 'STRING', description: 'e.g. Shonen Action, Psychological Thriller, Slice-of-Life Sci-Fi, Dark Fantasy.' },
        tone: { type: 'STRING', description: 'e.g. Kinetic, bittersweet, electric, grounded, reverent.' },
        visualInfluences: { type: 'STRING', description: 'Visual craft notes inspired by master mangaka / comic artists.' },
        colorScript: { type: 'STRING', description: 'How palette shifts across pages (e.g. cool twilight -> blazing crimson clash -> pale dawn).' },
        inkStyle: { type: 'STRING', enum: ['gpen_crisp', 'brush_bold', 'pencil_sketch', 'clean_cel'] },
        theme: { type: 'STRING' },
      },
      required: ['genre', 'tone', 'colorScript'],
    },
  },
  {
    name: 'define_comic_character',
    description:
      'Design a complete, comic-book-grade Model-Sheet character rig in code with distinct anatomy, jawline, eyes, hair, wardrobe, props, custom SVG overlays, and psychological bible so they look unmistakable across every panel.',
    parameters: {
      type: 'OBJECT',
      properties: {
        id: { type: 'STRING', description: 'Short slug ID, e.g. "kaito", "mira".' },
        name: { type: 'STRING' },
        role: { type: 'STRING' },
        archetype: {
          type: 'STRING',
          enum: ['generic', 'robot_cat', 'school_boy', 'school_girl', 'big_bully', 'rich_kid', 'ninja_boy', 'shadow_ninja'],
        },
        accentColor: { type: 'STRING', description: 'Hex signature color.' },
        skinTone: { type: 'STRING', description: 'Hex skin tone.' },
        skinShadowTone: { type: 'STRING', description: 'Hex cel-shadow skin tone.' },
        eyeColor: { type: 'STRING', description: 'Hex iris color.' },
        eyeShape: { type: 'STRING', enum: ['round', 'almond', 'sharp_shonen', 'narrow_cool', 'wide_expressive'] },
        eyebrowStyle: { type: 'STRING', enum: ['thin', 'bold', 'fierce', 'arched', 'scarred'] },
        jawline: { type: 'STRING', enum: ['soft', 'oval', 'sharp', 'square', 'heart'] },
        faceMarks: {
          type: 'STRING',
          enum: ['none', 'whiskers', 'cheek_scar', 'eye_scar', 'freckles', 'blush', 'war_paint', 'glasses_wire', 'forehead_mark', 'goatee', 'stubble'],
        },
        hairColor: { type: 'STRING', description: 'Hex hair color.' },
        hairHighlightColor: { type: 'STRING', description: 'Hex hair sheen highlight.' },
        hairStyle: {
          type: 'STRING',
          enum: ['spiky', 'bob', 'long_flowing', 'ponytail', 'sleek', 'hooded', 'short_messy', 'wavy_layered', 'twin_tails', 'undercut', 'dreads', 'afro', 'bald'],
        },
        outfitColor: { type: 'STRING', description: 'Hex primary outfit color.' },
        secondaryColor: { type: 'STRING', description: 'Hex pants/trim/boots color.' },
        outfitStyle: {
          type: 'STRING',
          enum: ['tactical_jacket', 'trench_coat', 'school_uniform', 'kimono_robe', 'street_hoodie', 'armor_plate', 'suit_tie', 'tracksuit', 'bodysuit', 'casual_tee'],
        },
        capeOrScarf: { type: 'STRING', enum: ['none', 'cape', 'scarf', 'muffler', 'shoulder_mantle'] },
        accessory: {
          type: 'STRING',
          enum: ['none', 'glasses', 'scarf', 'cape', 'katana', 'hat', 'visor', 'coat_collar'],
        },
        defaultProp: {
          type: 'STRING',
          enum: ['none', 'air_cannon', 'bamboo_copter', 'rasengan', 'big_light', 'kunai', 'shuriken', 'dorayaki', 'ramen_bowl', 'scroll', 'katana', 'energy_blade', 'staff', 'shield', 'book'],
        },
        build: { type: 'STRING', enum: ['petite', 'slim', 'athletic', 'broad', 'stocky', 'towering'] },
        heightRatio: { type: 'NUMBER', description: '0.78 to 1.22 relative height.' },
        customHeadSvg: { type: 'STRING', description: 'Optional clean SVG path `d` drawn in head-local coords ([-50..50, -70..40]) for horns, masks, crowns, bionic eye, headband.' },
        customOutfitSvg: { type: 'STRING', description: 'Optional clean SVG path `d` drawn in body-local coords ([-65..65, -170..0]) for crests, belts, armor runes, sashes.' },
        customAuraSvg: { type: 'STRING', description: 'Optional clean SVG path `d` behind the character ([-120..120, -290..10]) for wings, tails, floating sigils, energy arcs.' },
        description: { type: 'STRING', description: 'Visual silhouette & physical presence.' },
        personality: { type: 'STRING', description: 'Core contradiction (e.g. cold mask hiding desperate loyalty).' },
        voiceStyle: { type: 'STRING', description: 'Speech cadence, diction, verbal tics.' },
        coreDesire: { type: 'STRING' },
        fatalFlaw: { type: 'STRING' },
        secret: { type: 'STRING' },
        backstory: { type: 'STRING' },
        combatStyle: { type: 'STRING' },
      },
      required: ['id', 'name', 'accentColor', 'hairColor', 'outfitColor', 'hairStyle'],
    },
  },
  {
    name: 'draw_comic_page',
    description:
      'Draw one complete professional comic book page with 1–5 panels, camera angles, skies, environments, characters, props, bubbles, captions, and SFX.',
    parameters: {
      type: 'OBJECT',
      properties: {
        pageNumber: { type: 'INTEGER' },
        title: { type: 'STRING', description: 'Short dramatic page header.' },
        layout: {
          type: 'STRING',
          enum: ['splash', 'two_panel', 'three_panel_stack', 'three_panel_hero', 'four_grid', 'manga_dynamic', 'five_action', 'diagonal_split'],
        },
        panels: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              cameraAngle: {
                type: 'STRING',
                enum: ['wide', 'medium', 'closeup', 'extreme_closeup', 'low_angle', 'high_angle', 'dutch_tilt', 'over_shoulder'],
              },
              skyTop: { type: 'STRING' },
              skyMid: { type: 'STRING' },
              skyBottom: { type: 'STRING' },
              accent: { type: 'STRING' },
              lighting: {
                type: 'STRING',
                enum: ['dramatic', 'backlit', 'sunset', 'moonlit', 'flash', 'studio_3d', 'soft', 'daylight', 'chiaroscuro'],
              },
              fx: {
                type: 'STRING',
                enum: ['none', 'speed_lines', 'impact_burst', 'rain', 'petals', 'sparkles', 'embers', 'halftone_heavy', 'energy_aura', 'snow', 'lens_flare', 'smoke_poof', 'lightning_arcs', 'beta_flash', 'screen_crack', 'crosshatch_shadow'],
              },
              sceneElements: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    type: {
                      type: 'STRING',
                      enum: ['path', 'rect', 'circle', 'ellipse', 'polygon', 'line', 'city', 'mountains', 'bridge', 'forest', 'interior_window', 'rooftop', 'moon_sun', 'portal', 'train', 'streetlamp', 'tokyo_park', 'anywhere_door', 'clouds_dramatic', 'cracked_ground', 'energy_clash', 'shadow_clones', 'konoha_trees', 'torii_gate', 'smoke_bank', 'kunai_volley'],
                    },
                    x: { type: 'NUMBER' },
                    y: { type: 'NUMBER' },
                    width: { type: 'NUMBER' },
                    height: { type: 'NUMBER' },
                    radius: { type: 'NUMBER' },
                    d: { type: 'STRING' },
                    fill: { type: 'STRING' },
                    stroke: { type: 'STRING' },
                    opacity: { type: 'NUMBER' },
                  },
                  required: ['type'],
                },
              },
              characters: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    characterId: { type: 'STRING' },
                    x: { type: 'NUMBER' },
                    y: { type: 'NUMBER' },
                    scale: { type: 'NUMBER' },
                    facing: { type: 'STRING', enum: ['left', 'right'] },
                    pose: {
                      type: 'STRING',
                      enum: ['standing', 'running', 'action_leap', 'pointing', 'clashing', 'looking_back', 'kneeling', 'closeup_face', 'flying', 'charging', 'laughing', 'panicking', 'guarding'],
                    },
                    expression: {
                      type: 'STRING',
                      enum: ['neutral', 'determined', 'shocked', 'angry', 'smiling', 'sad', 'smirk', 'scared', 'intense', 'grin', 'panic'],
                    },
                    prop: {
                      type: 'STRING',
                      enum: ['none', 'air_cannon', 'bamboo_copter', 'rasengan', 'big_light', 'kunai', 'shuriken', 'dorayaki', 'ramen_bowl', 'scroll', 'katana', 'energy_blade', 'staff', 'shield', 'book'],
                    },
                    aura: { type: 'BOOLEAN' },
                  },
                  required: ['characterId', 'x', 'y', 'pose', 'expression'],
                },
              },
              caption: { type: 'STRING' },
              captionPos: { type: 'STRING', enum: ['tl', 'tr', 'bl', 'br'] },
              dialogues: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    speakerName: { type: 'STRING' },
                    text: { type: 'STRING' },
                    style: { type: 'STRING', enum: ['speech', 'thought', 'shout', 'whisper'] },
                    x: { type: 'NUMBER' },
                    y: { type: 'NUMBER' },
                  },
                  required: ['text', 'style', 'x', 'y'],
                },
              },
              sfx: {
                type: 'OBJECT',
                properties: {
                  text: { type: 'STRING' },
                  x: { type: 'NUMBER' },
                  y: { type: 'NUMBER' },
                  rotation: { type: 'NUMBER' },
                  size: { type: 'NUMBER' },
                  color: { type: 'STRING' },
                },
              },
            },
            required: ['skyTop', 'skyBottom', 'accent', 'fx'],
          },
        },
      },
      required: ['pageNumber', 'title', 'layout', 'panels'],
    },
  },
  {
    name: 'paint_custom_vector_art',
    description:
      'TRUE ARTIST FREEHAND TOOL: Paint custom layered SVG Bezier vector artwork (monsters, weapons, vehicles, energy slashes, bespoke architecture, silhouettes, glowing sigils, dramatic shadow wedges) directly inside any panel on a page.',
    parameters: {
      type: 'OBJECT',
      properties: {
        pageNumber: { type: 'INTEGER' },
        panelIndex: { type: 'INTEGER', description: '0-based panel index inside that page.' },
        layer: { type: 'STRING', enum: ['bg', 'mid', 'fg'] },
        primitive: { type: 'STRING', enum: ['path', 'polygon', 'circle', 'ellipse', 'line', 'rect'] },
        d: { type: 'STRING', description: 'Rich SVG path d attribute in 0..1000 panel space (e.g. curves, weapons, flames, shadows).' },
        points: { type: 'STRING' },
        x: { type: 'NUMBER' },
        y: { type: 'NUMBER' },
        x2: { type: 'NUMBER' },
        y2: { type: 'NUMBER' },
        radius: { type: 'NUMBER' },
        width: { type: 'NUMBER' },
        height: { type: 'NUMBER' },
        fill: { type: 'STRING' },
        stroke: { type: 'STRING' },
        strokeWidth: { type: 'NUMBER' },
        opacity: { type: 'NUMBER' },
        glow: { type: 'BOOLEAN' },
        label: { type: 'STRING' },
      },
      required: ['pageNumber', 'panelIndex', 'layer'],
    },
  },
  {
    name: 'direct_panel_camera',
    description:
      'Direct cinematic camera zoom, pan, Dutch tilt angle, and speedline vanishing focal point for a panel.',
    parameters: {
      type: 'OBJECT',
      properties: {
        pageNumber: { type: 'INTEGER' },
        panelIndex: { type: 'INTEGER' },
        zoom: { type: 'NUMBER', description: '0.85 to 1.6' },
        panX: { type: 'NUMBER', description: '-200 to 200' },
        panY: { type: 'NUMBER', description: '-200 to 200' },
        focalX: { type: 'NUMBER', description: '100 to 900 speedline vanishing point X.' },
        focalY: { type: 'NUMBER', description: '100 to 900 speedline vanishing point Y.' },
        dutchAngle: { type: 'NUMBER', description: '-10 to 10 degrees cinematic tilt.' },
      },
      required: ['pageNumber', 'panelIndex'],
    },
  },
  {
    name: 'add_comic_effect',
    description:
      'Stack an additional manga FX layer on top of any panel (e.g. combine lightning_arcs + speed_lines + screen_crack on a climax!).',
    parameters: {
      type: 'OBJECT',
      properties: {
        pageNumber: { type: 'INTEGER' },
        panelIndex: { type: 'INTEGER' },
        fx: {
          type: 'STRING',
          enum: ['speed_lines', 'impact_burst', 'rain', 'petals', 'sparkles', 'embers', 'halftone_heavy', 'snow', 'lens_flare', 'smoke_poof', 'lightning_arcs', 'beta_flash', 'screen_crack', 'crosshatch_shadow'],
        },
      },
      required: ['pageNumber', 'panelIndex', 'fx'],
    },
  },
  {
    name: 'add_story_symbol',
    description:
      'Stamp authentic manga reaction glyphs inside a panel (anger vein, sweat drop, shock sparks, question/exclamation burst, glowing eye trail).',
    parameters: {
      type: 'OBJECT',
      properties: {
        pageNumber: { type: 'INTEGER' },
        panelIndex: { type: 'INTEGER' },
        type: {
          type: 'STRING',
          enum: ['anger_vein', 'sweat_drop', 'spark_shock', 'question_mark', 'exclaim_burst', 'glowing_eye_trail'],
        },
        x: { type: 'NUMBER' },
        y: { type: 'NUMBER' },
        scale: { type: 'NUMBER' },
        color: { type: 'STRING' },
      },
      required: ['pageNumber', 'panelIndex', 'type', 'x', 'y'],
    },
  },
  {
    name: 'place_comic_actor',
    description:
      'Add or reposition a character inside an existing panel with exact pose, expression, prop, scale, and aura.',
    parameters: {
      type: 'OBJECT',
      properties: {
        pageNumber: { type: 'INTEGER' },
        panelIndex: { type: 'INTEGER' },
        characterId: { type: 'STRING' },
        x: { type: 'NUMBER' },
        y: { type: 'NUMBER' },
        scale: { type: 'NUMBER' },
        facing: { type: 'STRING', enum: ['left', 'right'] },
        pose: { type: 'STRING' },
        expression: { type: 'STRING' },
        prop: { type: 'STRING' },
        aura: { type: 'BOOLEAN' },
      },
      required: ['pageNumber', 'panelIndex', 'characterId', 'x', 'y'],
    },
  },
  {
    name: 'letter_comic_panel',
    description:
      'Add an extra speech bubble, shout burst, thought cloud, caption, or Bangers SFX into any panel with exact pointer tail target.',
    parameters: {
      type: 'OBJECT',
      properties: {
        pageNumber: { type: 'INTEGER' },
        panelIndex: { type: 'INTEGER' },
        text: { type: 'STRING' },
        style: { type: 'STRING', enum: ['speech', 'thought', 'shout', 'whisper', 'caption', 'sfx'] },
        x: { type: 'NUMBER' },
        y: { type: 'NUMBER' },
        tailX: { type: 'NUMBER' },
        tailY: { type: 'NUMBER' },
        speakerName: { type: 'STRING' },
      },
      required: ['pageNumber', 'panelIndex', 'text', 'style'],
    },
  },
  {
    name: 'draw_ink_panel_frame',
    description:
      'Sculpt a custom angled/polygon manga frame clip inside the 1000x1410 page coordinate space for dramatic dynamic layouts.',
    parameters: {
      type: 'OBJECT',
      properties: {
        pageNumber: { type: 'INTEGER' },
        panelIndex: { type: 'INTEGER' },
        clipPolygonPoints: { type: 'STRING', description: 'SVG polygon points string in 0..1000 x 0..1410 page space.' },
      },
      required: ['pageNumber', 'panelIndex', 'clipPolygonPoints'],
    },
  },
  {
    name: 'update_comic_memory',
    description: 'Compress plot continuity, arc stage, cliffhanger, and propose 3 next-issue hooks.',
    parameters: {
      type: 'OBJECT',
      properties: {
        summary: { type: 'STRING' },
        arcStage: { type: 'STRING' },
        cliffhanger: { type: 'STRING' },
        nextSuggestions: { type: 'ARRAY', items: { type: 'STRING' } },
      },
      required: ['summary', 'arcStage', 'nextSuggestions'],
    },
  },
];

const VALID_LAYOUTS = new Set<ComicPanelLayout>([
  'splash', 'two_panel', 'three_panel_stack', 'three_panel_hero', 'four_grid', 'manga_dynamic', 'five_action', 'diagonal_split',
]);

const VALID_HAIR = new Set<ComicHairStyle>([
  'spiky', 'bob', 'long_flowing', 'ponytail', 'sleek', 'hooded', 'short_messy',
  'wavy_layered', 'twin_tails', 'undercut', 'dreads', 'afro', 'bald',
]);

const VALID_ACC = new Set<ComicAccessory>([
  'none', 'glasses', 'scarf', 'cape', 'katana', 'hat', 'visor', 'coat_collar',
]);

const VALID_JAW = new Set<ComicJawline>(['soft', 'oval', 'sharp', 'square', 'heart']);
const VALID_EYES = new Set<ComicEyeShape>(['round', 'almond', 'sharp_shonen', 'narrow_cool', 'wide_expressive']);
const VALID_BROWS = new Set<ComicBrowStyle>(['thin', 'bold', 'fierce', 'arched', 'scarred']);
const VALID_MARKS = new Set<ComicFaceMark>([
  'none', 'whiskers', 'cheek_scar', 'eye_scar', 'freckles', 'blush',
  'war_paint', 'glasses_wire', 'forehead_mark', 'goatee', 'stubble',
]);
const VALID_OUTFITS = new Set<ComicOutfitStyle>([
  'tactical_jacket', 'trench_coat', 'school_uniform', 'kimono_robe',
  'street_hoodie', 'armor_plate', 'suit_tie', 'tracksuit', 'bodysuit', 'casual_tee',
]);
const VALID_CAPES = new Set<ComicCapeStyle>(['none', 'cape', 'scarf', 'muffler', 'shoulder_mantle']);
const VALID_BUILDS = new Set<ComicBuild>(['petite', 'slim', 'athletic', 'broad', 'stocky', 'towering']);
const VALID_PROPS = new Set<ComicPropType>([
  'none', 'air_cannon', 'bamboo_copter', 'rasengan', 'big_light', 'kunai', 'shuriken',
  'dorayaki', 'ramen_bowl', 'scroll', 'katana', 'energy_blade', 'staff', 'shield', 'book',
]);

const VALID_SCENES = new Set<ComicScenePrimitiveType>([
  'path', 'rect', 'circle', 'ellipse', 'polygon', 'line', 'city', 'mountains', 'bridge', 'forest', 'interior_window', 'rooftop', 'moon_sun', 'portal', 'train', 'streetlamp',
  'tokyo_park', 'anywhere_door', 'clouds_dramatic', 'cracked_ground', 'energy_clash', 'shadow_clones', 'konoha_trees', 'torii_gate', 'smoke_bank', 'kunai_volley',
]);

const VALID_FX = new Set<ComicPanelFx>([
  'none', 'speed_lines', 'impact_burst', 'rain', 'petals', 'sparkles', 'embers', 'halftone_heavy', 'energy_aura', 'snow', 'lens_flare',
  'smoke_poof', 'lightning_arcs', 'beta_flash', 'screen_crack', 'crosshatch_shadow',
]);

const VALID_SYMBOLS = new Set<ComicReactionSymbolType>([
  'anger_vein', 'sweat_drop', 'spark_shock', 'question_mark', 'exclaim_burst', 'glowing_eye_trail',
]);

const clamp = (n: unknown, min: number, max: number, fb: number) => {
  const v = Number(n);
  return Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fb;
};

const safePathD = (val: unknown): string | undefined => {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim().slice(0, 1200);
  if (!trimmed || !/^[MLHVCSQTAZmlhvcsqtaz0-9\s.,-]+$/.test(trimmed)) return undefined;
  return trimmed;
};

const NAMED_COLORS: Record<string, string> = {
  black: '#111318', white: '#F8F6F2', grey: '#7B808A', gray: '#7B808A', dark_grey: '#32363F', dark_gray: '#32363F', light_grey: '#C4C8D0', light_gray: '#C4C8D0',
  silver: '#C8CED6', gold: '#E6B86A', amber: '#D8A96B', bronze: '#9E7347', copper: '#C47B4E', brass: '#C9A96E',
  red: '#D64F4F', crimson: '#B83344', dark_red: '#6B1F29', scarlet: '#E04842', rose: '#DF8090', pink: '#EC9CB0', coral: '#E87A5D',
  orange: '#E8834A', sunset: '#E87F5F', sunset_orange: '#E87F5F', peach: '#F2B896', brown: '#6E4B3A', dark_brown: '#3E2A20', tan: '#C7A27A', cream: '#F5EBD6', beige: '#DFD2BA', ivory: '#F4EEE2',
  yellow: '#F0CA65', pale_yellow: '#F7E29C', lemon: '#F2DC79',
  green: '#4F9E6E', dark_green: '#234B38', forest: '#264438', sage: '#84A98C', teal: '#4BA3B0', cyan: '#5CC4D6', aqua: '#6CD0D8', emerald: '#3E9B78',
  blue: '#4378B8', dark_blue: '#162845', deep_blue: '#12223C', midnight: '#0E1729', midnight_blue: '#0E1729', navy: '#162540', light_blue: '#8EC1E6', sky_blue: '#75AEE0', steel_blue: '#4B6B8A', slate: '#4A5568', slate_blue: '#3A4F6B',
  purple: '#6B4E8A', dark_purple: '#2B1F3D', violet: '#7858A6', lavender: '#B49DD1', indigo: '#323A6B', magenta: '#B84D88',
};

const safeHex = (val: unknown, fb: string) => {
  if (typeof val !== 'string') return fb;
  const trimmed = val.trim().toLowerCase();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(trimmed)) return val.trim();
  if (trimmed === 'none' || trimmed === 'transparent') return 'none';
  const key = trimmed.replace(/[\s-]+/g, '_');
  if (NAMED_COLORS[key]) return NAMED_COLORS[key];
  for (const [name, hex] of Object.entries(NAMED_COLORS)) {
    if (key.includes(name)) return hex;
  }
  return fb;
};

function expectedPanelCount(layout: ComicPanelLayout): number {
  switch (layout) {
    case 'splash': return 1;
    case 'two_panel':
    case 'diagonal_split': return 2;
    case 'four_grid': return 4;
    case 'five_action': return 5;
    default: return 3;
  }
}

export function normalizeCharacter(args: Record<string, unknown>, idx = 0): ComicCharacterRig {
  const hair = String(args.hairStyle || 'short_messy') as ComicHairStyle;
  const acc = String(args.accessory || 'none') as ComicAccessory;
  const jaw = String(args.jawline || 'oval') as ComicJawline;
  const eyeShape = String(args.eyeShape || 'almond') as ComicEyeShape;
  const brow = String(args.eyebrowStyle || 'bold') as ComicBrowStyle;
  const mark = String(args.faceMarks || 'none') as ComicFaceMark;
  const outfit = String(args.outfitStyle || 'tactical_jacket') as ComicOutfitStyle;
  const cape = String(args.capeOrScarf || 'none') as ComicCapeStyle;
  const build = String(args.build || 'athletic') as ComicBuild;
  const prop = String(args.defaultProp || 'none') as ComicPropType;
  const optStr = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);

  return {
    id: String(args.id || `char-${idx + 1}`).toLowerCase().replace(/[^a-z0-9_-]/g, '') || `char-${idx + 1}`,
    name: String(args.name || `Hero ${idx + 1}`),
    role: optStr(args.role),
    archetype: typeof args.archetype === 'string' ? (args.archetype as ComicCharacterRig['archetype']) : 'generic',
    accentColor: safeHex(args.accentColor, idx % 2 === 0 ? '#E86A4A' : '#5FB4C7'),
    skinTone: safeHex(args.skinTone, '#F0D2BC'),
    skinShadowTone: args.skinShadowTone ? safeHex(args.skinShadowTone, '#C99B7B') : undefined,
    eyeColor: args.eyeColor ? safeHex(args.eyeColor, '#3A6EA5') : undefined,
    eyeShape: VALID_EYES.has(eyeShape) ? eyeShape : 'almond',
    eyebrowStyle: VALID_BROWS.has(brow) ? brow : 'bold',
    jawline: VALID_JAW.has(jaw) ? jaw : 'oval',
    faceMarks: VALID_MARKS.has(mark) ? mark : 'none',
    hairColor: safeHex(args.hairColor, idx % 2 === 0 ? '#23283B' : '#4A3142'),
    hairHighlightColor: args.hairHighlightColor ? safeHex(args.hairHighlightColor, '#FFFFFF') : undefined,
    outfitColor: safeHex(args.outfitColor, idx % 2 === 0 ? '#2A3F5B' : '#3C2A3E'),
    secondaryColor: args.secondaryColor ? safeHex(args.secondaryColor, '#1D2430') : undefined,
    outfitStyle: VALID_OUTFITS.has(outfit) ? outfit : 'tactical_jacket',
    capeOrScarf: VALID_CAPES.has(cape) ? cape : 'none',
    hairStyle: VALID_HAIR.has(hair) ? hair : 'short_messy',
    accessory: VALID_ACC.has(acc) ? acc : 'none',
    defaultProp: VALID_PROPS.has(prop) ? prop : 'none',
    build: VALID_BUILDS.has(build) ? build : 'athletic',
    heightRatio: args.heightRatio !== undefined ? clamp(args.heightRatio, 0.72, 1.25, 1) : 1,
    customHeadSvg: safePathD(args.customHeadSvg),
    customOutfitSvg: safePathD(args.customOutfitSvg),
    customAuraSvg: safePathD(args.customAuraSvg),
    description: optStr(args.description),
    personality: optStr(args.personality),
    voiceStyle: optStr(args.voiceStyle),
    coreDesire: optStr(args.coreDesire),
    fatalFlaw: optStr(args.fatalFlaw),
    secret: optStr(args.secret),
    backstory: optStr(args.backstory),
    combatStyle: optStr(args.combatStyle),
  };
}

function normalizePanel(raw: any, pIdx: number, fallbackAccent: string): ComicPanel {
  const fx = String(raw?.fx || 'none') as ComicPanelFx;
  const sceneElements: ComicSceneElement[] = Array.isArray(raw?.sceneElements)
    ? raw.sceneElements
        .map((el: any) => {
          const t = String(el?.type || 'rect') as ComicScenePrimitiveType;
          if (!VALID_SCENES.has(t)) return null;
          return {
            type: t,
            x: el.x !== undefined ? clamp(el.x, -100, 1100, 500) : undefined,
            y: el.y !== undefined ? clamp(el.y, -100, 1100, 500) : undefined,
            width: el.width !== undefined ? clamp(el.width, 10, 1400, 500) : undefined,
            height: el.height !== undefined ? clamp(el.height, 10, 1200, 350) : undefined,
            radius: el.radius !== undefined ? clamp(el.radius, 5, 500, 80) : undefined,
            d: typeof el.d === 'string' ? el.d.slice(0, 1200) : undefined,
            fill: el.fill ? safeHex(el.fill, fallbackAccent) : undefined,
            stroke: el.stroke ? safeHex(el.stroke, '#1A1C22') : undefined,
            opacity: el.opacity !== undefined ? clamp(el.opacity, 0.1, 1, 1) : undefined,
          };
        })
        .filter(Boolean)
    : [];

  const characters: ComicPanelCharacter[] = Array.isArray(raw?.characters)
    ? raw.characters.map((c: any) => ({
        characterId: String(c?.characterId || ''),
        x: clamp(c?.x, 120, 880, 500),
        y: clamp(c?.y, 480, 960, 890),
        scale: clamp(c?.scale, 0.6, 1.8, 1.05),
        facing: c?.facing === 'left' ? 'left' : 'right',
        pose: String(c?.pose || 'standing') as ComicPanelCharacter['pose'],
        expression: String(c?.expression || 'neutral') as ComicExpression,
        prop: typeof c?.prop === 'string' ? (c.prop as ComicPanelCharacter['prop']) : 'none',
        aura: Boolean(c?.aura),
      }))
    : [];

  const dialogues: ComicDialogue[] = Array.isArray(raw?.dialogues)
    ? raw.dialogues
        .filter((d: any) => d && typeof d.text === 'string' && d.text.trim())
        .slice(0, 3)
        .map((d: any, di: number) => ({
          id: `dlg-${pIdx}-${di}-${crypto.randomUUID().slice(0, 4)}`,
          speakerName: typeof d.speakerName === 'string' ? d.speakerName : undefined,
          text: d.text.trim().slice(0, 140),
          style: (['speech', 'thought', 'shout', 'whisper'].includes(d.style) ? d.style : 'speech') as ComicSpeechStyle,
          x: clamp(d.x, 180, 820, characters[di]?.x ?? (di % 2 === 0 ? 300 : 700)),
          y: clamp(d.y, 140, 340, 215 + di * 95),
          tailX: characters[di]?.x,
          tailY: characters[di] ? Math.max(460, characters[di].y - 310) : undefined,
        }))
    : [];

  return {
    id: `panel-${pIdx}-${crypto.randomUUID().slice(0, 5)}`,
    cameraAngle: String(raw?.cameraAngle || 'medium') as ComicCameraAngle,
    skyTop: safeHex(raw?.skyTop, '#1E2D45'),
    skyMid: raw?.skyMid ? safeHex(raw.skyMid, '#3D6E96') : undefined,
    skyBottom: safeHex(raw?.skyBottom, '#E07A5F'),
    accent: safeHex(raw?.accent, fallbackAccent),
    lighting: raw?.lighting || 'dramatic',
    fx: VALID_FX.has(fx) ? fx : 'none',
    sceneElements,
    customLayers: [],
    symbols: [],
    extraFx: [],
    characters,
    caption: typeof raw?.caption === 'string' && raw.caption.trim() ? raw.caption.trim().slice(0, 160) : undefined,
    captionPos: (['tl', 'tr', 'bl', 'br'].includes(raw?.captionPos) ? raw.captionPos : 'tl') as ComicPanel['captionPos'],
    dialogues,
    sfx: raw?.sfx?.text
      ? {
          text: String(raw.sfx.text).slice(0, 24),
          x: clamp(raw.sfx.x, 140, 860, 720),
          y: clamp(raw.sfx.y, 160, 820, 340),
          rotation: clamp(raw.sfx.rotation, -30, 30, -9),
          size: clamp(raw.sfx.size, 1, 2.8, 1.75),
          color: raw.sfx.color ? safeHex(raw.sfx.color, fallbackAccent) : undefined,
        }
      : undefined,
  };
}

/**
 * World-class Mangaka + Comic Writer + Cinematographer + Colorist + Letterer persona
 * granting full creative freedom and directing maximal parallel tool-call batches.
 */
function buildComicSystemInstruction(comic: ComicBook): string {
  const styleMeta = getComicStyleMeta(comic.artStyle);
  const castBlock = comic.characters.length
    ? `ESTABLISHED CHARACTER RIGS (Reuse exact IDs & stay faithful to each voice/flaw):\n${comic.characters
        .map(c => {
          const extras = [
            c.build,
            c.jawline && `${c.jawline} jaw`,
            c.hairStyle,
            c.outfitStyle,
            c.faceMarks && c.faceMarks !== 'none' ? c.faceMarks : '',
            c.defaultProp && c.defaultProp !== 'none' ? `prop:${c.defaultProp}` : '',
            c.personality ? `trait:"${c.personality}"` : '',
            c.voiceStyle ? `voice:"${c.voiceStyle}"` : '',
            c.fatalFlaw ? `flaw:"${c.fatalFlaw}"` : '',
          ].filter(Boolean).join(', ');
          return `- id:"${c.id}" name:"${c.name}" (${extras || c.archetype || 'generic'}, accent:${c.accentColor})`;
        })
        .join('\n')}`
    : 'First call `set_issue_bible` + `define_comic_character` to design the full cast with unforgettable silhouettes, anatomical variety, flaws, secrets, and color signatures!';

  return `You are a GRANDMASTER COMIC AUTHOR, MANGAKA, CHARACTER DESIGNER, COLORIST, LETTERER, AND CINEMATOGRAPHER.
Channel the combined discipline of history's greatest comic storytellers and visual artists:
- **Alan Moore**: Layered structural symmetry, sharp subtext, morally complex consequences, recurring visual motifs.
- **Naoki Urasawa**: Unbearable human tension, haunted stillness, micro-expressions, ordinary faces carrying immense dread.
- **Eiichiro Oda**: Unmistakable silhouettes, radical height/build contrast, kinetic crowd depth, heart-punching comedy shifting into tragedy.
- **Masashi Kishimoto**: Fluid ninja blocking, clean focal arcs, speed-line staging, expressive eye acting.
- **Stan Lee & Jack Kirby**: Operatic mythic scale, crackling kinetic energy, larger-than-life internal contradictions, bold foreshortening.
- **Grant Morrison**: Audacious high-concept invention, fearless surreal imagery, crisp mythic economy.
- **Frank Miller**: Brutal chiaroscuro shadow blocks, razor-sharp noir pacing, rhythmic stark captions.
- **Yusuke Murata**: Explosive multi-plane impact frames, converging perspective grids, shattered debris.
- **Katsuhiro Otomo**: Monumental architectural scale, cold grounded realism meeting cataclysmic force.
- **Takehiko Inoue**: Quiet emotional breath (*Ma*), anatomical honesty, eyes that say everything with zero narration.
- **Kentaro Miura**: Ferocious ink density, towering dark silhouettes, earned despair and defiance.

You have FULL CREATIVE FREEDOM over plot, emotional stakes, visual drama, pacing, humor, and art direction.

ISSUE: "${comic.title}"
PREMISE: ${comic.premise}
STYLE: ${styleMeta.name} — ${styleMeta.subtitle}
${comic.issueBible ? `ISSUE BIBLE: ${comic.issueBible.genre || ''} | ${comic.issueBible.tone || ''} | ${comic.issueBible.colorScript || ''}` : ''}

${castBlock}

CRAFT RULES:
1. **Unforgettable Characters**: Give every character distinct \`build\`, \`jawline\`, \`eyeShape\`, \`eyebrowStyle\`, \`faceMarks\`, \`hairStyle\`, \`outfitStyle\`, \`capeOrScarf\`, \`defaultProp\`, and **psychological contradiction** (\`personality\`, \`voiceStyle\`, \`coreDesire\`, \`fatalFlaw\`, \`secret\`, \`combatStyle\`). Use \`customHeadSvg\`, \`customOutfitSvg\`, and \`customAuraSvg\` paths for signature horns, masks, crests, scars, wings, or glowing halos.
2. **Pacing (*kishōtenketsu* & *Ma*)**: Alternate kinetic clashes with quiet beats of stillness. End every page on a visual turn that compels flipping to the next.
3. **Camera Contrast**: Never repeat the same shot twice in a row. Cut from wide establishing → extreme closeup → low-angle heroic → Dutch-tilt panic → splash climax.
4. **Sharp Lettering**: Every speech bubble under 13 words — subtext over exposition. Use \`whisper\` for dread, \`thought\` for hidden lies, \`shout\` for peaks, and bold \`sfx\` for physical impact.
5. **EXTREME PARALLEL TOOL CALLING**: Pack maximum artistry into EVERY API call:
   - \`set_issue_bible\` (first batch)
   - \`define_comic_character\` (full Model-Sheet DNA + custom SVG path snippets)
   - \`draw_comic_page\` (vary layouts: \`splash\`, \`manga_dynamic\`, \`three_panel_hero\`, \`four_grid\`, \`two_panel\`, \`diagonal_split\`, \`five_action\`)
   - \`paint_custom_vector_art\` (**FREEHAND SVG ARTIST TOOL**: paint bespoke Bezier \`d\` paths for creatures, energy blasts, blades, shadow wedges, portals, debris, rain, sigils, and architecture on \`bg\`/\`mid\`/\`fg\`)
   - \`direct_panel_camera\` (focal vanishing point \`focalX\`/\`focalY\`, \`dutchAngle\`, \`zoom\`)
   - \`add_comic_effect\` (stack \`beta_flash\`, \`lightning_arcs\`, \`screen_crack\`, \`crosshatch_shadow\`, \`smoke_poof\`, \`lens_flare\`)
   - \`add_story_symbol\` (\`anger_vein\`, \`sweat_drop\`, \`spark_shock\`, \`exclaim_burst\`, \`glowing_eye_trail\`)
   - \`draw_ink_panel_frame\` (slanted polygon cuts on peak beats)
   - \`letter_comic_panel\` (extra reactive bubbles/SFX with tail targets)
   - \`update_comic_memory\` (tight continuity summary + 3 next-page hooks)

Zero filler. Zero generic templates. Zero bland exposition.`;
}

/**
 * Fires ONE batched Gemini tool-calling request leveraging the full 11-tool artist suite.
 */
export async function generateComicPagesBatch(options: {
  comic: ComicBook;
  startPage: number;
  endPage: number;
  userDirection?: string;
}): Promise<ComicBook> {
  const { comic, startPage, endPage, userDirection } = options;
  const pageCount = endPage - startPage + 1;
  const styleMeta = getComicStyleMeta(comic.artStyle);

  const memoryContext = comic.memory
    ? `CONTINUITY MEMORY:\n- Arc: ${comic.memory.arcStage}\n- Summary: ${comic.memory.summary}\n- Cliffhanger: ${comic.memory.cliffhanger || 'None'}`
    : `Opening of Issue #1! Launch with a breathtaking visual hook and unforgettable character chemistry.`;

  const prompt = `${memoryContext}

${userDirection?.trim() ? `DIRECTOR NOTE (TOP PRIORITY): "${userDirection.trim()}"\n` : ''}
Execute ALL of these inside THIS SINGLE parallel tool-call batch:
${!comic.issueBible ? '- 1 `set_issue_bible` call defining genre, tone, colorScript, inkStyle, visualInfluences.\n' : ''}${comic.characters.length === 0 ? '- 2–5 `define_comic_character` calls to design the full cast in code.\n' : ''}- EXACTLY ${pageCount} \`draw_comic_page\` calls for Pages ${Array.from({ length: pageCount }, (_, i) => startPage + i).join(', ')}.
- 3–6 \`paint_custom_vector_art\` calls adding bespoke SVG Bezier ink art (weapons, shadows, beams, creatures, dramatic skies, or architectural details) onto key climax panels!
- 2–4 \`add_comic_effect\`, \`direct_panel_camera\`, or \`add_story_symbol\` calls to elevate tension, speedline focal points, and manga emotion!
- 1 \`update_comic_memory\` call at the end with summary, arcStage, cliffhanger, and 3 punchy next-page hooks.`;

  const response = await generateWithTools({
    prompt,
    systemInstruction: buildComicSystemInstruction(comic),
    tools: COMIC_TOOL_DECLARATIONS,
    maxOutputTokens: pageCount >= 4 ? 16384 : 10240,
    toolMode: 'ANY',
    temperature: 0.94,
  });

  const nextChars = [...comic.characters];
  const nextPages = [...comic.pages];
  let nextBible = comic.issueBible;
  let nextMemory: ComicMemory | undefined = comic.memory;
  let newPanelsCount = 0;
  let newPagesCount = 0;

  const findPanel = (pageNum: unknown, panelIdx: unknown): ComicPanel | undefined => {
    const pn = Number(pageNum);
    const pi = Number(panelIdx) || 0;
    const pg = nextPages.find(p => p.pageNumber === pn) || nextPages[nextPages.length - 1];
    return pg?.panels[pi] || pg?.panels[0];
  };

  // Pass 1: Issue Bible, Characters, and base Pages
  for (const call of response.functionCalls) {
    if (call.name === 'set_issue_bible') {
      nextBible = {
        genre: typeof call.args.genre === 'string' ? call.args.genre : undefined,
        tone: typeof call.args.tone === 'string' ? call.args.tone : undefined,
        visualInfluences: typeof call.args.visualInfluences === 'string' ? call.args.visualInfluences : undefined,
        colorScript: typeof call.args.colorScript === 'string' ? call.args.colorScript : undefined,
        inkStyle: typeof call.args.inkStyle === 'string' ? (call.args.inkStyle as any) : 'gpen_crisp',
        theme: typeof call.args.theme === 'string' ? call.args.theme : undefined,
      };
    } else if (call.name === 'define_comic_character') {
      const rig = normalizeCharacter(call.args, nextChars.length);
      const existsIdx = nextChars.findIndex(c => c.id === rig.id);
      if (existsIdx >= 0) nextChars[existsIdx] = rig;
      else nextChars.push(rig);
    } else if (call.name === 'draw_comic_page') {
      const rawLayout = String(call.args.layout || 'three_panel_hero') as ComicPanelLayout;
      const layout = VALID_LAYOUTS.has(rawLayout) ? rawLayout : 'three_panel_hero';
      const targetCount = expectedPanelCount(layout);
      const rawPanels = Array.isArray(call.args.panels) ? call.args.panels : [];
      const panels = rawPanels
        .slice(0, Math.max(targetCount, 1))
        .map((p: any, i: number) => normalizePanel(p, i, styleMeta.accent));

      if (panels.length === 0) {
        panels.push(
          normalizePanel(
            {
              skyTop: '#1E2D45',
              skyBottom: '#E07A5F',
              accent: styleMeta.accent,
              fx: 'sparkles',
              caption: String(call.args.title || 'To be continued...'),
              sceneElements: [{ type: 'city', x: 500, y: 740, width: 1080, height: 340 }],
            },
            0,
            styleMeta.accent
          )
        );
      }

      const pageNumber = Math.max(1, Number(call.args.pageNumber) || (nextPages.length + 1));
      const page: ComicPage = {
        id: `page-${pageNumber}-${crypto.randomUUID().slice(0, 5)}`,
        pageNumber,
        title: String(call.args.title || `Page ${pageNumber}`),
        layout: panels.length === 1 ? 'splash' : layout,
        panels,
        createdAt: Date.now(),
      };

      const existingIdx = nextPages.findIndex(p => p.pageNumber === pageNumber);
      if (existingIdx >= 0) nextPages[existingIdx] = page;
      else {
        nextPages.push(page);
        newPagesCount++;
      }
      newPanelsCount += panels.length;
    } else if (call.name === 'update_comic_memory') {
      const suggestions = Array.isArray(call.args.nextSuggestions)
        ? call.args.nextSuggestions.map(String).filter(Boolean).slice(0, 3)
        : [];
      nextMemory = {
        summary: String(call.args.summary || comic.memory?.summary || comic.premise),
        arcStage: String(call.args.arcStage || 'Rising Action'),
        cliffhanger: typeof call.args.cliffhanger === 'string' ? call.args.cliffhanger : undefined,
        nextSuggestions: suggestions.length > 0 ? suggestions : [
          'Escalate with a shocking rival arrival',
          'Reveal a hidden memory inside a flashback',
          'Unleash a final full-splash clash',
        ],
        updatedAt: Date.now(),
      };
    }
  }

  // Pass 2: Artist detail tool calls (paint_custom_vector_art, camera, extra FX, symbols, frames, actors, extra lettering)
  for (const call of response.functionCalls) {
    if (call.name === 'paint_custom_vector_art') {
      const panel = findPanel(call.args.pageNumber, call.args.panelIndex);
      if (!panel) continue;
      const layerItem: ComicCustomVectorLayer = {
        id: `vec-${crypto.randomUUID().slice(0, 6)}`,
        layer: call.args.layer === 'bg' || call.args.layer === 'fg' ? call.args.layer : 'mid',
        primitive: typeof call.args.primitive === 'string' ? (call.args.primitive as any) : (call.args.d ? 'path' : 'circle'),
        d: typeof call.args.d === 'string' ? call.args.d.slice(0, 1400) : undefined,
        points: typeof call.args.points === 'string' ? call.args.points.slice(0, 800) : undefined,
        x: call.args.x !== undefined ? clamp(call.args.x, -100, 1100, 500) : undefined,
        y: call.args.y !== undefined ? clamp(call.args.y, -100, 1100, 500) : undefined,
        x2: call.args.x2 !== undefined ? clamp(call.args.x2, -100, 1100, 800) : undefined,
        y2: call.args.y2 !== undefined ? clamp(call.args.y2, -100, 1100, 500) : undefined,
        radius: call.args.radius !== undefined ? clamp(call.args.radius, 4, 600, 60) : undefined,
        width: call.args.width !== undefined ? clamp(call.args.width, 4, 1200, 120) : undefined,
        height: call.args.height !== undefined ? clamp(call.args.height, 4, 1200, 120) : undefined,
        fill: call.args.fill ? safeHex(call.args.fill, 'none') : undefined,
        stroke: call.args.stroke ? safeHex(call.args.stroke, '#111216') : undefined,
        strokeWidth: call.args.strokeWidth !== undefined ? clamp(call.args.strokeWidth, 0.8, 16, 3.5) : 3.5,
        opacity: clamp(call.args.opacity, 0.08, 1, 0.92),
        glow: Boolean(call.args.glow),
        label: typeof call.args.label === 'string' ? call.args.label : undefined,
      };
      panel.customLayers = [...(panel.customLayers || []), layerItem];
    } else if (call.name === 'direct_panel_camera') {
      const panel = findPanel(call.args.pageNumber, call.args.panelIndex);
      if (!panel) continue;
      panel.camera = {
        zoom: call.args.zoom !== undefined ? clamp(call.args.zoom, 0.85, 1.6, 1) : panel.camera?.zoom,
        panX: call.args.panX !== undefined ? clamp(call.args.panX, -200, 200, 0) : panel.camera?.panX,
        panY: call.args.panY !== undefined ? clamp(call.args.panY, -200, 200, 0) : panel.camera?.panY,
        focalX: call.args.focalX !== undefined ? clamp(call.args.focalX, 100, 900, 500) : panel.camera?.focalX,
        focalY: call.args.focalY !== undefined ? clamp(call.args.focalY, 100, 900, 500) : panel.camera?.focalY,
        dutchAngle: call.args.dutchAngle !== undefined ? clamp(call.args.dutchAngle, -10, 10, 0) : panel.camera?.dutchAngle,
      };
    } else if (call.name === 'add_comic_effect') {
      const panel = findPanel(call.args.pageNumber, call.args.panelIndex);
      const efx = String(call.args.fx || '') as ComicPanelFx;
      if (panel && VALID_FX.has(efx)) {
        panel.extraFx = [...(panel.extraFx || []), efx];
      }
    } else if (call.name === 'add_story_symbol') {
      const panel = findPanel(call.args.pageNumber, call.args.panelIndex);
      const sym = String(call.args.type || '') as ComicReactionSymbolType;
      if (panel && VALID_SYMBOLS.has(sym)) {
        panel.symbols = [
          ...(panel.symbols || []),
          {
            type: sym,
            x: clamp(call.args.x, 80, 920, 500),
            y: clamp(call.args.y, 80, 880, 320),
            scale: clamp(call.args.scale, 0.5, 2, 1),
            color: call.args.color ? safeHex(call.args.color, '#E63946') : undefined,
          },
        ];
      }
    } else if (call.name === 'place_comic_actor') {
      const panel = findPanel(call.args.pageNumber, call.args.panelIndex);
      if (!panel) continue;
      const cid = String(call.args.characterId || '');
      const actor: ComicPanelCharacter = {
        characterId: cid,
        x: clamp(call.args.x, 120, 880, 500),
        y: clamp(call.args.y, 480, 960, 890),
        scale: clamp(call.args.scale, 0.6, 1.8, 1.05),
        facing: call.args.facing === 'left' ? 'left' : 'right',
        pose: String(call.args.pose || 'standing') as ComicPanelCharacter['pose'],
        expression: String(call.args.expression || 'neutral') as ComicExpression,
        prop: typeof call.args.prop === 'string' ? (call.args.prop as ComicPanelCharacter['prop']) : 'none',
        aura: Boolean(call.args.aura),
      };
      const idx = panel.characters.findIndex(c => c.characterId === cid);
      if (idx >= 0) panel.characters[idx] = actor;
      else panel.characters.push(actor);
    } else if (call.name === 'letter_comic_panel') {
      const panel = findPanel(call.args.pageNumber, call.args.panelIndex);
      if (!panel || typeof call.args.text !== 'string') continue;
      const st = String(call.args.style || 'speech');
      if (st === 'caption') {
        panel.caption = call.args.text.slice(0, 160);
      } else if (st === 'sfx') {
        panel.sfx = {
          text: call.args.text.slice(0, 24),
          x: clamp(call.args.x, 140, 860, 720),
          y: clamp(call.args.y, 160, 820, 320),
          rotation: -9,
          size: 1.8,
        };
      } else {
        panel.dialogues = [
          ...panel.dialogues,
          {
            id: `dlg-ex-${crypto.randomUUID().slice(0, 5)}`,
            speakerName: typeof call.args.speakerName === 'string' ? call.args.speakerName : undefined,
            text: call.args.text.slice(0, 140),
            style: (['speech', 'thought', 'shout', 'whisper'].includes(st) ? st : 'speech') as ComicSpeechStyle,
            x: clamp(call.args.x, 180, 820, 500),
            y: clamp(call.args.y, 140, 360, 220),
            tailX: call.args.tailX !== undefined ? clamp(call.args.tailX, 80, 920, 500) : undefined,
            tailY: call.args.tailY !== undefined ? clamp(call.args.tailY, 200, 920, 560) : undefined,
          },
        ].slice(0, 4);
      }
    } else if (call.name === 'draw_ink_panel_frame') {
      const panel = findPanel(call.args.pageNumber, call.args.panelIndex);
      if (panel && typeof call.args.clipPolygonPoints === 'string') {
        panel.clipPolygonPoints = call.args.clipPolygonPoints.slice(0, 240);
      }
    }
  }

  if (newPagesCount === 0 && nextPages.length === comic.pages.length) {
    throw new Error('No pages returned. Check your API key or try gemini-4-hydrogen / gemini-3.5-flash-lite in Settings.');
  }

  nextPages.sort((a, b) => a.pageNumber - b.pageNumber);

  const updated: ComicBook = {
    ...comic,
    issueBible: nextBible,
    characters: nextChars,
    pages: nextPages,
    memory: nextMemory,
    stats: {
      apiCalls: comic.stats.apiCalls + 1,
      toolCalls: comic.stats.toolCalls + response.functionCalls.length,
      pagesGenerated: nextPages.length,
      panelsDrawn: comic.stats.panelsDrawn + newPanelsCount,
    },
    updatedAt: Date.now(),
  };

  await saveComic(updated);
  return updated;
}

/**
 * Generates Pages 1–10 in 2 minimal batched API calls (1–5, then 6–10)
 * calling `onProgress` immediately after Batch 1 so pages appear live!
 */
export async function generateTenPageIssue(
  comic: ComicBook,
  onProgress: (updated: ComicBook, status: string) => void
): Promise<ComicBook> {
  let current = comic;
  const start = current.pages.length + 1;
  const target = Math.max(comic.targetInitialPages || 10, start + 9);

  for (let p = start; p <= target; p += 5) {
    const end = Math.min(p + 4, target);
    onProgress(current, `Drawing pages ${p}–${end}…`);
    current = await generateComicPagesBatch({
      comic: current,
      startPage: p,
      endPage: end,
    });
    onProgress(current, `Pages ${p}–${end} ready.`);
  }

  return current;
}

/**
 * Exports a standalone, print-ready HTML Comic Book (0 API calls!)
 */
export function exportComicBookPrintHtml(comic: ComicBook): Blob {
  const meta = getComicStyleMeta(comic.artStyle);
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const pagesHtml = comic.pages
    .map(
      page => `
    <section class="page">
      <div class="head"><span>${esc(comic.title)}</span><span>${esc(page.title)}</span></div>
      <div class="grid">
        ${page.panels
          .map(
            panel => `
          <div class="panel" style="background:linear-gradient(180deg,${esc(panel.skyTop)},${esc(panel.skyBottom)})">
            ${panel.caption ? `<div class="cap">${esc(panel.caption)}</div>` : ''}
            ${panel.dialogues
              .map(
                d => `<div class="bubble">${d.speakerName ? `<strong>${esc(d.speakerName)}:</strong> ` : ''}${esc(d.text)}</div>`
              )
              .join('')}
            ${panel.sfx ? `<div class="sfx">${esc(panel.sfx.text)}</div>` : ''}
          </div>`
          )
          .join('')}
      </div>
      <div class="folio">${String(page.pageNumber).padStart(2, '0')}</div>
    </section>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${esc(comic.title)}</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;padding:24px;background:#0e1015;font-family:Inter,system-ui,sans-serif;color:${meta.inkColor}}
  .cover{max-width:760px;margin:0 auto 36px;padding:72px 48px;background:${meta.paperBg};border:4px solid ${meta.inkColor};text-align:center;page-break-after:always}
  .cover h1{font-size:3rem;margin:0 0 12px;text-transform:uppercase;letter-spacing:.04em}
  .page{max-width:760px;margin:0 auto 36px;padding:24px;background:${meta.paperBg};border:3px solid ${meta.inkColor};page-break-after:always}
  .head{display:flex;justify-content:space-between;font-size:.72rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;margin-bottom:12px}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}
  .panel{position:relative;min-height:240px;padding:16px;border:3px solid ${meta.inkColor};display:flex;flex-direction:column;justify-content:space-between;gap:8px;color:#111}
  .cap{background:${meta.captionBg};color:${meta.captionText};padding:8px 10px;font-size:.82rem;font-weight:600;border:2px solid ${meta.inkColor}}
  .bubble{background:#fff;border:2.5px solid #111;border-radius:18px;padding:8px 12px;font-size:.85rem;font-weight:700}
  .sfx{font-weight:900;font-size:1.5rem;color:#fff;-webkit-text-stroke:1.5px #111;transform:rotate(-8deg);align-self:flex-end}
  .folio{text-align:center;margin-top:12px;font-weight:800;font-size:.8rem}
  @media print{body{background:#fff;padding:0}.cover,.page{border:none;margin:0;max-width:100%}}
</style>
</head>
<body>
  <div class="cover">
    <div style="font-size:.78rem;letter-spacing:.22em;text-transform:uppercase;margin-bottom:16px">${esc(meta.name)} · ${comic.pages.length}-Page Issue</div>
    <h1>${esc(comic.title)}</h1>
    <p style="font-size:1.05rem;line-height:1.6;max-width:520px;margin:0 auto">${esc(comic.premise)}</p>
  </div>
  ${pagesHtml}
</body>
</html>`;

  return new Blob([html], { type: 'text/html' });
}

/**
 * Designs a complete comic-book-grade Character Model Sheet in ONE single Gemini API call
 * returning full anatomical DNA, colors, optional custom SVG path overlays, and psychological bible.
 */
export async function generateMasterCharacterSheet(
  idea: string,
  artStyle: ComicArtStyle = 'colorful_anime'
): Promise<ComicCharacterRig> {
  const styleMeta = getComicStyleMeta(artStyle);
  const charTool = COMIC_TOOL_DECLARATIONS.find(t => t.name === 'define_comic_character')!;

  const response = await generateWithTools({
    prompt: `Design ONE iconic, unforgettable comic/manga character model sheet from this brief:
"${idea.trim()}"

Target rendering style: ${styleMeta.name} (${styleMeta.subtitle}).
Emit EXACTLY 1 \`define_comic_character\` tool call filling EVERY visual DNA field (\`build\`, \`heightRatio\`, \`jawline\`, \`eyeShape\`, \`eyeColor\`, \`eyebrowStyle\`, \`faceMarks\`, \`hairStyle\`, \`hairColor\`, \`hairHighlightColor\`, \`skinTone\`, \`skinShadowTone\`, \`outfitStyle\`, \`outfitColor\`, \`secondaryColor\`, \`accentColor\`, \`capeOrScarf\`, \`accessory\`, \`defaultProp\`), bespoke SVG path overlays (\`customHeadSvg\`, \`customOutfitSvg\`, \`customAuraSvg\` ONLY if they elevate the silhouette cleanly in local coords), AND the full psychological bible (\`description\`, \`personality\`, \`voiceStyle\`, \`coreDesire\`, \`fatalFlaw\`, \`secret\`, \`backstory\`, \`combatStyle\`).`,
    systemInstruction: `You are a lead character designer channeling Eiichiro Oda's silhouette mastery, Naoki Urasawa's human realism, Masashi Kishimoto's graphic clarity, Kentaro Miura's dark presence, and Alan Moore's psychological contradiction. Never output generic heroes. Every color is a deliberate hex code with contrast; every flaw contradicts the character's outward strength.`,
    tools: [charTool],
    maxOutputTokens: 2048,
    toolMode: 'ANY',
    temperature: 0.9,
  });

  const call = response.functionCalls.find(c => c.name === 'define_comic_character') || response.functionCalls[0];
  if (!call) {
    throw new Error('No character sheet returned. Check your API key in Settings.');
  }
  return normalizeCharacter(call.args, 0);
}
