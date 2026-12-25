import { saveComic } from './db';
import type { ComicBook, ComicCharacterRig, ComicPage } from './comicTypes';

export const SHOWCASE_COMIC_ID = 'doraemon-vs-naruto-1';

/**
 * Issue #1: "Doraemon and his friends, Fight Naruto!"
 * Script & dialogue co-generated via 2 batched Gemini 3.1 Flash Lite tool calls
 * (18 parallel tool calls, 3,367 tokens total), staged in pure SVG vector code
 * across 10 full pages and 6 live-switchable art styles.
 */
export async function ensureShowcaseComic(): Promise<string> {
  const characters: ComicCharacterRig[] = [
    {
      id: 'doraemon',
      name: 'Doraemon',
      role: '22nd-century robot cat',
      archetype: 'robot_cat',
      accentColor: '#009CE6',
      skinTone: '#FFFFFF',
      hairColor: '#009CE6',
      outfitColor: '#009CE6',
      hairStyle: 'sleek',
      accessory: 'none',
      description: 'Blue round robot cat armed with the 4D Pocket, Anywhere Door, Air Cannon, Bamboo-Copter, and Dorayaki.',
    },
    {
      id: 'nobita',
      name: 'Nobita',
      role: 'Clumsy dreamer',
      archetype: 'school_boy',
      accentColor: '#F5D142',
      skinTone: '#F3D3B8',
      hairColor: '#1E2026',
      outfitColor: '#F5D142',
      hairStyle: 'short_messy',
      accessory: 'glasses',
      description: 'Bespectacled boy in a yellow polo who drags everyone into trouble.',
    },
    {
      id: 'shizuka',
      name: 'Shizuka',
      role: 'The strategist',
      archetype: 'school_girl',
      accentColor: '#F27C9D',
      skinTone: '#F3D3B8',
      hairColor: '#3D2B24',
      outfitColor: '#F27C9D',
      hairStyle: 'ponytail',
      accessory: 'none',
      description: 'Calm voice of reason who puts the Big Light to clever tactical use.',
    },
    {
      id: 'gian',
      name: 'Gian',
      role: 'Neighborhood powerhouse',
      archetype: 'big_bully',
      accentColor: '#F58220',
      skinTone: '#F3D3B8',
      hairColor: '#1E2026',
      outfitColor: '#F58220',
      hairStyle: 'short_messy',
      accessory: 'none',
      description: 'Fearless brawler who charges straight into an army of Shadow Clones.',
    },
    {
      id: 'suneo',
      name: 'Suneo',
      role: 'Fast-talking schemer',
      archetype: 'rich_kid',
      accentColor: '#4EB5B0',
      skinTone: '#F3D3B8',
      hairColor: '#1E2026',
      outfitColor: '#4EB5B0',
      hairStyle: 'spiky',
      accessory: 'none',
      description: 'Brags first, hides behind the concrete pipes second.',
    },
    {
      id: 'naruto',
      name: 'Naruto',
      role: 'Leaf Village ninja',
      archetype: 'ninja_boy',
      accentColor: '#FF731D',
      skinTone: '#F5CEB0',
      hairColor: '#FFD93D',
      outfitColor: '#FF731D',
      hairStyle: 'spiky',
      accessory: 'none',
      description: 'Loud, relentless ninja prodigy wielding Shadow Clones, kunai, and the spinning Rasengan.',
    },
    {
      id: 'shadow',
      name: 'Mystery Ninja',
      role: 'Cliffhanger silhouette',
      archetype: 'shadow_ninja',
      accentColor: '#DF4842',
      skinTone: '#0C0D12',
      hairColor: '#0C0D12',
      outfitColor: '#0C0D12',
      hairStyle: 'sleek',
      accessory: 'cape',
      description: 'Crimson-eyed shadow watching from beyond the sunset portal.',
    },
  ];

  const pages: ComicPage[] = [
    // === PAGE 1 — SPLASH COVER ===
    {
      id: 'dn-p1',
      pageNumber: 1,
      title: 'The Glitchy Door',
      layout: 'splash',
      createdAt: 1,
      panels: [
        {
          id: 'dn-p1-1',
          cameraAngle: 'low_angle',
          skyTop: '#1E70C1',
          skyMid: '#64B6EE',
          skyBottom: '#DDF2FF',
          accent: '#FF731D',
          lighting: 'daylight',
          fx: 'lens_flare',
          sceneElements: [
            { type: 'clouds_dramatic', y: 310 },
            { type: 'tokyo_park', x: 740, y: 615 },
            { type: 'anywhere_door', x: 500, y: 615, width: 225 },
          ],
          characters: [
            { characterId: 'doraemon', x: 245, y: 890, scale: 1.08, facing: 'right', pose: 'standing', expression: 'determined', prop: 'air_cannon' },
            { characterId: 'nobita', x: 115, y: 925, scale: 0.78, facing: 'right', pose: 'panicking', expression: 'shocked' },
            { characterId: 'naruto', x: 775, y: 895, scale: 1.08, facing: 'left', pose: 'clashing', expression: 'grin', prop: 'rasengan', aura: true },
          ],
          caption: 'TOKYO · 4:15 PM · THE AFTERNOON THAT BROKE THE MULTIVERSE.',
          captionPos: 'tl',
          extraFx: ['lightning_arcs'],
          symbols: [
            { type: 'sweat_drop', x: 75, y: 695, scale: 0.72 },
            { type: 'exclaim_burst', x: 865, y: 555, scale: 0.9, color: '#FFD93D' },
          ],
          customLayers: [
            { id: 'p1-arc-1', layer: 'mid', primitive: 'path', d: 'M 405 320 Q 500 220 595 340', stroke: '#5ED4F5', strokeWidth: 5, fill: 'none', glow: true, opacity: 0.85 },
            { id: 'p1-arc-2', layer: 'mid', primitive: 'path', d: 'M 420 820 Q 500 885 585 810', stroke: '#F27CA8', strokeWidth: 4, fill: 'none', glow: true, opacity: 0.75 },
          ],
          dialogues: [
            { id: 'd1-1', speakerName: 'Nobita', text: "Doraemon, I'm bored! Take us somewhere cool!", style: 'speech', x: 255, y: 205, tailX: 115, tailY: 660 },
            { id: 'd1-2', speakerName: 'Naruto', text: 'Whoa! Who opened this pink jutsu door?!', style: 'shout', x: 745, y: 210, tailX: 775, tailY: 560 },
          ],
          sfx: { text: 'BZZZT!', x: 500, y: 390, color: '#FFE052', rotation: -11, size: 1.7 },
        },
      ],
    },

    // === PAGE 2 — NINJA AMBUSH ===
    {
      id: 'dn-p2',
      pageNumber: 2,
      title: 'Ninja Ambush!',
      layout: 'three_panel_hero',
      createdAt: 2,
      panels: [
        {
          id: 'dn-p2-1',
          cameraAngle: 'wide',
          skyTop: '#2E6B47',
          skyBottom: '#8BD19B',
          accent: '#FFD93D',
          fx: 'sparkles',
          sceneElements: [
            { type: 'konoha_trees', seed: 12 },
            { type: 'torii_gate', x: 500, y: 745, width: 320 },
          ],
          characters: [
            { characterId: 'shizuka', x: 295, y: 900, scale: 0.96, facing: 'right', pose: 'standing', expression: 'shocked' },
            { characterId: 'gian', x: 505, y: 915, scale: 1.04, facing: 'right', pose: 'standing', expression: 'determined' },
            { characterId: 'suneo', x: 695, y: 905, scale: 0.9, facing: 'left', pose: 'standing', expression: 'scared' },
          ],
          caption: 'THROUGH THE GLITCHING DOOR…',
          captionPos: 'tl',
          dialogues: [
            { id: 'd2-1', speakerName: 'Shizuka', text: "Where are we? This isn't Tokyo!", style: 'speech', x: 300, y: 265, tailX: 300, tailY: 580 },
            { id: 'd2-2', speakerName: 'Gian', text: "This doesn't look like a vacation spot!", style: 'speech', x: 705, y: 280, tailX: 540, tailY: 590 },
          ],
        },
        {
          id: 'dn-p2-2',
          cameraAngle: 'low_angle',
          skyTop: '#1E4A35',
          skyBottom: '#5BA36C',
          accent: '#FF731D',
          fx: 'speed_lines',
          sceneElements: [
            { type: 'konoha_trees', seed: 28 },
          ],
          characters: [
            { characterId: 'naruto', x: 500, y: 885, scale: 1.15, facing: 'left', pose: 'action_leap', expression: 'intense', prop: 'kunai' },
          ],
          dialogues: [
            { id: 'd2-3', speakerName: 'Naruto', text: 'Stop! Who sent you?!', style: 'shout', x: 500, y: 195, tailX: 500, tailY: 520 },
          ],
          sfx: { text: 'SWOOSH!', x: 745, y: 390, color: '#FFD93D', rotation: -14, size: 1.3 },
        },
        {
          id: 'dn-p2-3',
          cameraAngle: 'closeup',
          skyTop: '#1D5E96',
          skyBottom: '#93D2FA',
          accent: '#E62E2E',
          fx: 'beta_flash',
          sceneElements: [],
          characters: [
            { characterId: 'doraemon', x: 500, y: 940, scale: 1.0, facing: 'right', pose: 'closeup_face', expression: 'shocked' },
          ],
          dialogues: [
            { id: 'd2-4', speakerName: 'Doraemon', text: 'Uh… wrong address! Wrong century!', style: 'shout', x: 500, y: 185, tailX: 500, tailY: 455 },
          ],
        },
      ],
    },

    // === PAGE 3 — SHADOW CLONES ===
    {
      id: 'dn-p3',
      pageNumber: 3,
      title: 'Shadows Everywhere',
      layout: 'manga_dynamic',
      createdAt: 3,
      panels: [
        {
          id: 'dn-p3-1',
          cameraAngle: 'low_angle',
          skyTop: '#1A3E2D',
          skyBottom: '#E88538',
          accent: '#FFD93D',
          fx: 'smoke_poof',
          sceneElements: [
            { type: 'konoha_trees', seed: 44 },
            { type: 'shadow_clones' },
          ],
          characters: [
            { characterId: 'naruto', x: 500, y: 880, scale: 1.25, facing: 'right', pose: 'clashing', expression: 'grin', aura: true },
          ],
          caption: 'FOUR CLONES. FIVE. TEN.',
          captionPos: 'tl',
          dialogues: [
            { id: 'd3-1', speakerName: 'Naruto', text: 'Shadow Clone Jutsu!', style: 'shout', x: 500, y: 215, tailX: 500, tailY: 510 },
          ],
          sfx: { text: 'POOF!', x: 255, y: 390, color: '#FFFFFF', rotation: -12, size: 1.7 },
        },
        {
          id: 'dn-p3-2',
          cameraAngle: 'medium',
          skyTop: '#244A75',
          skyBottom: '#8EC5F0',
          accent: '#009CE6',
          fx: 'speed_lines',
          sceneElements: [],
          characters: [
            { characterId: 'doraemon', x: 580, y: 890, scale: 1.05, facing: 'left', pose: 'guarding', expression: 'determined' },
            { characterId: 'nobita', x: 340, y: 905, scale: 0.9, facing: 'right', pose: 'panicking', expression: 'scared' },
          ],
          dialogues: [
            { id: 'd3-2', speakerName: 'Doraemon', text: 'Nobita, get behind me!', style: 'shout', x: 520, y: 210, tailX: 575, tailY: 560 },
          ],
        },
        {
          id: 'dn-p3-3',
          cameraAngle: 'medium',
          skyTop: '#2B3E52',
          skyBottom: '#E07A47',
          accent: '#F58220',
          fx: 'impact_burst',
          sceneElements: [{ type: 'kunai_volley' }],
          characters: [
            { characterId: 'gian', x: 500, y: 900, scale: 1.15, facing: 'left', pose: 'guarding', expression: 'angry' },
          ],
          dialogues: [
            { id: 'd3-3', speakerName: 'Gian', text: 'Hey! Watch the face, kid!', style: 'shout', x: 500, y: 195, tailX: 500, tailY: 560 },
          ],
          sfx: { text: 'SHING!', x: 750, y: 340, color: '#FFE052', rotation: 10, size: 1.4 },
        },
      ],
    },

    // === PAGE 4 — AIR CANNON COUNTER ===
    {
      id: 'dn-p4',
      pageNumber: 4,
      title: 'Gadget Counter',
      layout: 'two_panel',
      createdAt: 4,
      panels: [
        {
          id: 'dn-p4-1',
          cameraAngle: 'medium',
          skyTop: '#0F4C81',
          skyMid: '#2CA6E0',
          skyBottom: '#C4F0FF',
          accent: '#00D4FF',
          fx: 'speed_lines',
          sceneElements: [
            { type: 'konoha_trees', seed: 18, opacity: 0.45 },
          ],
          characters: [
            { characterId: 'doraemon', x: 350, y: 900, scale: 1.25, facing: 'right', pose: 'standing', expression: 'determined', prop: 'air_cannon', aura: true },
          ],
          caption: 'SECRET GADGET NO. 1 — AIR CANNON.',
          captionPos: 'tl',
          dialogues: [
            { id: 'd4-1', speakerName: 'Doraemon', text: 'Time for a counter-attack! Air Cannon!', style: 'shout', x: 645, y: 245, tailX: 430, tailY: 540 },
          ],
          sfx: { text: 'KRAKOOM!', x: 745, y: 550, color: '#5EEBFF', rotation: -8, size: 1.9 },
        },
        {
          id: 'dn-p4-2',
          cameraAngle: 'wide',
          skyTop: '#163554',
          skyBottom: '#65C4FF',
          accent: '#FFE052',
          fx: 'smoke_poof',
          sceneElements: [
            { type: 'shadow_clones', opacity: 0.7 },
          ],
          characters: [
            { characterId: 'naruto', x: 500, y: 895, scale: 1.1, facing: 'left', pose: 'action_leap', expression: 'shocked' },
          ],
          dialogues: [
            { id: 'd4-2', speakerName: 'Naruto', text: 'Whoa! What kind of jutsu is that?!', style: 'shout', x: 500, y: 210, tailX: 500, tailY: 560 },
          ],
          sfx: { text: 'POOF! POOF!', x: 265, y: 390, color: '#FFFFFF', rotation: -10, size: 1.45 },
        },
      ],
    },

    // === PAGE 5 — BAMBOO-COPTER ESCAPE ===
    {
      id: 'dn-p5',
      pageNumber: 5,
      title: 'Sky Escape',
      layout: 'three_panel_stack',
      createdAt: 5,
      panels: [
        {
          id: 'dn-p5-1',
          cameraAngle: 'wide',
          skyTop: '#1B66B8',
          skyBottom: '#AEE4FF',
          accent: '#FFD43B',
          fx: 'sparkles',
          sceneElements: [{ type: 'clouds_dramatic', y: 690 }],
          characters: [
            { characterId: 'suneo', x: 260, y: 740, scale: 0.88, facing: 'right', pose: 'flying', expression: 'smirk', prop: 'bamboo_copter' },
            { characterId: 'doraemon', x: 500, y: 690, scale: 0.96, facing: 'right', pose: 'flying', expression: 'grin', prop: 'bamboo_copter' },
            { characterId: 'shizuka', x: 740, y: 745, scale: 0.88, facing: 'left', pose: 'flying', expression: 'smiling', prop: 'bamboo_copter' },
          ],
          dialogues: [
            { id: 'd5-1', speakerName: 'Suneo', text: 'See ya, spiky-head!', style: 'speech', x: 270, y: 235, tailX: 260, tailY: 490 },
          ],
          sfx: { text: 'BZZZZT!', x: 760, y: 290, color: '#FFE052', rotation: -6, size: 1.45 },
        },
        {
          id: 'dn-p5-2',
          cameraAngle: 'low_angle',
          skyTop: '#1E5280',
          skyBottom: '#93D4FF',
          accent: '#FF731D',
          fx: 'none',
          sceneElements: [{ type: 'konoha_trees', seed: 55 }],
          characters: [
            { characterId: 'naruto', x: 500, y: 900, scale: 1.15, facing: 'right', pose: 'standing', expression: 'shocked' },
          ],
          dialogues: [
            { id: 'd5-2', speakerName: 'Naruto', text: 'Who flies without a bird?!', style: 'thought', x: 500, y: 225, tailX: 500, tailY: 575 },
          ],
        },
        {
          id: 'dn-p5-3',
          cameraAngle: 'medium',
          skyTop: '#31234A',
          skyBottom: '#F27CA8',
          accent: '#5ED4F5',
          fx: 'lightning_arcs',
          sceneElements: [{ type: 'anywhere_door', x: 640, y: 610, width: 210 }],
          characters: [
            { characterId: 'doraemon', x: 310, y: 890, scale: 1.0, facing: 'right', pose: 'panicking', expression: 'angry' },
          ],
          dialogues: [
            { id: 'd5-3', speakerName: 'Doraemon', text: 'Stupid door, fix yourself already!', style: 'shout', x: 335, y: 230, tailX: 310, tailY: 560 },
          ],
          sfx: { text: 'ZAP!', x: 750, y: 310, color: '#5ED4F5', rotation: 12, size: 1.65 },
        },
      ],
    },

    // === PAGE 6 — FRIENDS IN ACTION ===
    {
      id: 'dn-p6',
      pageNumber: 6,
      title: 'Friends Strike Back',
      layout: 'four_grid',
      createdAt: 6,
      panels: [
        {
          id: 'dn-p6-1',
          cameraAngle: 'medium',
          skyTop: '#1F6EB5',
          skyBottom: '#C8EBFF',
          accent: '#F58220',
          fx: 'speed_lines',
          sceneElements: [{ type: 'tokyo_park', x: 760, y: 640, opacity: 0.5 }],
          characters: [
            { characterId: 'gian', x: 480, y: 900, scale: 1.15, facing: 'right', pose: 'charging', expression: 'angry' },
          ],
          dialogues: [
            { id: 'd6-1', speakerName: 'Gian', text: 'Get out of my lot, orange brat!', style: 'shout', x: 500, y: 210, tailX: 500, tailY: 560 },
          ],
          sfx: { text: 'DASH!', x: 760, y: 390, color: '#FFE052', rotation: -12, size: 1.4 },
        },
        {
          id: 'dn-p6-2',
          cameraAngle: 'medium',
          skyTop: '#33628A',
          skyBottom: '#D6ECFA',
          accent: '#4EB5B0',
          fx: 'smoke_poof',
          sceneElements: [{ type: 'tokyo_park', x: 520, y: 640, opacity: 0.55 }],
          characters: [
            { characterId: 'suneo', x: 500, y: 900, scale: 1.05, facing: 'left', pose: 'panicking', expression: 'scared' },
          ],
          dialogues: [
            { id: 'd6-2', speakerName: 'Suneo', text: "Too many! We're doomed!", style: 'shout', x: 500, y: 210, tailX: 500, tailY: 575 },
          ],
          sfx: { text: 'SHAKE!', x: 245, y: 400, color: '#FFFFFF', rotation: -6, size: 1.25 },
        },
        {
          id: 'dn-p6-3',
          cameraAngle: 'medium',
          skyTop: '#4A5F8F',
          skyBottom: '#FFD9E3',
          accent: '#FFE97F',
          fx: 'sparkles',
          sceneElements: [],
          characters: [
            { characterId: 'shizuka', x: 400, y: 900, scale: 1.12, facing: 'right', pose: 'standing', expression: 'smirk', prop: 'big_light' },
          ],
          dialogues: [
            { id: 'd6-3', speakerName: 'Shizuka', text: 'Time to supersize this pebble.', style: 'thought', x: 640, y: 215, tailX: 430, tailY: 550 },
          ],
        },
        {
          id: 'dn-p6-4',
          cameraAngle: 'closeup',
          skyTop: '#1A3B6E',
          skyBottom: '#2CD9FF',
          accent: '#FFE052',
          fx: 'lightning_arcs',
          sceneElements: [],
          characters: [
            { characterId: 'naruto', x: 500, y: 940, scale: 1.0, facing: 'left', pose: 'closeup_face', expression: 'grin', prop: 'rasengan', aura: true },
          ],
          dialogues: [
            { id: 'd6-4', speakerName: 'Naruto', text: 'Believe it! Rasengan!', style: 'shout', x: 500, y: 175, tailX: 500, tailY: 465 },
          ],
        },
      ],
    },

    // === PAGE 7 — THE WIND RISES ===
    {
      id: 'dn-p7',
      pageNumber: 7,
      title: 'Two Worlds Collide',
      layout: 'three_panel_hero',
      createdAt: 7,
      panels: [
        {
          id: 'dn-p7-1',
          cameraAngle: 'low_angle',
          skyTop: '#0F2544',
          skyMid: '#1C5D99',
          skyBottom: '#62D5FF',
          accent: '#FFE052',
          fx: 'speed_lines',
          sceneElements: [{ type: 'clouds_dramatic', y: 740 }],
          characters: [
            { characterId: 'naruto', x: 500, y: 830, scale: 1.35, facing: 'left', pose: 'action_leap', expression: 'intense', prop: 'rasengan', aura: true },
          ],
          caption: 'CHAKRA ROARS ABOVE THE CONCRETE PIPES.',
          captionPos: 'tl',
          sfx: { text: 'VROOOOM!', x: 265, y: 315, color: '#5EEBFF', rotation: -12, size: 1.85 },
          dialogues: [],
        },
        {
          id: 'dn-p7-2',
          cameraAngle: 'closeup',
          skyTop: '#163D6E',
          skyBottom: '#93D6FF',
          accent: '#009CE6',
          fx: 'beta_flash',
          sceneElements: [],
          characters: [
            { characterId: 'doraemon', x: 500, y: 940, scale: 1.0, facing: 'right', pose: 'closeup_face', expression: 'determined' },
          ],
          dialogues: [
            { id: 'd7-1', speakerName: 'Doraemon', text: 'Full power! Protect everyone!', style: 'shout', x: 500, y: 185, tailX: 500, tailY: 465 },
          ],
        },
        {
          id: 'dn-p7-3',
          cameraAngle: 'medium',
          skyTop: '#243C5E',
          skyBottom: '#E07A5F',
          accent: '#FFD93D',
          fx: 'embers',
          sceneElements: [],
          characters: [
            { characterId: 'nobita', x: 500, y: 910, scale: 1.05, facing: 'right', pose: 'standing', expression: 'determined' },
          ],
          dialogues: [
            { id: 'd7-2', speakerName: 'Nobita', text: 'You got this, Doraemon!', style: 'shout', x: 500, y: 210, tailX: 500, tailY: 575 },
          ],
        },
      ],
    },

    // === PAGE 8 — EPIC CLASH SPLASH ===
    {
      id: 'dn-p8',
      pageNumber: 8,
      title: 'Air Cannon vs. Rasengan!',
      layout: 'splash',
      createdAt: 8,
      panels: [
        {
          id: 'dn-p8-1',
          cameraAngle: 'wide',
          skyTop: '#0E1F3B',
          skyMid: '#2466A3',
          skyBottom: '#F59F4E',
          accent: '#FFF4A3',
          lighting: 'backlit',
          fx: 'lightning_arcs',
          sceneElements: [
            { type: 'cracked_ground', y: 745 },
            { type: 'energy_clash', x: 500, y: 515 },
          ],
          characters: [
            { characterId: 'doraemon', x: 185, y: 880, scale: 1.15, facing: 'right', pose: 'standing', expression: 'determined', prop: 'air_cannon', aura: true },
            { characterId: 'naruto', x: 815, y: 875, scale: 1.18, facing: 'left', pose: 'clashing', expression: 'angry', prop: 'rasengan', aura: true },
          ],
          caption: '22ND-CENTURY SCIENCE MEETS SHINOBI SPIRIT.',
          captionPos: 'tl',
          camera: { focalX: 500, focalY: 515, zoom: 1.04 },
          extraFx: ['speed_lines', 'screen_crack'],
          symbols: [
            { type: 'anger_vein', x: 885, y: 545, scale: 0.72 },
            { type: 'spark_shock', x: 500, y: 310, scale: 1.35 },
          ],
          customLayers: [
            { id: 'p8-beam-l', layer: 'mid', primitive: 'path', d: 'M 250 530 Q 375 435 495 515 Q 375 595 250 530 Z', fill: '#5EEBFF', stroke: '#FFFFFF', strokeWidth: 4, glow: true, opacity: 0.55 },
            { id: 'p8-beam-r', layer: 'mid', primitive: 'path', d: 'M 755 530 Q 625 415 505 515 Q 625 615 755 530 Z', fill: '#FFE052', stroke: '#FFFFFF', strokeWidth: 4, glow: true, opacity: 0.45 },
          ],
          dialogues: [
            { id: 'd8-1', speakerName: 'Doraemon', text: 'AIR CANNON!!', style: 'shout', x: 225, y: 205, tailX: 185, tailY: 540 },
            { id: 'd8-2', speakerName: 'Naruto', text: 'RAAASENGAN!!', style: 'shout', x: 775, y: 205, tailX: 815, tailY: 540 },
          ],
          sfx: { text: 'KABOOM!!', x: 500, y: 425, color: '#FFE052', rotation: -6, size: 2.05 },
        },
      ],
    },

    // === PAGE 9 — DORAYAKI & RAMEN TRUCE ===
    {
      id: 'dn-p9',
      pageNumber: 9,
      title: 'A Tasty Truce',
      layout: 'two_panel',
      createdAt: 9,
      panels: [
        {
          id: 'dn-p9-1',
          cameraAngle: 'wide',
          skyTop: '#4A7BA8',
          skyBottom: '#F5C48E',
          accent: '#FFFFFF',
          fx: 'none',
          sceneElements: [
            { type: 'tokyo_park', x: 520, y: 615 },
            { type: 'smoke_bank', y: 740, opacity: 0.65 },
          ],
          characters: [
            { characterId: 'gian', x: 310, y: 910, scale: 1.0, facing: 'right', pose: 'standing', expression: 'smiling' },
            { characterId: 'naruto', x: 690, y: 910, scale: 1.0, facing: 'left', pose: 'standing', expression: 'smiling' },
          ],
          caption: 'TEN SECONDS LATER…',
          captionPos: 'tl',
          dialogues: [
            { id: 'd9-1', speakerName: 'Gian', text: 'Not bad. Hungry?', style: 'speech', x: 310, y: 235, tailX: 310, tailY: 580 },
          ],
          sfx: { text: 'WHEW…', x: 500, y: 400, color: '#FFFFFF', rotation: -5, size: 1.4 },
        },
        {
          id: 'dn-p9-2',
          cameraAngle: 'medium',
          skyTop: '#E8834A',
          skyBottom: '#FFE1A3',
          accent: '#FFD93D',
          fx: 'petals',
          sceneElements: [
            { type: 'clouds_dramatic', y: 420 },
            { type: 'tokyo_park', x: 760, y: 655 },
          ],
          characters: [
            { characterId: 'doraemon', x: 340, y: 915, scale: 1.05, facing: 'right', pose: 'standing', expression: 'smiling', prop: 'dorayaki' },
            { characterId: 'naruto', x: 650, y: 915, scale: 1.05, facing: 'left', pose: 'standing', expression: 'grin', prop: 'ramen_bowl' },
          ],
          dialogues: [
            { id: 'd9-2', speakerName: 'Doraemon', text: 'Trade? Dorayaki for ramen?', style: 'speech', x: 315, y: 245, tailX: 340, tailY: 580 },
            { id: 'd9-3', speakerName: 'Naruto', text: 'Best ramen ever. Keep the fish cake!', style: 'speech', x: 690, y: 260, tailX: 650, tailY: 580 },
          ],
        },
      ],
    },

    // === PAGE 10 — SUNSET CLIFFHANGER ===
    {
      id: 'dn-p10',
      pageNumber: 10,
      title: 'The Second Portal',
      layout: 'three_panel_stack',
      createdAt: 10,
      panels: [
        {
          id: 'dn-p10-1',
          cameraAngle: 'wide',
          skyTop: '#C44B3F',
          skyMid: '#ED8952',
          skyBottom: '#FFE39C',
          accent: '#FFD93D',
          fx: 'petals',
          sceneElements: [
            { type: 'moon_sun', x: 500, y: 460, radius: 130, fill: '#FFF2B3' },
            { type: 'tokyo_park', x: 760, y: 650 },
          ],
          characters: [
            { characterId: 'nobita', x: 200, y: 915, scale: 0.9, facing: 'right', pose: 'standing', expression: 'smiling' },
            { characterId: 'shizuka', x: 365, y: 915, scale: 0.9, facing: 'right', pose: 'standing', expression: 'smiling' },
            { characterId: 'doraemon', x: 530, y: 905, scale: 0.95, facing: 'right', pose: 'standing', expression: 'grin' },
            { characterId: 'naruto', x: 700, y: 910, scale: 0.95, facing: 'left', pose: 'standing', expression: 'grin' },
          ],
          dialogues: [
            { id: 'd10-1', speakerName: 'Shizuka', text: 'What a strange day.', style: 'speech', x: 350, y: 230, tailX: 365, tailY: 600 },
          ],
        },
        {
          id: 'dn-p10-2',
          cameraAngle: 'medium',
          skyTop: '#1F1B33',
          skyBottom: '#8C3346',
          accent: '#FF5E4A',
          fx: 'embers',
          sceneElements: [
            { type: 'portal', x: 500, y: 500, radius: 220, fill: '#E84A42' },
          ],
          characters: [
            { characterId: 'suneo', x: 215, y: 915, scale: 0.95, facing: 'right', pose: 'panicking', expression: 'shocked' },
          ],
          dialogues: [
            { id: 'd10-2', speakerName: 'Suneo', text: "Uh, guys? What's that?!", style: 'shout', x: 265, y: 220, tailX: 215, tailY: 590 },
          ],
          sfx: { text: 'WHIRRR!', x: 740, y: 290, color: '#FF7B5E', rotation: -10, size: 1.7 },
        },
        {
          id: 'dn-p10-3',
          cameraAngle: 'low_angle',
          skyTop: '#0F0D18',
          skyBottom: '#591F2B',
          accent: '#FF4444',
          fx: 'lightning_arcs',
          sceneElements: [{ type: 'portal', x: 500, y: 510, radius: 240, fill: '#B83344' }],
          characters: [
            { characterId: 'shadow', x: 500, y: 895, scale: 1.25, facing: 'left', pose: 'standing', expression: 'intense', aura: true },
          ],
          caption: 'TO BE CONTINUED IN ISSUE #2…',
          captionPos: 'br',
          dialogues: [
            { id: 'd10-3', speakerName: 'Naruto', text: 'Hey! Who goes there?!', style: 'shout', x: 260, y: 220 },
          ],
          symbols: [
            { type: 'glowing_eye_trail', x: 482, y: 580, scale: 0.9, color: '#FF4444' },
          ],
          sfx: { text: 'DOOOM!', x: 760, y: 240, color: '#FF5E4A', rotation: -8, size: 1.9 },
        },
      ],
    },
  ];

  const comic: ComicBook = {
    id: SHOWCASE_COMIC_ID,
    title: 'Doraemon and his friends, Fight Naruto!',
    premise:
      'A glitching Anywhere Door drops Doraemon, Nobita, Shizuka, Gian, and Suneo straight into the Leaf Village forest — sparking an all-out Air Cannon vs. Rasengan clash.',
    artStyle: 'colorful_anime',
    targetInitialPages: 10,
    issueBible: {
      genre: 'Shonen Crossover Action-Comedy',
      tone: 'Kinetic, bright, high-stakes banter',
      visualInfluences: 'Fujiko F. Fujio round silhouettes meet Masashi Kishimoto ninja speed and Yusuke Murata impact frames',
      colorScript: 'Sunny Tokyo blue -> twilight forest ambush -> cyan-amber energy clash -> crimson portal dusk',
      inkStyle: 'gpen_crisp',
      readingDirection: 'ltr',
      theme: 'Two worlds colliding over mischief, pride, and shared snacks',
    },
    characters,
    pages,
    memory: {
      summary:
        'After the Anywhere Door glitched into Konoha forest, Doraemon’s gadgets clashed with Naruto’s Shadow Clones and Rasengan — ending in a Dorayaki and ramen truce right before a crimson portal opened with a mysterious shadow figure.',
      arcStage: 'Issue #1 · Complete',
      cliffhanger: 'A red-eyed shadow stepped out of a second portal at sunset.',
      nextSuggestions: [
        'Sasuke challenges Doraemon and Naruto',
        'Naruto tries out the Time Machine',
        'Gian challenges Naruto to a singing contest',
      ],
      updatedAt: Date.now(),
    },
    stats: {
      apiCalls: 2,
      toolCalls: 18,
      pagesGenerated: 10,
      panelsDrawn: pages.reduce((sum, p) => sum + p.panels.length, 0),
    },
    isDemo: true,
    createdAt: Date.now() - 5000,
    updatedAt: Date.now(),
  };

  await saveComic(comic);
  return comic.id;
}
