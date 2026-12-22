import { saveComic } from './db';
import { generateWithTools, type GeminiFunctionDeclaration } from './gemini';
import {
  getComicStyleMeta,
  type ComicAccessory,
  type ComicBook,
  type ComicCameraAngle,
  type ComicCharacterRig,
  type ComicDialogue,
  type ComicExpression,
  type ComicHairStyle,
  type ComicMemory,
  type ComicPage,
  type ComicPanel,
  type ComicPanelCharacter,
  type ComicPanelFx,
  type ComicPanelLayout,
  type ComicSceneElement,
  type ComicScenePrimitiveType,
  type ComicSpeechStyle,
} from './comicTypes';

const COMIC_TOOL_DECLARATIONS: GeminiFunctionDeclaration[] = [
  {
    name: 'define_comic_character',
    description:
      'Define a reusable parametric comic character rig in code so they look visually consistent across all pages.',
    parameters: {
      type: 'OBJECT',
      properties: {
        id: { type: 'STRING', description: 'Short slug ID, e.g. "ren", "hina".' },
        name: { type: 'STRING' },
        role: { type: 'STRING' },
        accentColor: { type: 'STRING', description: 'Hex signature color.' },
        skinTone: { type: 'STRING', description: 'Hex skin tone.' },
        hairColor: { type: 'STRING', description: 'Hex hair color.' },
        outfitColor: { type: 'STRING', description: 'Hex outfit color.' },
        hairStyle: {
          type: 'STRING',
          enum: ['spiky', 'bob', 'long_flowing', 'ponytail', 'sleek', 'hooded', 'short_messy'],
        },
        accessory: {
          type: 'STRING',
          enum: ['none', 'glasses', 'scarf', 'cape', 'katana', 'hat', 'visor', 'coat_collar'],
        },
        description: { type: 'STRING' },
      },
      required: ['id', 'name', 'accentColor', 'hairColor', 'outfitColor', 'hairStyle'],
    },
  },
  {
    name: 'draw_comic_page',
    description:
      'Draw one complete professional comic book page with 1–5 code-rendered panels, scene primitives, character poses/expressions, narrator captions, speech bubbles, and SFX.',
    parameters: {
      type: 'OBJECT',
      properties: {
        pageNumber: { type: 'INTEGER' },
        title: { type: 'STRING', description: 'Short dramatic page header.' },
        layout: {
          type: 'STRING',
          enum: ['splash', 'two_panel', 'three_panel_stack', 'three_panel_hero', 'four_grid', 'manga_dynamic', 'diagonal_split'],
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
              skyTop: { type: 'STRING', description: 'Hex sky top color.' },
              skyBottom: { type: 'STRING', description: 'Hex horizon color.' },
              accent: { type: 'STRING', description: 'Hex accent color.' },
              lighting: {
                type: 'STRING',
                enum: ['dramatic', 'backlit', 'sunset', 'moonlit', 'flash', 'studio_3d', 'soft'],
              },
              fx: {
                type: 'STRING',
                enum: ['none', 'speed_lines', 'impact_burst', 'rain', 'petals', 'sparkles', 'embers', 'halftone_heavy', 'energy_aura', 'snow', 'lens_flare'],
              },
              sceneElements: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    type: {
                      type: 'STRING',
                      enum: ['path', 'rect', 'circle', 'ellipse', 'polygon', 'line', 'city', 'mountains', 'bridge', 'forest', 'interior_window', 'rooftop', 'moon_sun', 'portal', 'train', 'streetlamp'],
                    },
                    x: { type: 'NUMBER' },
                    y: { type: 'NUMBER' },
                    width: { type: 'NUMBER' },
                    height: { type: 'NUMBER' },
                    radius: { type: 'NUMBER' },
                    d: { type: 'STRING', description: 'SVG path string in 0..1000 space.' },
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
                    x: { type: 'NUMBER', description: '0..1000 panel X.' },
                    y: { type: 'NUMBER', description: '0..1000 ground anchor (~820-920, or 720 for closeup).' },
                    scale: { type: 'NUMBER', description: '0.7..1.4' },
                    facing: { type: 'STRING', enum: ['left', 'right'] },
                    pose: {
                      type: 'STRING',
                      enum: ['standing', 'running', 'action_leap', 'pointing', 'clashing', 'looking_back', 'kneeling', 'closeup_face'],
                    },
                    expression: {
                      type: 'STRING',
                      enum: ['neutral', 'determined', 'shocked', 'angry', 'smiling', 'sad', 'smirk', 'scared', 'intense'],
                    },
                    aura: { type: 'BOOLEAN' },
                  },
                  required: ['characterId', 'x', 'y', 'pose', 'expression'],
                },
              },
              caption: { type: 'STRING', description: 'Short comic narration box text.' },
              dialogues: {
                type: 'ARRAY',
                items: {
                  type: 'OBJECT',
                  properties: {
                    speakerName: { type: 'STRING' },
                    text: { type: 'STRING' },
                    style: { type: 'STRING', enum: ['speech', 'thought', 'shout', 'whisper'] },
                    x: { type: 'NUMBER', description: '0..1000 bubble center X.' },
                    y: { type: 'NUMBER', description: '0..1000 bubble center Y (keep 180..360 so it clears faces!).' },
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
    name: 'update_comic_memory',
    description: 'Compress plot continuity, cliffhanger state, and propose 3 continuation prompt ideas.',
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
]);

const VALID_ACC = new Set<ComicAccessory>([
  'none', 'glasses', 'scarf', 'cape', 'katana', 'hat', 'visor', 'coat_collar',
]);

const VALID_SCENES = new Set<ComicScenePrimitiveType>([
  'path', 'rect', 'circle', 'ellipse', 'polygon', 'line', 'city', 'mountains', 'bridge', 'forest', 'interior_window', 'rooftop', 'moon_sun', 'portal', 'train', 'streetlamp',
]);

const VALID_FX = new Set<ComicPanelFx>([
  'none', 'speed_lines', 'impact_burst', 'rain', 'petals', 'sparkles', 'embers', 'halftone_heavy', 'energy_aura', 'snow', 'lens_flare',
]);

const clamp = (n: unknown, min: number, max: number, fb: number) => {
  const v = Number(n);
  return Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fb;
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
  const key = trimmed.replace(/[\s-]+/g, '_');
  if (NAMED_COLORS[key]) return NAMED_COLORS[key];
  // Partial match fallback (e.g. "warm_gold", "stormy_blue")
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

function normalizeCharacter(args: Record<string, unknown>, idx: number): ComicCharacterRig {
  const hair = String(args.hairStyle || 'short_messy') as ComicHairStyle;
  const acc = String(args.accessory || 'none') as ComicAccessory;
  return {
    id: String(args.id || `char-${idx + 1}`).toLowerCase().replace(/[^a-z0-9_-]/g, ''),
    name: String(args.name || `Hero ${idx + 1}`),
    role: typeof args.role === 'string' ? args.role : undefined,
    accentColor: safeHex(args.accentColor, idx % 2 === 0 ? '#E86A4A' : '#5FB4C7'),
    skinTone: safeHex(args.skinTone, '#F0D2BC'),
    hairColor: safeHex(args.hairColor, idx % 2 === 0 ? '#23283B' : '#4A3142'),
    outfitColor: safeHex(args.outfitColor, idx % 2 === 0 ? '#2A3F5B' : '#3C2A3E'),
    hairStyle: VALID_HAIR.has(hair) ? hair : 'short_messy',
    accessory: VALID_ACC.has(acc) ? acc : 'none',
    description: typeof args.description === 'string' ? args.description : undefined,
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
            d: typeof el.d === 'string' ? el.d.slice(0, 800) : undefined,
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
        y: clamp(c?.y, 480, 960, 860),
        scale: clamp(c?.scale, 0.6, 1.8, 1.05),
        facing: c?.facing === 'left' ? 'left' : 'right',
        pose: String(c?.pose || 'standing') as ComicPanelCharacter['pose'],
        expression: String(c?.expression || 'neutral') as ComicExpression,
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
          x: clamp(d.x, 180, 820, di % 2 === 0 ? 320 : 680),
          y: clamp(d.y, 120, 440, 220 + di * 130),
        }))
    : [];

  return {
    id: `panel-${pIdx}-${crypto.randomUUID().slice(0, 5)}`,
    cameraAngle: (String(raw?.cameraAngle || 'medium') as ComicCameraAngle),
    skyTop: safeHex(raw?.skyTop, '#1E2D45'),
    skyBottom: safeHex(raw?.skyBottom, '#E07A5F'),
    accent: safeHex(raw?.accent, fallbackAccent),
    lighting: raw?.lighting || 'dramatic',
    fx: VALID_FX.has(fx) ? fx : 'none',
    sceneElements,
    characters,
    caption: typeof raw?.caption === 'string' && raw.caption.trim() ? raw.caption.trim().slice(0, 160) : undefined,
    dialogues,
    sfx: raw?.sfx?.text
      ? {
          text: String(raw.sfx.text).slice(0, 24),
          x: clamp(raw.sfx.x, 120, 880, 740),
          y: clamp(raw.sfx.y, 120, 850, 320),
          rotation: clamp(raw.sfx.rotation, -30, 30, -10),
          size: clamp(raw.sfx.size, 1, 2.8, 1.75),
        }
      : undefined,
  };
}

function buildComicSystemInstruction(comic: ComicBook): string {
  const styleMeta = getComicStyleMeta(comic.artStyle);
  const castBlock = comic.characters.length
    ? `ESTABLISHED CODE CHARACTER RIGS (Reuse exact IDs!):\n${comic.characters
        .map(c => `- id:"${c.id}" name:"${c.name}" (${c.hairStyle}, ${c.accessory}, accent:${c.accentColor})`)
        .join('\n')}`
    : 'First call `define_comic_character` 2–4 times to design every main character in code!';

  return `You are a master comic book writer, mangaka, and visual art director building a complete professional comic book ENTIRELY via code tool calls.

BOOK TITLE: "${comic.title}"
STORY IDEA / OPENING: ${comic.premise}
ART STYLE: ${styleMeta.name} — ${styleMeta.subtitle}

${castBlock}

CRAFT RULES:
1. Build ALL scenes using \`sceneElements\` primitives (\`city\`, \`mountains\`, \`bridge\`, \`rooftop\`, \`forest\`, \`interior_window\`, \`moon_sun\`, \`portal\`, \`train\`, \`streetlamp\`, plus custom SVG \`path\`).
2. Keep color palettes richly tailored to **${styleMeta.name}**:
   - colorful_anime: luminous coral/gold/cerulean/violet-sky gradients, crisp highlights, petals, lens_flare, sparkles.
   - anime: high-contrast monochrome ink grays, speed_lines, halftone_heavy, impact_burst.
   - pencil: soft warm parchment/graphite values (#EAE2D0, #9D968B, #3C3831).
   - 3d: deep studio blues/teals/warm amber rim lights (#0E1929, #2E5268, #D8A96B).
   - noir_ink: stark blacks/charcoals (#0B0D12, #262A33) with warm amber spot accents (#D89B54).
   - watercolor: soft muted dusty pigments (#4B6A7A, #C47D64, #F2E3C9).
3. Vary \`layout\` across pages (\`splash\`, \`three_panel_hero\`, \`manga_dynamic\`, \`four_grid\`, \`two_panel\`, \`diagonal_split\`). Use \`splash\` for Page 1 & major climaxes!
4. Keep dialogue bubbles crisp (under 18 words each!) and positioned at y=160–340 so they never block characters' eyes/faces!
5. Give panels vivid \`caption\` narration boxes, expressive character \`pose\` + \`expression\`, dramatic \`fx\`, and occasional bold \`sfx\` ("SHING!", "KRAKOOM!", "WHISPER...").
6. Always end the batch with \`update_comic_memory\`.`;
}

/**
 * Generates a batch of comic pages in ONE single Gemini Tool-Calling API call!
 * Used to generate Pages 1–5, then Pages 6–10 (2 API calls for a full 10-page comic!),
 * or to continue Pages 11–15+ on demand or via custom Director prompt.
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
    : `This is the opening of Issue #1. Start strong on Page ${startPage} with a breathtaking splash or cinematic opening!`;

  const prompt = `${memoryContext}

${userDirection?.trim() ? `USER INSTRUCTION (TOP PRIORITY): "${userDirection.trim()}"\n` : ''}
Emit tool calls to create:
${comic.characters.length === 0 ? '- 2–3 `define_comic_character` calls to design the main cast in code.\n' : ''}- EXACTLY ${pageCount} \`draw_comic_page\` tool calls for Page ${startPage} through Page ${endPage} (numbering: ${Array.from({ length: pageCount }, (_, i) => startPage + i).join(', ')}).
- 1 \`update_comic_memory\` call at the end with summary, arcStage, cliffhanger, and 3 punchy next-page twist ideas.

Make every page visually thrilling, cinematically paced, and worthy of a published graphic novel!`;

  const response = await generateWithTools({
    prompt,
    systemInstruction: buildComicSystemInstruction(comic),
    tools: COMIC_TOOL_DECLARATIONS,
    maxOutputTokens: pageCount >= 4 ? 16384 : 10240,
    toolMode: 'ANY',
    temperature: 0.9,
  });

  const nextChars = [...comic.characters];
  const nextPages = [...comic.pages];
  let nextMemory: ComicMemory | undefined = comic.memory;
  let newPanelsCount = 0;
  let newPagesCount = 0;

  for (const call of response.functionCalls) {
    if (call.name === 'define_comic_character') {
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
          'Reveal an unexpected betrayal on the next page',
          'Escalate into a rooftop storm battle',
          'Shift into a quiet emotional flashback',
        ],
        updatedAt: Date.now(),
      };
    }
  }

  if (newPagesCount === 0 && nextPages.length === comic.pages.length) {
    throw new Error('The AI did not emit any draw_comic_page tool calls. Try another Gemini model in Settings (e.g. gemini-2.5-flash).');
  }

  nextPages.sort((a, b) => a.pageNumber - b.pageNumber);

  const updated: ComicBook = {
    ...comic,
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
 * calling `onProgress` immediately after Batch 1 so pages appear live page after page!
 */
export async function generateTenPageIssue(
  comic: ComicBook,
  onProgress: (updated: ComicBook, status: string) => void
): Promise<ComicBook> {
  let current = comic;
  const start = current.pages.length + 1;
  const target = Math.max(comic.targetInitialPages || 10, start + 9);

  // Chunk into 2 calls of 5 pages each (minimal API calls while staying reliably inside token limits!)
  for (let p = start; p <= target; p += 5) {
    const end = Math.min(p + 4, target);
    onProgress(current, `Drawing Pages ${p}–${end} via single-AI tool calls...`);
    current = await generateComicPagesBatch({
      comic: current,
      startPage: p,
      endPage: end,
    });
    onProgress(current, `Pages ${p}–${end} inked!`);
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
<title>${esc(comic.title)} — Director.ai Comic Edition</title>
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
