import { saveComic } from './db';
import type { ComicBook, ComicCharacterRig, ComicPage } from './comicTypes';

export const SHOWCASE_COMIC_ID = 'showcase-skyline-zero';

/**
 * Installs a complete, museum-grade 10-Page Code-Rendered Comic Book ("SKYLINE ZERO")
 * built with the EXACT same parametric character rigs, scenes, FX, captions, speech bubbles,
 * and SFX — in 0 API calls! Switch live between Pencil, 3D, Anime, Colorful Anime, Noir, and Watercolor!
 */
export async function ensureShowcaseComic(): Promise<string> {
  const characters: ComicCharacterRig[] = [
    {
      id: 'ren',
      name: 'Ren',
      role: 'Courier / Blade',
      accentColor: '#E86A4A',
      skinTone: '#F2D2BC',
      hairColor: '#1E2438',
      outfitColor: '#24344D',
      hairStyle: 'spiky',
      accessory: 'scarf',
      description: 'Impulsive rooftop runner with a crimson scarf that crackles when portals open.',
    },
    {
      id: 'hina',
      name: 'Hina',
      role: 'Star Cartographer',
      accentColor: '#56B4C6',
      skinTone: '#F6DCCB',
      hairColor: '#3A2840',
      outfitColor: '#2A3348',
      hairStyle: 'ponytail',
      accessory: 'katana',
      description: 'Sharp-eyed bladekeeper carrying the last map of the floating rail lines.',
    },
    {
      id: 'kuro',
      name: 'Kuro',
      role: 'The Signal Warden',
      accentColor: '#E8B86B',
      skinTone: '#E8C5B0',
      hairColor: '#D6D9E2',
      outfitColor: '#1B1E28',
      hairStyle: 'hooded',
      accessory: 'visor',
      description: 'Mysterious guardian who keeps the city suspended above the cloud sea.',
    },
  ];

  const pages: ComicPage[] = [
    // PAGE 1 — SPLASH COVER
    {
      id: 'sz-p1',
      pageNumber: 1,
      title: 'Chapter 1 · Above the Cloud Sea',
      layout: 'splash',
      createdAt: 1,
      panels: [
        {
          id: 'sz-p1-1',
          cameraAngle: 'low_angle',
          skyTop: '#1E3C66',
          skyBottom: '#E87F5F',
          accent: '#F2C16B',
          lighting: 'sunset',
          fx: 'lens_flare',
          sceneElements: [
            { type: 'moon_sun', x: 520, y: 310, radius: 135, fill: '#FFE29E' },
            { type: 'city', x: 500, y: 740, width: 1120, height: 320, fill: '#222F47', seed: 11 },
            { type: 'bridge', x: 500, y: 800, width: 960, height: 220, fill: '#30415C' },
          ],
          characters: [
            { characterId: 'ren', x: 350, y: 865, scale: 1.25, facing: 'right', pose: 'standing', expression: 'determined', aura: false },
            { characterId: 'hina', x: 675, y: 865, scale: 1.2, facing: 'left', pose: 'looking_back', expression: 'smirk', aura: false },
          ],
          caption: 'HIGH ABOVE THE DROWNED EARTH, ONE LAST TRAIN CONNECTS THE FLOATING DISTRICTS.',
          dialogues: [
            { id: 'd1-1', speakerName: 'Ren', text: 'If the bridge falls tonight… we jump.', style: 'speech', x: 290, y: 310 },
          ],
          sfx: { text: 'WHOOOSH!', x: 760, y: 240, rotation: -12, size: 2.2 },
        },
      ],
    },
    // PAGE 2
    {
      id: 'sz-p2',
      pageNumber: 2,
      title: 'The Midnight Departure',
      layout: 'three_panel_hero',
      createdAt: 2,
      panels: [
        {
          id: 'sz-p2-1',
          cameraAngle: 'wide',
          skyTop: '#162742',
          skyBottom: '#476A8F',
          accent: '#F0B66B',
          lighting: 'moonlit',
          fx: 'sparkles',
          sceneElements: [
            { type: 'moon_sun', x: 800, y: 220, radius: 75, fill: '#FFF0C2' },
            { type: 'city', x: 500, y: 760, width: 1080, height: 280, fill: '#1C2A40', seed: 22 },
            { type: 'train', x: 500, y: 690, width: 520, height: 180, fill: '#D96B52' },
          ],
          characters: [],
          caption: '11:58 PM. TRACK ZERO.',
          dialogues: [],
          sfx: { text: 'CHOOOM!', x: 250, y: 420, rotation: -6, size: 1.7 },
        },
        {
          id: 'sz-p2-2',
          cameraAngle: 'medium',
          skyTop: '#243857',
          skyBottom: '#D47B6A',
          accent: '#56B4C6',
          fx: 'petals',
          sceneElements: [{ type: 'rooftop', y: 720, fill: '#22283A' }],
          characters: [
            { characterId: 'hina', x: 520, y: 880, scale: 1.25, facing: 'left', pose: 'standing', expression: 'determined' },
          ],
          dialogues: [
            { id: 'd2-1', speakerName: 'Hina', text: 'The signal key is warm. Someone woke the tower.', style: 'speech', x: 480, y: 260 },
          ],
        },
        {
          id: 'sz-p2-3',
          cameraAngle: 'closeup',
          skyTop: '#1B2840',
          skyBottom: '#E86A4A',
          accent: '#E86A4A',
          fx: 'speed_lines',
          sceneElements: [],
          characters: [
            { characterId: 'ren', x: 500, y: 740, scale: 1.05, facing: 'right', pose: 'closeup_face', expression: 'shocked' },
          ],
          dialogues: [
            { id: 'd2-2', speakerName: 'Ren', text: 'Not someone… HIM.', style: 'shout', x: 500, y: 140 },
          ],
        },
      ],
    },
    // PAGE 3
    {
      id: 'sz-p3',
      pageNumber: 3,
      title: 'The Warden Appears',
      layout: 'manga_dynamic',
      createdAt: 3,
      panels: [
        {
          id: 'sz-p3-1',
          cameraAngle: 'low_angle',
          skyTop: '#121829',
          skyBottom: '#593A4D',
          accent: '#E8B86B',
          lighting: 'backlit',
          fx: 'embers',
          sceneElements: [
            { type: 'portal', x: 500, y: 460, radius: 220, fill: '#E8B86B' },
            { type: 'rooftop', y: 790, fill: '#1B1E2A' },
          ],
          characters: [
            { characterId: 'kuro', x: 500, y: 860, scale: 1.32, facing: 'right', pose: 'standing', expression: 'intense', aura: true },
          ],
          caption: 'A TEAR IN THE SKYLINE. SILENCE SWALLOWS THE RAIN.',
          sfx: { text: 'KRAKOOM!', x: 520, y: 205, rotation: 6, size: 1.55 },
          dialogues: [],
        },
        {
          id: 'sz-p3-2',
          cameraAngle: 'medium',
          skyTop: '#26344F',
          skyBottom: '#4E6B8A',
          accent: '#56B4C6',
          fx: 'rain',
          sceneElements: [{ type: 'streetlamp', x: 180, y: 880, height: 520 }],
          characters: [
            { characterId: 'hina', x: 580, y: 880, scale: 1.2, facing: 'left', pose: 'clashing', expression: 'angry' },
          ],
          dialogues: [
            { id: 'd3-1', speakerName: 'Hina', text: 'Stand back, Ren! That visor bends gravity!', style: 'shout', x: 500, y: 230 },
          ],
        },
        {
          id: 'sz-p3-3',
          cameraAngle: 'medium',
          skyTop: '#1B2233',
          skyBottom: '#E07A5F',
          accent: '#E86A4A',
          fx: 'speed_lines',
          sceneElements: [],
          characters: [
            { characterId: 'ren', x: 460, y: 890, scale: 1.25, facing: 'right', pose: 'running', expression: 'determined', aura: true },
          ],
          dialogues: [
            { id: 'd3-2', speakerName: 'Ren', text: 'Then I’ll just run faster!', style: 'speech', x: 540, y: 215 },
          ],
        },
      ],
    },
    // PAGE 4
    {
      id: 'sz-p4',
      pageNumber: 4,
      title: 'Steel Over Glass',
      layout: 'four_grid',
      createdAt: 4,
      panels: [
        {
          id: 'sz-p4-1',
          cameraAngle: 'wide',
          skyTop: '#192A47',
          skyBottom: '#D87C64',
          accent: '#F4C97A',
          fx: 'rain',
          sceneElements: [{ type: 'bridge', x: 500, y: 740, width: 1000, height: 220 }],
          characters: [
            { characterId: 'kuro', x: 300, y: 840, scale: 1.05, facing: 'right', pose: 'standing', expression: 'neutral' },
            { characterId: 'hina', x: 700, y: 840, scale: 1.05, facing: 'left', pose: 'action_leap', expression: 'determined' },
          ],
          dialogues: [],
          sfx: { text: 'SHING!', x: 560, y: 290, rotation: -14, size: 1.8 },
        },
        {
          id: 'sz-p4-2',
          cameraAngle: 'closeup',
          skyTop: '#1A1C28',
          skyBottom: '#3C364C',
          accent: '#E8B86B',
          fx: 'impact_burst',
          sceneElements: [],
          characters: [
            { characterId: 'kuro', x: 500, y: 740, scale: 1, facing: 'right', pose: 'closeup_face', expression: 'smirk' },
          ],
          dialogues: [
            { id: 'd4-1', speakerName: 'Kuro', text: 'Still sharp… little sister.', style: 'whisper', x: 500, y: 135 },
          ],
        },
        {
          id: 'sz-p4-3',
          cameraAngle: 'closeup',
          skyTop: '#243554',
          skyBottom: '#56B4C6',
          accent: '#56B4C6',
          fx: 'halftone_heavy',
          sceneElements: [],
          characters: [
            { characterId: 'hina', x: 500, y: 740, scale: 1, facing: 'left', pose: 'closeup_face', expression: 'shocked' },
          ],
          dialogues: [
            { id: 'd4-2', speakerName: 'Hina', text: 'Impossible… you vanished seven years ago!', style: 'thought', x: 500, y: 138 },
          ],
        },
        {
          id: 'sz-p4-4',
          cameraAngle: 'medium',
          skyTop: '#261C30',
          skyBottom: '#E86A4A',
          accent: '#FFD17A',
          fx: 'embers',
          sceneElements: [{ type: 'rooftop', y: 780 }],
          characters: [
            { characterId: 'ren', x: 500, y: 860, scale: 1.25, facing: 'right', pose: 'standing', expression: 'angry', aura: true },
          ],
          dialogues: [
            { id: 'd4-3', speakerName: 'Ren', text: 'Hey! Take it up with me instead!', style: 'shout', x: 500, y: 225 },
          ],
        },
      ],
    },
    // PAGE 5
    {
      id: 'sz-p5',
      pageNumber: 5,
      title: 'Memory of the First Sky',
      layout: 'two_panel',
      createdAt: 5,
      panels: [
        {
          id: 'sz-p5-1',
          cameraAngle: 'wide',
          skyTop: '#3C6E91',
          skyBottom: '#F2C691',
          accent: '#FFE5AD',
          lighting: 'soft',
          fx: 'petals',
          sceneElements: [
            { type: 'mountains', x: 500, y: 710, width: 1100, height: 280, fill: '#4E708A', seed: 33 },
            { type: 'forest', x: 500, y: 860, width: 1080, height: 240, fill: '#2B4C48', seed: 5 },
          ],
          characters: [
            { characterId: 'hina', x: 420, y: 870, scale: 0.95, facing: 'right', pose: 'standing', expression: 'smiling' },
            { characterId: 'kuro', x: 590, y: 870, scale: 1.0, facing: 'left', pose: 'standing', expression: 'neutral' },
          ],
          caption: 'SEVEN YEARS AGO — BEFORE THE DISTRICTS LIFTED OFF.',
          dialogues: [
            { id: 'd5-1', speakerName: 'Hina', text: 'Promise we’ll see the ocean again?', style: 'speech', x: 440, y: 255 },
          ],
        },
        {
          id: 'sz-p5-2',
          cameraAngle: 'medium',
          skyTop: '#24344D',
          skyBottom: '#8A525C',
          accent: '#E8B86B',
          fx: 'rain',
          sceneElements: [{ type: 'interior_window', x: 500, y: 420, width: 520, height: 420, fill: '#4D6A8A' }],
          characters: [
            { characterId: 'kuro', x: 500, y: 880, scale: 1.2, facing: 'right', pose: 'looking_back', expression: 'sad' },
          ],
          caption: 'PROMISES BREAK EASILY WHEN A CITY BEGS YOU TO SAVE IT.',
          dialogues: [
            { id: 'd5-2', speakerName: 'Kuro', text: 'Someone had to stay inside the anchor.', style: 'whisper', x: 500, y: 235 },
          ],
        },
      ],
    },
    // PAGE 6
    {
      id: 'sz-p6',
      pageNumber: 6,
      title: 'Gravity Shift',
      layout: 'three_panel_stack',
      createdAt: 6,
      panels: [
        {
          id: 'sz-p6-1',
          cameraAngle: 'wide',
          skyTop: '#161C30',
          skyBottom: '#D86A4A',
          accent: '#F5C470',
          fx: 'embers',
          sceneElements: [{ type: 'portal', x: 500, y: 520, radius: 210, fill: '#E86A4A' }],
          characters: [],
          caption: 'AT 12:04 AM, THE ANCHOR CORE BEGAN TO DROP.',
          sfx: { text: 'RUMBLE!', x: 320, y: 500, rotation: -6, size: 2.0 },
          dialogues: [],
        },
        {
          id: 'sz-p6-2',
          cameraAngle: 'medium',
          skyTop: '#20324E',
          skyBottom: '#56B4C6',
          accent: '#FFFFFF',
          fx: 'speed_lines',
          sceneElements: [],
          characters: [
            { characterId: 'ren', x: 360, y: 870, scale: 1.15, facing: 'right', pose: 'action_leap', expression: 'determined', aura: true },
            { characterId: 'hina', x: 640, y: 870, scale: 1.15, facing: 'right', pose: 'action_leap', expression: 'intense', aura: true },
          ],
          dialogues: [
            { id: 'd6-1', speakerName: 'Ren', text: 'Grab my hand — we ride the shockwave!', style: 'shout', x: 500, y: 225 },
          ],
        },
        {
          id: 'sz-p6-3',
          cameraAngle: 'high_angle',
          skyTop: '#142238',
          skyBottom: '#2C4968',
          accent: '#7EC4CF',
          fx: 'sparkles',
          sceneElements: [
            { type: 'city', x: 500, y: 820, width: 1120, height: 260, fill: '#152033', seed: 44 },
          ],
          characters: [],
          caption: 'TEN THOUSAND LIGHTS FLICKERED BELOW THEM LIKE FALLING STARS.',
          dialogues: [],
        },
      ],
    },
    // PAGE 7
    {
      id: 'sz-p7',
      pageNumber: 7,
      title: 'The Anchor Vault',
      layout: 'three_panel_hero',
      createdAt: 7,
      panels: [
        {
          id: 'sz-p7-1',
          cameraAngle: 'wide',
          skyTop: '#101522',
          skyBottom: '#2A435C',
          accent: '#E8B86B',
          lighting: 'studio_3d',
          fx: 'lens_flare',
          sceneElements: [
            { type: 'portal', x: 500, y: 470, radius: 240, fill: '#56B4C6' },
            { type: 'bridge', x: 500, y: 780, width: 1000, height: 140 },
          ],
          characters: [
            { characterId: 'kuro', x: 500, y: 860, scale: 1.15, facing: 'left', pose: 'standing', expression: 'neutral' },
          ],
          caption: 'HEART OF THE SKYLINE. THE CLOCKWORK CORE.',
          dialogues: [
            { id: 'd7-1', speakerName: 'Kuro', text: 'Only two hands can turn the key without shattering the sky.', style: 'speech', x: 500, y: 215 },
          ],
        },
        {
          id: 'sz-p7-2',
          cameraAngle: 'closeup',
          skyTop: '#1F3047',
          skyBottom: '#56B4C6',
          accent: '#56B4C6',
          fx: 'sparkles',
          sceneElements: [],
          characters: [
            { characterId: 'hina', x: 500, y: 740, scale: 1, facing: 'right', pose: 'closeup_face', expression: 'determined' },
          ],
          dialogues: [
            { id: 'd7-2', speakerName: 'Hina', text: 'Then you don’t have to carry it alone anymore.', style: 'speech', x: 500, y: 205 },
          ],
        },
        {
          id: 'sz-p7-3',
          cameraAngle: 'closeup',
          skyTop: '#1D2234',
          skyBottom: '#E86A4A',
          accent: '#E86A4A',
          fx: 'embers',
          sceneElements: [],
          characters: [
            { characterId: 'ren', x: 500, y: 740, scale: 1, facing: 'left', pose: 'closeup_face', expression: 'smiling' },
          ],
          dialogues: [
            { id: 'd7-3', speakerName: 'Ren', text: 'Count of three. Don’t blink.', style: 'speech', x: 500, y: 205 },
          ],
        },
      ],
    },
    // PAGE 8
    {
      id: 'sz-p8',
      pageNumber: 8,
      title: 'Resonance',
      layout: 'splash',
      createdAt: 8,
      panels: [
        {
          id: 'sz-p8-1',
          cameraAngle: 'wide',
          skyTop: '#1E355C',
          skyBottom: '#F59F76',
          accent: '#FFF0B8',
          lighting: 'backlit',
          fx: 'impact_burst',
          sceneElements: [
            { type: 'portal', x: 500, y: 420, radius: 280, fill: '#FFE29E' },
            { type: 'moon_sun', x: 500, y: 420, radius: 110, fill: '#FFFFFF' },
          ],
          characters: [
            { characterId: 'ren', x: 320, y: 860, scale: 1.25, facing: 'right', pose: 'clashing', expression: 'determined', aura: true },
            { characterId: 'hina', x: 500, y: 855, scale: 1.28, facing: 'right', pose: 'standing', expression: 'intense', aura: true },
            { characterId: 'kuro', x: 685, y: 860, scale: 1.25, facing: 'left', pose: 'clashing', expression: 'determined', aura: true },
          ],
          caption: 'THREE HEARTS. ONE FREQUENCY. A DAWN NO MACHINE COULD STOP.',
          sfx: { text: 'BAAAAAM!', x: 500, y: 200, rotation: -6, size: 2.5 },
          dialogues: [],
        },
      ],
    },
    // PAGE 9
    {
      id: 'sz-p9',
      pageNumber: 9,
      title: 'First Light',
      layout: 'two_panel',
      createdAt: 9,
      panels: [
        {
          id: 'sz-p9-1',
          cameraAngle: 'wide',
          skyTop: '#2B5B84',
          skyBottom: '#F7CE94',
          accent: '#FFEAC0',
          lighting: 'sunset',
          fx: 'petals',
          sceneElements: [
            { type: 'moon_sun', x: 500, y: 380, radius: 120, fill: '#FFF4CE' },
            { type: 'mountains', x: 500, y: 740, width: 1120, height: 280, fill: '#4A6E8C', seed: 7 },
            { type: 'city', x: 500, y: 780, width: 1080, height: 240, fill: '#2B4058', seed: 91 },
          ],
          characters: [],
          caption: 'FOR THE FIRST TIME IN A CENTURY, THE CLOUDS PARTED.',
          dialogues: [],
        },
        {
          id: 'sz-p9-2',
          cameraAngle: 'medium',
          skyTop: '#3E6E96',
          skyBottom: '#F2B880',
          accent: '#E86A4A',
          fx: 'sparkles',
          sceneElements: [{ type: 'rooftop', y: 740, fill: '#2E3A4D' }],
          characters: [
            { characterId: 'ren', x: 350, y: 865, scale: 1.15, facing: 'right', pose: 'standing', expression: 'smiling' },
            { characterId: 'hina', x: 560, y: 865, scale: 1.15, facing: 'left', pose: 'standing', expression: 'smiling' },
            { characterId: 'kuro', x: 730, y: 865, scale: 1.1, facing: 'left', pose: 'standing', expression: 'smirk' },
          ],
          dialogues: [
            { id: 'd9-1', speakerName: 'Ren', text: 'So… who buys ramen after saving the sky?', style: 'speech', x: 340, y: 270 },
            { id: 'd9-2', speakerName: 'Hina', text: 'Kuro. He owes me seven years.', style: 'speech', x: 650, y: 295 },
          ],
        },
      ],
    },
    // PAGE 10 — CLIFFHANGER
    {
      id: 'sz-p10',
      pageNumber: 10,
      title: 'End of Issue #1 · Signal Zero',
      layout: 'diagonal_split',
      createdAt: 10,
      panels: [
        {
          id: 'sz-p10-1',
          cameraAngle: 'wide',
          skyTop: '#162845',
          skyBottom: '#4E7CA3',
          accent: '#FFE5A8',
          fx: 'sparkles',
          sceneElements: [
            { type: 'train', x: 500, y: 690, width: 540, height: 180, fill: '#E86A4A' },
            { type: 'bridge', x: 500, y: 790, width: 1020, height: 180 },
          ],
          characters: [],
          caption: 'BUT FAR BEYOND THE LAST HORIZON…',
          dialogues: [],
        },
        {
          id: 'sz-p10-2',
          cameraAngle: 'wide',
          skyTop: '#0E1220',
          skyBottom: '#592B3E',
          accent: '#E86A4A',
          fx: 'embers',
          sceneElements: [
            { type: 'portal', x: 500, y: 460, radius: 190, fill: '#E86A4A' },
          ],
          characters: [],
          caption: 'A SECOND SKYLINE AWAKENED. TO BE CONTINUED…',
          sfx: { text: 'BEEP…', x: 500, y: 460, rotation: -8, size: 1.9 },
          dialogues: [],
        },
      ],
    },
  ];

  const comic: ComicBook = {
    id: SHOWCASE_COMIC_ID,
    title: 'Skyline Zero',
    premise:
      'Above a drowned cloud sea, rooftop courier Ren and bladekeeper Hina race to stop the midnight train before the Signal Warden drops the floating city.',
    artStyle: 'colorful_anime',
    targetInitialPages: 10,
    characters,
    pages,
    memory: {
      summary:
        'Ren, Hina, and Hina’s long-lost brother Kuro combined the Anchor Core keys to save the floating city and part the cloud sea — just as a second unknown skyline pulsed awake beyond the horizon.',
      arcStage: 'Issue #1 Complete · Cliffhanger',
      cliffhanger: 'A second crimson skyline portal opened beyond the horizon.',
      nextSuggestions: [
        'Board the midnight train into the mysterious Second Skyline',
        'Introduce a rival captain guarding the crimson portal',
        'Reveal why the Earth drowned a century ago',
      ],
      updatedAt: Date.now(),
    },
    stats: {
      apiCalls: 0,
      toolCalls: 14,
      pagesGenerated: 10,
      panelsDrawn: pages.reduce((sum, p) => sum + p.panels.length, 0),
    },
    isDemo: true,
    createdAt: Date.now() - 10000,
    updatedAt: Date.now(),
  };

  await saveComic(comic);
  return comic.id;
}
