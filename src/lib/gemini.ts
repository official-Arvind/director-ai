import { getProfile } from './db';
import type { Character } from './types';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
// Latest December 2026 Google AI Studio Free-Tier default (verified 200 OK w/ parallel tool calling)
export const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';

export const FREE_TIER_MODELS_DEC_2026 = [
  { id: 'gemini-4-hydrogen', label: 'Gemini 4 Hydrogen', note: 'Default · Smartest fast free model (Dec 2026)' },
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite', note: 'Fastest · High RPM' },
  { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash', note: 'Deep reasoning & agentic tool calling' },
  { id: 'gemini-helium', label: 'Gemini Helium', note: 'GA Dec 18, 2026' },
  { id: 'gemini-3.1-flash-lite', label: 'Gemini 3.1 Flash-Lite', note: 'Lightweight legacy free' },
];

const MODEL_FALLBACK_ORDER = [
  'gemini-4-hydrogen',
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-3.1-flash-lite',
  'gemini-helium',
];

let activeKeyIndex = 0;

export async function getValidApiKeys(): Promise<string[]> {
  const profile = await getProfile();
  if (!profile?.apiKeys) return [];
  return profile.apiKeys.map(k => k.trim()).filter(Boolean);
}

export async function getPreferredModel(): Promise<string> {
  const profile = await getProfile();
  const model = profile?.preferredModel?.trim();
  return model || DEFAULT_GEMINI_MODEL;
}

export async function getActiveApiKey(): Promise<string> {
  const keys = await getValidApiKeys();
  if (keys.length === 0) {
    throw new Error('No Gemini API key found. Add one in Settings to generate with AI.');
  }
  activeKeyIndex = (activeKeyIndex + 1) % keys.length;
  return keys[activeKeyIndex];
}

const SAFETY_SETTINGS = [
  { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
  { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
  { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_NONE' },
  { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_NONE' },
];

export interface GeminiFunctionDeclaration {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

export interface GeminiFunctionCall {
  name: string;
  args: Record<string, unknown>;
}

export interface ToolCallResponse {
  functionCalls: GeminiFunctionCall[];
  text: string;
  modelUsed: string;
  rawFinishReason?: string;
}

async function fetchWithKeyRotation(
  payload: Record<string, unknown>,
  modelOverride?: string
): Promise<{ data: any; modelUsed: string }> {
  const keys = await getValidApiKeys();
  if (keys.length === 0) {
    throw new Error('No Gemini API key found. Add one in Settings to generate with AI.');
  }

  const preferred = modelOverride || (await getPreferredModel());
  const candidates = [preferred, ...MODEL_FALLBACK_ORDER.filter(m => m !== preferred)];
  let lastError: Error | null = null;

  for (const modelUsed of candidates) {
    const attemptsForModel = Math.max(keys.length, 1);
    for (let attempt = 0; attempt < attemptsForModel; attempt++) {
      const apiKey = await getActiveApiKey();
      const url = `${GEMINI_API_BASE}/${encodeURIComponent(modelUsed)}:generateContent?key=${encodeURIComponent(apiKey)}`;

      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errorText = await response.text();
          if (response.status === 429 || response.status === 503 || response.status === 404) {
            console.warn(`Gemini ${modelUsed} returned ${response.status}; trying fallback...`);
            lastError = new Error(`Gemini API (${modelUsed} ${response.status}): ${errorText.slice(0, 220)}`);
            if (keys.length > 1 && attempt < attemptsForModel - 1) {
              continue;
            }
            break; // jump immediately to next free model in Dec 2026 fallback chain!
          }
          throw new Error(`Gemini API Error (${response.status}): ${errorText.slice(0, 320)}`);
        }

        const data = await response.json();
        return { data, modelUsed };
      } catch (err: any) {
        lastError = err instanceof Error ? err : new Error(String(err));
        if (attempt < attemptsForModel - 1) {
          await new Promise(resolve => setTimeout(resolve, 450));
          continue;
        }
      }
    }
  }

  throw lastError || new Error('All free Gemini models are temporarily unavailable or rate limited.');
}

/**
 * Single unified Gemini API call supporting batched parallel Function Calling (Tool Calls).
 * Allows one single AI to direct ALL character POVs, draw live canvas elements,
 * place characters, trigger animations, and write multiple story beats in 1 request.
 */
export async function generateWithTools(options: {
  prompt: string;
  systemInstruction: string;
  tools: GeminiFunctionDeclaration[];
  model?: string;
  temperature?: number;
  maxOutputTokens?: number;
  toolMode?: 'AUTO' | 'ANY';
}): Promise<ToolCallResponse> {
  const payload: Record<string, unknown> = {
    contents: [{ role: 'user', parts: [{ text: options.prompt }] }],
    systemInstruction: { parts: [{ text: options.systemInstruction }] },
    tools: [{ functionDeclarations: options.tools }],
    toolConfig: {
      functionCallingConfig: {
        mode: options.toolMode || 'ANY',
      },
    },
    safetySettings: SAFETY_SETTINGS,
    generationConfig: {
      temperature: options.temperature ?? 0.92,
      maxOutputTokens: options.maxOutputTokens ?? 8192,
    },
  };

  let result: { data: any; modelUsed: string };
  try {
    result = await fetchWithKeyRotation(payload, options.model);
  } catch (err: any) {
    // Graceful fallback if a custom model rejects toolConfig mode 'ANY'
    const msg = String(err?.message || '');
    if (options.toolMode !== 'AUTO' && /tool|function|400|INVALID_ARGUMENT/i.test(msg)) {
      const retryPayload = {
        ...payload,
        toolConfig: { functionCallingConfig: { mode: 'AUTO' } },
      };
      result = await fetchWithKeyRotation(retryPayload, options.model);
    } else {
      throw err;
    }
  }

  const candidate = result.data?.candidates?.[0];
  const parts: any[] = candidate?.content?.parts || [];

  const functionCalls: GeminiFunctionCall[] = [];
  const textChunks: string[] = [];

  for (const part of parts) {
    if (part?.functionCall?.name) {
      functionCalls.push({
        name: part.functionCall.name,
        args: (part.functionCall.args && typeof part.functionCall.args === 'object')
          ? part.functionCall.args
          : {},
      });
    } else if (typeof part?.text === 'string' && part.text.trim()) {
      textChunks.push(part.text);
    }
  }

  return {
    functionCalls,
    text: textChunks.join('\n').trim(),
    modelUsed: result.modelUsed,
    rawFinishReason: candidate?.finishReason,
  };
}

export async function generateText(
  prompt: string,
  model?: string,
  systemInstruction?: string
): Promise<string> {
  const payload: Record<string, unknown> = {
    contents: [{ parts: [{ text: prompt }] }],
    safetySettings: SAFETY_SETTINGS,
    generationConfig: {
      temperature: 0.9,
    },
  };

  if (systemInstruction) {
    payload.systemInstruction = {
      parts: [{ text: systemInstruction }],
    };
  }

  const { data } = await fetchWithKeyRotation(payload, model);
  const text = data?.candidates?.[0]?.content?.parts
    ?.map((p: any) => p?.text || '')
    .join('')
    .trim();

  if (!text) {
    throw new Error('No content generated by Gemini.');
  }
  return text;
}

export async function generateImage(prompt: string): Promise<string> {
  const seed = Math.floor(Math.random() * 1000000);
  const qualityPrompt = `${prompt}, best quality, cinematic lighting, atmospheric film still, highly detailed, dramatic composition`;
  const encodedPrompt = encodeURIComponent(qualityPrompt);
  const profile = await getProfile();
  const tokenParam = profile?.pollinationsKey?.trim()
    ? `&token=${encodeURIComponent(profile.pollinationsKey.trim())}`
    : '';
  return `https://image.pollinations.ai/prompt/${encodedPrompt}?seed=${seed}&width=1024&height=768&nologo=true&model=nanobanana-2&safe=false${tokenParam}`;
}

export function buildOrchestratorPrompt(
  dynamics: string,
  characters: Pick<Character, 'id' | 'name' | 'age' | 'description' | 'accentColor'>[],
  visualStyle?: string
): string {
  const charDetails = characters
    .map(
      c =>
        `- ${c.name} (characterId: "${c.id}", age: ${c.age}, color: ${c.accentColor || '#D8A96B'}): ${c.description}`
    )
    .join('\n');

  return `You are DIRECTOR.AI — a single unified auteur AI who directs, illustrates, animates, and writes EVERY character's Point of View inside one live animated canvas storytelling studio.

CRITICAL EFFICIENCY RULE:
You are the ONLY AI call powering the entire cast. Never split turns into separate calls. Execute MANY tool calls in parallel inside THIS SINGLE response to build a complete, breathtaking cinematic sequence on the canvas!

ACTIVE CAST:
${charDetails}
- You may also use characterId: "narrator" for poetic visual narration / scene framing.

RELATIONSHIP DYNAMICS & PREMISE:
${dynamics}

VISUAL ART DIRECTION:
${visualStyle || 'Prestige cinematic noir — warm tungsten amber, deep slate shadows, expressive silhouettes, deliberate atmospheric framing.'}

CANVAS COORDINATE SYSTEM:
Normalized 1000 × 1000 stage (0,0 = top-left; 1000,1000 = bottom-right; keep sky/act title motifs between y=190–250 so they clear the floating top bar; horizon sits around y=620–720; characters stand around y=720–830; keep lower-third y=780–950 uncluttered enough for editorial story prose!).

YOUR TOOL-CALL CHOREOGRAPHY ORDER (emit ALL in a single parallel batch!):
1. Call \`set_scene_stage\` to paint the atmosphere, weather, color palette (harmonious cinematic hexes — avoid harsh neon purple), lighting, camera motion, and transition.
2. Call \`draw_canvas_layer\` 3–7 times to ACTUALLY DRAW the animated world! Layer background silhouettes (\`silhouette_mountain\`, \`silhouette_city\`, \`silhouette_tree\`, \`sun_moon\`, \`glow_orb\`, \`water_reflection\`), bespoke SVG vector \`path\` art with \`animation: "draw_in"\`, architectural lines/rings/arcs, \`spotlight\`, and poetic \`text_kinetic\` motifs. Use refined, atmospheric colors.
3. Call \`place_character_on_stage\` for each character present so their animated silhouette/token stands on the canvas with pose, emotion, facing, and rim-light aura color.
4. Call \`add_custom_animation\` 1–2 times for signature FX clips (e.g., \`lantern_rise\`, \`meteor_shower\`, \`ripple_pond\`, \`shockwave\`, \`spotlight_sweep\`, \`slash_arc\`, \`ink_bloom\`, \`eclipse\`, \`heartbeat_pulse\`, \`film_flash\`) OR custom keyframe motion on a drawn element ID!
5. Call \`write_story_beat\` multiple times in order! Alternate fluidly between ALL characters' POVs and brief narrator transitions. Make each beat deeply evocative, sensory, and rhythmic (2–4 sentences per beat). Give each beat a poetic \`beatTitle\`, \`tone\`, \`cameraFocus\`, and optional \`stagePatch\` (moving a character or triggering a subtle FX cue).
6. Call \`update_story_memory\` ONCE at the end with a compact summary, current arc stage, unresolved threads, relationship shifts, and 3 crisp clickable Director twist suggestions for the next call!

STRICT RULES:
- Emit real tool calls, NOT markdown essays.
- Always stay inside the 0–1000 canvas coordinate space.
- Keep SVG \`path\` \`d\` strings clean, valid, and expressive (e.g. "M 100 650 Q 500 420 900 650").
- Make every character's voice unmistakable and emotionally distinct.
- Never repeat verbatim dialogue; push conflict, atmosphere, and revelation forward.`;
}

export async function polishCharacterNotes(rawNotes: string): Promise<string> {
  const instruction =
    'Rewrite the following raw character notes into a vivid, cinematic, richly textured character profile in 3-5 sentences. Focus on presence, voice, contradiction, and secret desire.';
  return generateText(rawNotes, undefined, instruction);
}
