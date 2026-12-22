import type { GeminiFunctionCall } from './gemini';
import {
  deleteStory,
  getStory,
  saveBeatsBatch,
  saveCharacter,
  saveScenesBatch,
  saveStory,
  saveToolLogsBatch,
} from './db';
import { executeToolCalls } from './directorTools';
import { buildOrchestratorPrompt } from './gemini';
import type { Character, Story } from './types';

export const SHOWCASE_STORY_ID = 'showcase-glass-nocturne';

/**
 * Installs a rich, museum-grade 3-Act Showcase Story powered by the EXACT same
 * Tool-Calling Canvas Engine — in 0 API calls — so users immediately witness
 * live AI canvas drawing, procedural animations, multi-POV storytelling, and
 * tool-call replay before even entering an API key.
 */
export async function ensureShowcaseStory(): Promise<string> {
  const existing = await getStory(SHOWCASE_STORY_ID);
  if (existing) {
    await deleteStory(SHOWCASE_STORY_ID);
  }
  const charA: Character = {
    id: 'showcase-kael',
    name: 'Kaelen Mercer',
    age: 31,
    accentColor: '#D8A96B',
    archetype: 'Clockmaker / Archivist',
    description:
      'Quiet, observant watchmaker who repairs memories trapped inside shattered lenses. Speaks with spare precision and hides a decade-old vow behind calm amber eyes.',
    createdAt: Date.now() - 86400000,
  };

  const charB: Character = {
    id: 'showcase-lyra',
    name: 'Lyra Voss',
    age: 28,
    accentColor: '#7EC4CF',
    archetype: 'Cartographer of Tides',
    description:
      'Fierce, poetic navigator charting submerged rail lines across drowned cities. Carries an iron lantern that glows brighter whenever someone tells a lie.',
    createdAt: Date.now() - 86300000,
  };

  const dynamics =
    'Kaelen and Lyra meet on a submerged glass viaduct at midnight after seven years apart. Each holds half of an obsidian astrolabe that can erase one shared memory — or reopen the flooded gate between their worlds.';

  const story: Story = {
    id: SHOWCASE_STORY_ID,
    name: 'Glass Nocturne',
    startingPoint:
      'Midnight rain fractures across the glass viaduct above the drowned harbour. Two lanterns answer each other through the fog.',
    characterIds: [charA.id, charB.id],
    relationshipDynamics: dynamics,
    visualStyle: 'noir_rain',
    batchMode: 'full_story',
    isDemo: true,
    createdAt: Date.now() - 60000,
    updatedAt: Date.now(),
    orchestratorPrompt: buildOrchestratorPrompt(dynamics, [charA, charB], 'Noir Rain — tungsten amber and slate teal'),
  };

  const demoToolCalls: GeminiFunctionCall[] = [
    // --- ACT I: THE GLASS VIADUCT ---
    {
      name: 'set_scene_stage',
      args: {
        title: 'The Glass Viaduct',
        actNumber: 1,
        location: 'Old Harbour Overpass',
        timeOfDay: 'midnight',
        weather: 'rain',
        weatherIntensity: 0.72,
        skyTop: '#070A11',
        skyBottom: '#16202E',
        ambient: '#243547',
        accent: '#D8A96B',
        ground: '#090C11',
        lighting: 'tungsten',
        cameraMotion: 'slow_zoom_in',
        transition: 'ink_bleed',
      },
    },
    {
      name: 'draw_canvas_layer',
      args: {
        elementId: 'act1-moon',
        type: 'sun_moon',
        label: 'Hazy amber moon',
        layer: 'bg',
        x: 780,
        y: 190,
        radius: 64,
        fill: '#F1D4A7',
        stroke: '#D8A96B',
        opacity: 0.85,
        glow: 32,
        animation: 'breathe',
        animDuration: 6,
      },
    },
    {
      name: 'draw_canvas_layer',
      args: {
        elementId: 'act1-skyline',
        type: 'silhouette_city',
        label: 'Drowned harbour skyline',
        layer: 'bg',
        x: 500,
        y: 660,
        width: 1020,
        height: 220,
        fill: '#0E141E',
        stroke: '#304358',
        strokeWidth: 1,
        opacity: 0.9,
        animation: 'fade_in',
        animDuration: 2,
      },
    },
    {
      name: 'draw_canvas_layer',
      args: {
        elementId: 'act1-arch',
        type: 'path',
        label: 'Glass viaduct arch',
        layer: 'mid',
        x: 500,
        y: 520,
        d: 'M 40 720 Q 500 330 960 720 M 140 720 Q 500 410 860 720 M 40 720 L 960 720',
        fill: 'none',
        stroke: '#D8A96B',
        strokeWidth: 2.2,
        opacity: 0.52,
        glow: 12,
        animation: 'draw_in',
        animDuration: 3.4,
      },
    },
    {
      name: 'draw_canvas_layer',
      args: {
        elementId: 'act1-lamp',
        type: 'spotlight',
        label: 'Warm viaduct streetlamp',
        layer: 'mid',
        x: 260,
        y: 260,
        width: 240,
        height: 520,
        fill: '#D8A96B',
        opacity: 0.24,
        animation: 'flicker',
        animDuration: 5,
      },
    },
    {
      name: 'draw_canvas_layer',
      args: {
        elementId: 'act1-water',
        type: 'water_reflection',
        label: 'Harbour rain reflection',
        layer: 'mid',
        x: 500,
        y: 785,
        width: 1040,
        height: 210,
        fill: '#13202E',
        stroke: '#D8A96B',
        opacity: 0.45,
        animation: 'wave',
        animDuration: 4,
      },
    },
    {
      name: 'draw_canvas_layer',
      args: {
        elementId: 'act1-motif',
        type: 'text_kinetic',
        label: 'Act I title motif',
        layer: 'bg',
        x: 500,
        y: 192,
        text: 'ACT I · THE RETURN',
        fill: '#D8A96B',
        opacity: 0.48,
        animation: 'fade_in',
        animDuration: 2.2,
      },
    },
    {
      name: 'place_character_on_stage',
      args: {
        characterId: charA.id,
        x: 295,
        y: 725,
        scale: 1.04,
        facing: 'right',
        pose: 'standing',
        emotion: 'melancholy',
        auraColor: '#D8A96B',
        speaking: false,
      },
    },
    {
      name: 'place_character_on_stage',
      args: {
        characterId: charB.id,
        x: 710,
        y: 725,
        scale: 1.02,
        facing: 'left',
        pose: 'confronting',
        emotion: 'determined',
        auraColor: '#7EC4CF',
        speaking: false,
      },
    },
    {
      name: 'add_custom_animation',
      args: {
        type: 'rain_ripples',
        label: 'Surface ripples beneath the bridge',
        color: '#9BC3D1',
        x: 500,
        y: 760,
        intensity: 1,
        durationMs: 6000,
        loop: true,
      },
    },
    {
      name: 'write_story_beat',
      args: {
        characterId: 'narrator',
        beatTitle: 'Two Lanterns in the Fog',
        content:
          'Rain stitched silver lines across the drowned harbour, turning every fractured pane of the viaduct into a mirror of the sky. At either end of the brass arch stood two silhouettes who had promised never to share the same horizon again.',
        tone: 'narration',
        cameraFocus: 'wide',
        durationMs: 5600,
      },
    },
    {
      name: 'write_story_beat',
      args: {
        characterId: charA.id,
        beatTitle: 'Seven Years of Rust',
        content:
          'I keep my palm closed around the cold half of the astrolabe, counting the pulse of rain against the glass rail. Her footsteps haven’t changed — sharp, unhurried, measuring the distance like she still expects the bridge to give way.',
        tone: 'internal',
        cameraFocus: 'left',
        durationMs: 5600,
      },
    },
    {
      name: 'write_story_beat',
      args: {
        characterId: charB.id,
        beatTitle: 'The Lantern Remembers',
        content:
          '“You’re late, Kaelen,” I say, letting my iron lantern swing once into the mist so the pale flame catches the scar along his jaw. “The tide turns in twelve minutes. Tell me you didn’t bring that key just to throw it back into the bay.”',
        tone: 'confrontation',
        cameraFocus: 'right',
        durationMs: 5600,
      },
    },

    // --- ACT II: THE ECLIPSED ASTROLABE ---
    {
      name: 'set_scene_stage',
      args: {
        title: 'The Eclipsed Astrolabe',
        actNumber: 2,
        location: 'Center Span Shrine',
        timeOfDay: 'deep_night',
        weather: 'embers',
        weatherIntensity: 0.65,
        skyTop: '#0E0A10',
        skyBottom: '#311B20',
        ambient: '#5E302C',
        accent: '#E59F67',
        ground: '#0C0809',
        lighting: 'chiaroscuro',
        cameraMotion: 'focus_pulse',
        transition: 'iris',
      },
    },
    {
      name: 'draw_canvas_layer',
      args: {
        elementId: 'act2-ring-outer',
        type: 'ring',
        label: 'Astrolabe outer brass ring',
        layer: 'bg',
        x: 500,
        y: 380,
        radius: 175,
        stroke: '#E59F67',
        strokeWidth: 2,
        opacity: 0.52,
        glow: 18,
        animation: 'spin',
        animDuration: 20,
      },
    },
    {
      name: 'draw_canvas_layer',
      args: {
        elementId: 'act2-ring-inner',
        type: 'path',
        label: 'Celestial astrolabe cross-arcs',
        layer: 'mid',
        x: 500,
        y: 380,
        d: 'M 330 380 A 170 70 0 1 0 670 380 A 170 70 0 1 0 330 380 M 500 210 L 500 550 M 360 280 L 640 480 M 640 280 L 360 480',
        fill: 'none',
        stroke: '#F2C996',
        strokeWidth: 1.5,
        opacity: 0.6,
        glow: 12,
        animation: 'draw_in',
        animDuration: 3.6,
      },
    },
    {
      name: 'draw_canvas_layer',
      args: {
        elementId: 'act2-orb',
        type: 'glow_orb',
        label: 'Awakened astrolabe core',
        layer: 'mid',
        x: 500,
        y: 380,
        radius: 42,
        fill: '#E59F67',
        opacity: 0.85,
        glow: 35,
        animation: 'pulse',
        animDuration: 3.2,
      },
    },
    {
      name: 'draw_canvas_layer',
      args: {
        elementId: 'act2-motif',
        type: 'text_kinetic',
        label: 'Act II motif',
        layer: 'bg',
        x: 500,
        y: 192,
        text: 'ACT II · RECKONING',
        fill: '#E59F67',
        opacity: 0.5,
        animation: 'fade_in',
        animDuration: 2,
      },
    },
    {
      name: 'place_character_on_stage',
      args: {
        characterId: charA.id,
        x: 410,
        y: 725,
        scale: 1.08,
        facing: 'right',
        pose: 'confronting',
        emotion: 'tense',
        auraColor: '#E59F67',
      },
    },
    {
      name: 'place_character_on_stage',
      args: {
        characterId: charB.id,
        x: 590,
        y: 725,
        scale: 1.08,
        facing: 'left',
        pose: 'leaning',
        emotion: 'afraid',
        auraColor: '#7EC4CF',
      },
    },
    {
      name: 'add_custom_animation',
      args: {
        type: 'eclipse',
        label: 'Shadow alignment',
        color: '#E59F67',
        x: 500,
        y: 380,
        intensity: 1.1,
        durationMs: 7000,
        loop: true,
      },
    },
    {
      name: 'write_story_beat',
      args: {
        characterId: charA.id,
        beatTitle: 'Halves That Refuse to Forget',
        content:
          'When our halves click together, the storm does not break — it catches fire in reverse. Warm amber rings climb into the night, and for the first time in seven winters I stop pretending I rebuilt this bridge for anyone else.',
        tone: 'revelation',
        cameraFocus: 'center',
        durationMs: 5600,
        fxTrigger: 'shockwave',
      },
    },
    {
      name: 'write_story_beat',
      args: {
        characterId: charB.id,
        beatTitle: 'The Flame Turns Silver',
        content:
          'My lantern goes blinding white — the signal it saves for truths too heavy to bury. “If we open the gate, the harbour remembers what we erased,” I whisper. “Are you sure you want to meet who I was before the flood?”',
        tone: 'whisper',
        cameraFocus: 'right',
        durationMs: 5800,
        fxTrigger: 'heartbeat_pulse',
      },
    },

    // --- ACT III: LANTERNS ABOVE THE TIDE ---
    {
      name: 'set_scene_stage',
      args: {
        title: 'Lanterns Above the Tide',
        actNumber: 3,
        location: 'Open Floodgate Horizon',
        timeOfDay: 'pre_dawn',
        weather: 'starlight',
        weatherIntensity: 0.78,
        skyTop: '#050912',
        skyBottom: '#132838',
        ambient: '#23495C',
        accent: '#7EC4CF',
        ground: '#070C14',
        lighting: 'moonlit',
        cameraMotion: 'slow_zoom_out',
        transition: 'fade',
      },
    },
    {
      name: 'draw_canvas_layer',
      args: {
        elementId: 'act3-mountains',
        type: 'silhouette_mountain',
        label: 'Distant dawn peaks',
        layer: 'bg',
        x: 500,
        y: 660,
        width: 1060,
        height: 240,
        fill: '#0A1622',
        stroke: '#7EC4CF',
        strokeWidth: 1,
        opacity: 0.85,
        animation: 'fade_in',
        animDuration: 2.5,
      },
    },
    {
      name: 'draw_canvas_layer',
      args: {
        elementId: 'act3-horizon',
        type: 'path',
        label: 'Unsealing tide wave',
        layer: 'mid',
        x: 500,
        y: 640,
        d: 'M 0 650 C 200 610 340 680 500 640 C 660 600 820 675 1000 635',
        fill: 'none',
        stroke: '#7EC4CF',
        strokeWidth: 2.5,
        opacity: 0.7,
        glow: 16,
        animation: 'draw_in',
        animDuration: 3,
      },
    },
    {
      name: 'draw_canvas_layer',
      args: {
        elementId: 'act3-tree',
        type: 'silhouette_tree',
        label: 'Lone wind-swept pine',
        layer: 'mid',
        x: 150,
        y: 720,
        width: 180,
        height: 280,
        fill: '#081018',
        stroke: '#7EC4CF',
        strokeWidth: 1,
        opacity: 0.88,
        animation: 'sway',
        animDuration: 7,
      },
    },
    {
      name: 'draw_canvas_layer',
      args: {
        elementId: 'act3-motif',
        type: 'text_kinetic',
        label: 'Act III motif',
        layer: 'bg',
        x: 500,
        y: 192,
        text: 'ACT III · DAWN UNSEALED',
        fill: '#BFE4EA',
        opacity: 0.52,
        animation: 'fade_in',
        animDuration: 2.2,
      },
    },
    {
      name: 'place_character_on_stage',
      args: {
        characterId: charA.id,
        x: 455,
        y: 725,
        scale: 1,
        facing: 'right',
        pose: 'standing',
        emotion: 'calm',
        auraColor: '#D8A96B',
      },
    },
    {
      name: 'place_character_on_stage',
      args: {
        characterId: charB.id,
        x: 545,
        y: 725,
        scale: 1,
        facing: 'left',
        pose: 'standing',
        emotion: 'joyful',
        auraColor: '#7EC4CF',
      },
    },
    {
      name: 'add_custom_animation',
      args: {
        type: 'lantern_rise',
        label: 'Memory lanterns ascending',
        color: '#E8B872',
        x: 500,
        y: 680,
        intensity: 1.25,
        durationMs: 9000,
        loop: true,
      },
    },
    {
      name: 'add_custom_animation',
      args: {
        type: 'meteor_shower',
        label: 'Silver meteors across the gate',
        color: '#C7E8ED',
        x: 500,
        y: 180,
        intensity: 0.9,
        durationMs: 8000,
        loop: true,
      },
    },
    {
      name: 'write_story_beat',
      args: {
        characterId: charA.id,
        beatTitle: 'Even the Scars Stay Lit',
        content:
          '“Then let the harbour remember,” I answer, guiding her fingers over the brass dial. “I spent seven years mending glass so it looked unbroken. I think I’d rather see the light bend through the cracks.”',
        tone: 'tender',
        cameraFocus: 'center',
        durationMs: 5600,
      },
    },
    {
      name: 'write_story_beat',
      args: {
        characterId: 'narrator',
        beatTitle: 'A Sky Without Locks',
        content:
          'The iron gate exhales beneath the water, releasing a thousand amber lanterns into a sky rinsed clean of thunder. For the first time in a decade, neither Kaelen nor Lyra guards the silence — they walk side by side into the waking dawn.',
        tone: 'narration',
        cameraFocus: 'wide',
        durationMs: 6200,
      },
    },
    {
      name: 'update_story_memory',
      args: {
        summary:
          'Kaelen and Lyra reunited on the glass viaduct, rejoined the two halves of the obsidian astrolabe, and unsealed the flooded harbour rather than erasing their shared past.',
        arcStage: 'Resolution · Open Horizon',
        unresolvedThreads: [
          'What lies beyond the newly opened harbour gate?',
          'Whose memory was the brightest lantern rising last?',
        ],
        twistSuggestions: [
          'A distant train bell echoes from beneath the calm water',
          'One last crimson lantern drifts down instead of up',
          'The astrolabe opens a door to a morning neither of them lived',
        ],
      },
    },
  ];

  const charMap: Record<string, Character> = {
    [charA.id]: charA,
    [charB.id]: charB,
  };

  const result = executeToolCalls({
    story,
    calls: demoToolCalls,
    existingScenes: [],
    existingBeats: [],
    characters: charMap,
    apiCallNumber: 1,
    isDemo: true,
  });

  const completeStory: Story = {
    ...story,
    activeSceneId: result.activeSceneId,
    memory: result.updatedMemory,
    stats: {
      apiCalls: 0, // Transparently 0 real API calls (built-in showcase script!)
      toolCalls: result.newLogs.length,
      beatsGenerated: result.newBeats.length,
      scenesCreated: result.newScenes.length,
      elementsDrawn: demoToolCalls.filter(c => c.name === 'draw_canvas_layer').length,
      fxTriggered: demoToolCalls.filter(c => c.name === 'add_custom_animation').length,
    },
  };

  await Promise.all([
    saveCharacter(charA),
    saveCharacter(charB),
    saveStory(completeStory),
    saveScenesBatch(completeStory.id, result.newScenes),
    saveBeatsBatch(result.newBeats),
    saveToolLogsBatch(result.newLogs),
  ]);

  return completeStory.id;
}
