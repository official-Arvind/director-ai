import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  Film,
  Layers,
  Maximize,
  Minimize,
  Network,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  PenTool,
  Play,
  RotateCcw,
  ScrollText,
  Send,
  Sparkles,
  Trash2,
  Undo2,
  Users,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import LiveCanvas from '../components/LiveCanvas';
import StoryMapCanvas from '../components/StoryMapCanvas';
import {
  getBeats,
  getCharacters,
  getProfile,
  getScenes,
  getStory,
  getToolLogs,
  saveBeat,
  saveScene,
  saveStory,
} from '../lib/db';
import { runDirectorBatch } from '../lib/directorTools';
import { exportCleanStory, exportInteractiveCanvasFilm } from '../lib/exportEngine';
import type {
  BatchMode,
  Character,
  FxClipType,
  SketchStroke,
  StageScene,
  Story,
  StoryBeat,
  ToolCallLog,
  WeatherType,
} from '../lib/types';

type StudioView = 'stage' | 'map' | 'script';
type DrawerTab = 'tools' | 'cast' | 'scene';

const WEATHER_OPTIONS: WeatherType[] = [
  'calm', 'rain', 'snow', 'embers', 'fog', 'starlight',
  'lightning', 'dust_motes', 'petals', 'aurora', 'neon_pulse', 'fireflies',
];

const FX_QUICK_TRIGGERS: { id: FxClipType; label: string }[] = [
  { id: 'lantern_rise', label: 'Lanterns' },
  { id: 'meteor_shower', label: 'Meteors' },
  { id: 'eclipse', label: 'Eclipse' },
  { id: 'shockwave', label: 'Shockwave' },
  { id: 'ripple_pond', label: 'Ripples' },
  { id: 'heartbeat_pulse', label: 'Pulse' },
  { id: 'spotlight_sweep', label: 'Spotlight' },
  { id: 'slash_arc', label: 'Slash Arc' },
  { id: 'ink_bloom', label: 'Ink Bloom' },
  { id: 'film_flash', label: 'Flash' },
];

const BRUSH_COLORS = ['#D8A96B', '#7EC4CF', '#F4EEE2', '#D97B72', '#8EB58E'];

export default function StoryFlow() {
  const { storyId } = useParams();
  const navigate = useNavigate();

  const [story, setStory] = useState<Story | null>(null);
  const [scenes, setScenes] = useState<StageScene[]>([]);
  const [beats, setBeats] = useState<StoryBeat[]>([]);
  const [logs, setLogs] = useState<ToolCallLog[]>([]);
  const [characters, setCharacters] = useState<Record<string, Character>>({});
  const [hasApiKey, setHasApiKey] = useState(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [view, setView] = useState<StudioView>('stage');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('tools');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [letterbox, setLetterbox] = useState(false);

  const [directorInput, setDirectorInput] = useState('');
  const [batchMode, setBatchMode] = useState<BatchMode>('act');
  const [replayKey, setReplayKey] = useState(0);
  const [manualFx, setManualFx] = useState<{ type: FxClipType; key: string } | null>(null);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; tone?: 'info' | 'error' } | null>(null);

  // User freehand sketch tools
  const [sketchMode, setSketchMode] = useState(false);
  const [brushColor, setBrushColor] = useState(BRUSH_COLORS[0]);
  const [brushWidth, setBrushWidth] = useState(3);
  const [brushGlow, setBrushGlow] = useState(true);

  // Export modal
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportStyle, setExportStyle] = useState('');
  const [isExportingNovel, setIsExportingNovel] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const showToast = useCallback((text: string, tone: 'info' | 'error' = 'info') => {
    setToast({ text, tone });
    setTimeout(() => {
      setToast(prev => (prev?.text === text ? null : prev));
    }, 3800);
  }, []);

  // Load story data from IndexedDB
  useEffect(() => {
    if (!storyId) return;
    let active = true;
    (async () => {
      const [s, allChars, profile, loadedScenes, loadedBeats, loadedLogs] = await Promise.all([
        getStory(storyId),
        getCharacters(),
        getProfile(),
        getScenes(storyId),
        getBeats(storyId),
        getToolLogs(storyId),
      ]);
      if (!active) return;
      if (!s) {
        navigate('/dashboard');
        return;
      }

      const map: Record<string, Character> = {};
      allChars.forEach(c => {
        map[c.id] = c;
      });
      setCharacters(map);
      setStory(s);
      setBatchMode(s.batchMode || profile?.defaultBatchMode || 'act');
      setHasApiKey(Boolean(profile?.apiKeys?.some(k => k.trim().length > 0)));
      setScenes(loadedScenes);
      setBeats(loadedBeats);
      setLogs(loadedLogs);
      setActiveIndex(0);
    })();
    return () => {
      active = false;
    };
  }, [storyId, navigate]);

  const activeBeat = beats[activeIndex] || null;
  const activeScene = useMemo(() => {
    if (activeBeat) {
      const match = scenes.find(sc => sc.id === activeBeat.sceneId);
      if (match) return match;
    }
    if (story?.activeSceneId) {
      const match = scenes.find(sc => sc.id === story.activeSceneId);
      if (match) return match;
    }
    return scenes[scenes.length - 1] || null;
  }, [activeBeat, scenes, story?.activeSceneId]);

  const activeChar = activeBeat ? characters[activeBeat.characterId] : undefined;

  // Auto-play film mode
  useEffect(() => {
    if (!isPlaying || beats.length === 0) return;
    const duration = activeBeat?.durationMs || 5200;
    const timer = setTimeout(() => {
      setActiveIndex(prev => {
        if (prev < beats.length - 1) return prev + 1;
        setIsPlaying(false);
        return prev;
      });
    }, duration);
    return () => clearTimeout(timer);
  }, [isPlaying, activeIndex, beats.length, activeBeat?.durationMs]);

  // Trigger draw replay when entering a new scene
  const prevSceneIdRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (activeScene?.id && prevSceneIdRef.current && prevSceneIdRef.current !== activeScene.id) {
      setReplayKey(k => k + 1);
    }
    prevSceneIdRef.current = activeScene?.id;
  }, [activeScene?.id]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        setIsPlaying(false);
        setActiveIndex(i => Math.min(Math.max(beats.length - 1, 0), i + 1));
      } else if (e.key === 'ArrowLeft') {
        setIsPlaying(false);
        setActiveIndex(i => Math.max(0, i - 1));
      } else if (e.key === ' ') {
        e.preventDefault();
        if (beats.length > 0) setIsPlaying(p => !p);
      } else if (e.key === 'r' || e.key === 'R') {
        setReplayKey(k => k + 1);
      } else if (e.key === 'm' || e.key === 'M') {
        setView(v => (v === 'map' ? 'stage' : 'map'));
      } else if (e.key === 'Escape') {
        setShowExportModal(false);
        setIsDrawerOpen(false);
        setSketchMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [beats.length]);

  const handleDirectBatch = async (overrideNote?: string) => {
    if (!story || isGenerating) return;
    const note = (overrideNote ?? directorInput).trim();

    if (!hasApiKey) {
      showToast('Add a Gemini API key in Profile to generate new AI scenes with tool calls.', 'error');
      return;
    }

    setIsGenerating(true);
    setIsPlaying(false);
    try {
      const res = await runDirectorBatch({
        story,
        scenes,
        beats,
        characters,
        directorNote: note || undefined,
        batchMode,
      });

      const firstNewBeatIdx = beats.length;
      setStory(res.story);
      setScenes(res.scenes);
      setBeats(res.beats);
      setLogs(prev => [...prev, ...res.logs]);
      setDirectorInput('');
      setReplayKey(k => k + 1);
      if (res.result.newBeats.length > 0) {
        setActiveIndex(firstNewBeatIdx);
      }
      setView('stage');
      showToast(
        `1 API call · ${res.result.newBeats.length} beats · ${res.result.newLogs.length} tool calls (${res.modelUsed})`
      );
    } catch (err: any) {
      console.error(err);
      showToast(err?.message || 'Generation failed. Check your Gemini API key in Profile.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleScenePatch = async (patch: Partial<StageScene>) => {
    if (!story || !activeScene) return;
    const updated: StageScene = { ...activeScene, ...patch };
    setScenes(prev => prev.map(sc => (sc.id === updated.id ? updated : sc)));
    await saveScene(story.id, updated);
  };

  const handleAddStroke = async (stroke: SketchStroke) => {
    if (!story) return;
    const updated: Story = {
      ...story,
      sketches: [...(story.sketches || []), stroke],
    };
    setStory(updated);
    await saveStory(updated);
  };

  const handleUndoStroke = async () => {
    if (!story || !story.sketches?.length || !activeScene) return;
    const idx = [...story.sketches].reverse().findIndex(s => s.sceneId === activeScene.id);
    if (idx === -1) return;
    const removeIdx = story.sketches.length - 1 - idx;
    const nextSketches = story.sketches.filter((_, i) => i !== removeIdx);
    const updated = { ...story, sketches: nextSketches };
    setStory(updated);
    await saveStory(updated);
  };

  const handleClearSceneSketches = async () => {
    if (!story || !activeScene) return;
    const nextSketches = (story.sketches || []).filter(s => s.sceneId !== activeScene.id);
    const updated = { ...story, sketches: nextSketches };
    setStory(updated);
    await saveStory(updated);
  };

  const handleMoveBeatNode = async (beatId: string, x: number, y: number) => {
    setBeats(prev => prev.map(b => (b.id === beatId ? { ...b, nodeX: x, nodeY: y } : b)));
    const target = beats.find(b => b.id === beatId);
    if (target) {
      await saveBeat({ ...target, nodeX: x, nodeY: y });
    }
  };

  const handleExportFilm = () => {
    if (!story) return;
    const blob = exportInteractiveCanvasFilm(story, scenes, beats, characters);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${story.name.replace(/\s+/g, '_')}_CanvasFilm.html`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Interactive Canvas Film exported (0 API calls)');
    setShowExportModal(false);
  };

  const handleExportNovel = async () => {
    if (!story) return;
    if (!hasApiKey) {
      showToast('Add a Gemini API key in Profile to run the AI prose rewrite.', 'error');
      return;
    }
    setIsExportingNovel(true);
    try {
      const blob = await exportCleanStory(story, beats, characters, exportStyle);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${story.name.replace(/\s+/g, '_')}_LiteraryEdition.html`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Literary Edition compiled (1 API call)');
      setShowExportModal(false);
    } catch (err: any) {
      showToast(err?.message || 'Failed to compile literary edition.', 'error');
    } finally {
      setIsExportingNovel(false);
    }
  };

  const stats = story?.stats || {
    apiCalls: 0,
    toolCalls: logs.length,
    beatsGenerated: beats.length,
    scenesCreated: scenes.length,
    elementsDrawn: scenes.reduce((acc, sc) => acc + sc.elements.length, 0),
    fxTriggered: scenes.reduce((acc, sc) => acc + sc.fxClips.length, 0),
  };

  const groupedLogs = useMemo(() => {
    const groups: Record<number, ToolCallLog[]> = {};
    for (const l of logs) {
      if (!groups[l.apiCallNumber]) groups[l.apiCallNumber] = [];
      groups[l.apiCallNumber].push(l);
    }
    return Object.entries(groups)
      .map(([callNum, items]) => ({ callNum: Number(callNum), items }))
      .sort((a, b) => b.callNum - a.callNum);
  }, [logs]);

  const castList = useMemo(
    () => (story?.characterIds || []).map(id => characters[id]).filter(Boolean),
    [story?.characterIds, characters]
  );

  const beatsPerCall =
    stats.apiCalls > 0 ? (stats.beatsGenerated / stats.apiCalls).toFixed(1) : null;

  if (!story) {
    return (
      <div className="studio-loading">
        <span className="mono-label">Opening Screening Room...</span>
      </div>
    );
  }

  return (
    <div className={`studio-shell ${isFullscreen ? 'is-fullscreen' : ''} ${isDrawerOpen ? 'is-drawer-open' : ''}`}>
      {/* Full-viewport Live Canvas Stage */}
      <div className="studio-stage-area">
        {view === 'stage' && (
          <LiveCanvas
            scene={activeScene}
            characters={characters}
            activeCharacterId={activeBeat?.characterId}
            cameraFocus={activeBeat?.cameraFocus || 'wide'}
            fxTrigger={manualFx?.type || activeBeat?.stagePatch?.fxTrigger}
            fxTriggerKey={manualFx?.key || activeBeat?.id}
            replayKey={replayKey}
            letterbox={letterbox}
            sketchMode={sketchMode}
            brushColor={brushColor}
            brushWidth={brushWidth}
            brushGlow={brushGlow}
            sketches={story.sketches || []}
            onAddStroke={handleAddStroke}
          >
            {/* Editorial Story Beat Overlay right on the Living Canvas */}
            <div className="stage-beat-layer">
              {activeBeat ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeBeat.id}
                    className="stage-beat-content"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="stage-beat-eyebrow">
                      <span
                        className="stage-pov-dot"
                        style={{
                          background:
                            activeChar?.accentColor || activeScene?.palette?.accent || '#D8A96B',
                        }}
                      />
                      <span
                        className="mono-label"
                        style={{
                          color:
                            activeChar?.accentColor || activeScene?.palette?.accent || '#D8A96B',
                        }}
                      >
                        {activeChar ? activeChar.name : 'Narrator'}
                      </span>
                      {activeBeat.beatTitle && (
                        <>
                          <span className="eyebrow-sep">·</span>
                          <span className="stage-beat-title">{activeBeat.beatTitle}</span>
                        </>
                      )}
                    </div>

                    <p className="stage-beat-prose">{activeBeat.content}</p>
                  </motion.div>
                </AnimatePresence>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="stage-empty-state"
                >
                  <span className="mono-label" style={{ color: 'var(--amber)' }}>
                    Blank Live Canvas · 1 AI For All POVs
                  </span>
                  <h2 className="font-serif stage-empty-heading">{story.name}</h2>
                  <p className="stage-empty-premise">{story.startingPoint}</p>
                  <div className="flex gap-3 justify-center flex-wrap" style={{ marginTop: '1.5rem' }}>
                    <button
                      className="btn-amber"
                      onClick={() => {
                        setBatchMode('full_story');
                        handleDirectBatch(`Begin and complete the full 3-act story from: ${story.startingPoint}`);
                      }}
                      disabled={isGenerating}
                    >
                      <Zap size={16} /> Build Whole Story in 1 Call
                    </button>
                    <button
                      className="btn-ghost"
                      onClick={() => {
                        setBatchMode('act');
                        handleDirectBatch(`Direct Act I opening scene from: ${story.startingPoint}`);
                      }}
                      disabled={isGenerating}
                    >
                      <Wand2 size={16} /> Direct Opening Act
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Subtle edge stepping arrows */}
              {beats.length > 1 && (
                <>
                  <button
                    className="stage-edge-arrow left"
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveIndex(i => Math.max(0, i - 1));
                    }}
                    disabled={activeIndex === 0}
                    aria-label="Previous beat"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    className="stage-edge-arrow right"
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveIndex(i => Math.min(beats.length - 1, i + 1));
                    }}
                    disabled={activeIndex === beats.length - 1}
                    aria-label="Next beat"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>

            {/* Active Sketch Toolbar Floating Pill */}
            {sketchMode && (
              <div className="sketch-toolbar">
                <span className="mono-label" style={{ color: 'var(--amber)' }}>Sketch</span>
                <div className="sketch-swatches">
                  {BRUSH_COLORS.map(c => (
                    <button
                      key={c}
                      className={`swatch-btn ${brushColor === c ? 'is-active' : ''}`}
                      style={{ background: c }}
                      onClick={() => setBrushColor(c)}
                      title={`Brush ${c}`}
                    />
                  ))}
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={brushWidth}
                  onChange={e => setBrushWidth(Number(e.target.value))}
                  style={{ width: 64, accentColor: '#D8A96B' }}
                />
                <button
                  className={`studio-chip ${brushGlow ? 'is-active' : ''}`}
                  onClick={() => setBrushGlow(g => !g)}
                >
                  Glow
                </button>
                <button className="studio-icon-btn" onClick={handleUndoStroke} title="Undo stroke">
                  <Undo2 size={14} />
                </button>
                <button className="studio-icon-btn" onClick={handleClearSceneSketches} title="Clear scene sketches">
                  <Trash2 size={14} />
                </button>
                <button className="studio-icon-btn" onClick={() => setSketchMode(false)} title="Done sketching">
                  <X size={14} />
                </button>
              </div>
            )}
          </LiveCanvas>
        )}

        {view === 'map' && (
          <StoryMapCanvas
            beats={beats}
            scenes={scenes}
            characters={characters}
            activeBeatIndex={activeIndex}
            onSelectBeat={idx => {
              setActiveIndex(idx);
              setView('stage');
            }}
            onMoveBeat={handleMoveBeatNode}
          />
        )}

        {view === 'script' && (
          <div className="script-canvas-view">
            <div className="script-manuscript">
              <div className="script-cover">
                <span className="mono-label" style={{ color: 'var(--amber)' }}>
                  Living Manuscript · {scenes.length} Scenes · {beats.length} Beats
                </span>
                <h1 className="font-serif script-title">{story.name}</h1>
                <p className="script-premise">{story.startingPoint}</p>
                <div className="script-cast-row">
                  {castList.map(c => (
                    <span key={c.id} className="script-cast-pill" style={{ borderColor: `${c.accentColor || '#D8A96B'}55` }}>
                      <span className="stage-pov-dot" style={{ background: c.accentColor || '#D8A96B' }} />
                      {c.name}
                    </span>
                  ))}
                </div>
              </div>

              {beats.length === 0 ? (
                <p className="text-center" style={{ color: 'var(--muted)' }}>
                  No story beats written yet. Return to Stage to direct your opening sequence.
                </p>
              ) : (
                beats.map((b, idx) => {
                  const prev = beats[idx - 1];
                  const isNewScene = !prev || prev.sceneId !== b.sceneId;
                  const sc = scenes.find(s => s.id === b.sceneId);
                  const ch = characters[b.characterId];
                  const accent = ch?.accentColor || sc?.palette?.accent || '#D8A96B';
                  return (
                    <div key={b.id}>
                      {isNewScene && sc && (
                        <div className="script-scene-header">
                          <span className="mono-label" style={{ color: sc.palette.accent }}>
                            ACT {sc.actNumber} · {sc.title}
                          </span>
                          <span className="script-scene-meta">
                            {sc.weather} · {sc.lighting} · {sc.elements.length} drawn layers
                          </span>
                        </div>
                      )}
                      <button
                        className={`script-beat-row ${idx === activeIndex ? 'is-active' : ''}`}
                        onClick={() => {
                          setActiveIndex(idx);
                          setView('stage');
                        }}
                      >
                        <div className="script-beat-head">
                          <span className="mono-label" style={{ color: accent }}>
                            {ch ? ch.name : 'Narrator'}
                          </span>
                          {b.beatTitle && <span className="script-beat-title">{b.beatTitle}</span>}
                          <span className="script-jump-hint">View on Stage</span>
                        </div>
                        <p className="script-beat-text">{b.content}</p>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Floating Top Slate Bar */}
      <header className="studio-topbar">
        <div className="studio-topbar-left">
          <button className="studio-icon-btn" onClick={() => navigate('/dashboard')} title="Back to Studio Library">
            <ArrowLeft size={16} />
          </button>
          <div className="studio-title-block">
            <div className="studio-title-line">
              <span className="studio-story-title font-serif">{story.name}</span>
              {activeScene && (
                <span className="studio-act-pill">
                  ACT {activeScene.actNumber} · {activeScene.title}
                </span>
              )}
            </div>
            <div className="studio-efficiency-row">
              <span className="mono-tiny">
                {story.isDemo && stats.apiCalls === 0 ? 'SHOWCASE · 0 API CALLS' : `${stats.apiCalls} API CALL${stats.apiCalls === 1 ? '' : 'S'}`}
              </span>
              <span className="sep">·</span>
              <span className="mono-tiny">{stats.beatsGenerated} BEATS</span>
              <span className="sep">·</span>
              <span className="mono-tiny" style={{ color: 'var(--amber)' }}>
                {stats.toolCalls} TOOLS
              </span>
              {beatsPerCall && (
                <>
                  <span className="sep">·</span>
                  <span className="mono-tiny" style={{ color: 'var(--sage)' }}>
                    {beatsPerCall} BEATS/CALL
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Center View Switcher */}
        <div className="studio-view-switcher">
          <button className={view === 'stage' ? 'is-active' : ''} onClick={() => setView('stage')}>
            <Film size={13} /> Stage
          </button>
          <button className={view === 'map' ? 'is-active' : ''} onClick={() => setView('map')}>
            <Network size={13} /> Map
          </button>
          <button className={view === 'script' ? 'is-active' : ''} onClick={() => setView('script')}>
            <ScrollText size={13} /> Script
          </button>
        </div>

        {/* Right Controls */}
        <div className="studio-topbar-right">
          {view === 'stage' && (
            <>
              <button
                className={`studio-icon-btn ${sketchMode ? 'is-active' : ''}`}
                onClick={() => setSketchMode(s => !s)}
                title="Sketch on Canvas"
              >
                <PenTool size={15} />
              </button>
              <button
                className={`studio-icon-btn ${letterbox ? 'is-active' : ''}`}
                onClick={() => setLetterbox(l => !l)}
                title="Toggle Cinema Letterbox"
              >
                <Layers size={15} />
              </button>
              <button
                className="studio-icon-btn"
                onClick={() => setReplayKey(k => k + 1)}
                title="Replay Draw Animations (R)"
              >
                <RotateCcw size={15} />
              </button>
            </>
          )}
          <button
            className="studio-icon-btn"
            onClick={() => setShowExportModal(true)}
            title="Export Interactive Canvas Film"
          >
            <Download size={15} />
          </button>
          <button
            className="studio-icon-btn"
            onClick={() => setIsFullscreen(f => !f)}
            title="Toggle Immersion Mode"
          >
            {isFullscreen ? <Minimize size={15} /> : <Maximize size={15} />}
          </button>
          <button
            className={`studio-icon-btn ${isDrawerOpen ? 'is-active' : ''}`}
            onClick={() => setIsDrawerOpen(o => !o)}
            title="Toggle Tool & Scene Inspector"
          >
            {isDrawerOpen ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}
          </button>
        </div>
      </header>

      {/* Collapsible Right Inspector Drawer (Tools / Cast / Scene) */}
      <AnimatePresence>
        {isDrawerOpen && (
          <motion.aside
            className="studio-drawer"
            initial={{ x: 340, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 340, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="drawer-tabs">
              <button className={drawerTab === 'tools' ? 'is-active' : ''} onClick={() => setDrawerTab('tools')}>
                <Zap size={13} /> Tools ({logs.length})
              </button>
              <button className={drawerTab === 'cast' ? 'is-active' : ''} onClick={() => setDrawerTab('cast')}>
                <Users size={13} /> Cast
              </button>
              <button className={drawerTab === 'scene' ? 'is-active' : ''} onClick={() => setDrawerTab('scene')}>
                <Sparkles size={13} /> Scene
              </button>
            </div>

            <div className="drawer-scroll">
              {drawerTab === 'tools' && (
                <div className="flex-col gap-3">
                  <div className="drawer-summary-note">
                    Single unified AI executes all POVs, canvas drawing, character blocking, and FX inside batched tool calls.
                  </div>
                  {groupedLogs.length === 0 ? (
                    <p className="muted-sm">No tool calls recorded yet.</p>
                  ) : (
                    groupedLogs.map(group => (
                      <div key={group.callNum} className="tool-group">
                        <div className="tool-group-header">
                          <span className="mono-tiny" style={{ color: 'var(--amber)' }}>
                            {story.isDemo && stats.apiCalls === 0 ? 'DEMO BATCH' : `API CALL #${group.callNum}`}
                          </span>
                          <span className="mono-tiny">{group.items.length} calls</span>
                        </div>
                        {group.items.map(item => (
                          <div key={item.id} className="tool-log-item">
                            <button
                              className="tool-log-btn"
                              onClick={() => setExpandedLogId(expandedLogId === item.id ? null : item.id)}
                            >
                              <span className="tool-name-badge">{item.name}</span>
                              <span className="tool-summary-text">{item.summary}</span>
                            </button>
                            {expandedLogId === item.id && (
                              <pre className="tool-json-preview">
                                {JSON.stringify(item.args, null, 2)}
                              </pre>
                            )}
                          </div>
                        ))}
                      </div>
                    ))
                  )}
                </div>
              )}

              {drawerTab === 'cast' && (
                <div className="flex-col gap-4">
                  <div className="drawer-section-label">Active Cast ({castList.length})</div>
                  {castList.map(c => {
                    const placed = activeScene?.characters.find(p => p.characterId === c.id);
                    return (
                      <div key={c.id} className="drawer-cast-card">
                        <div className="flex items-center gap-3">
                          <div
                            className="cast-avatar-ring"
                            style={{ borderColor: c.accentColor || '#D8A96B' }}
                          >
                            {c.imageUrl ? (
                              <img src={c.imageUrl} alt={c.name} />
                            ) : (
                              <span>{c.name.slice(0, 1)}</span>
                            )}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{c.name}</div>
                            <div className="mono-tiny" style={{ color: c.accentColor || 'var(--amber)' }}>
                              {placed ? `${placed.pose || 'standing'} · ${placed.emotion || 'calm'}` : 'offstage'}
                            </div>
                          </div>
                        </div>
                        <p className="muted-sm" style={{ marginTop: 8 }}>{c.description}</p>
                        <button
                          className="studio-chip"
                          style={{ marginTop: 8 }}
                          onClick={() => {
                            setDirectorInput(`Focus on ${c.name}'s POV next — `);
                            inputRef.current?.focus();
                          }}
                        >
                          Cue {c.name.split(' ')[0]} POV
                        </button>
                      </div>
                    );
                  })}

                  {story.memory && (
                    <div className="drawer-memory-box">
                      <div className="drawer-section-label">Compressed Story Memory</div>
                      <div className="mono-tiny" style={{ color: 'var(--teal)', marginBottom: 6 }}>
                        {story.memory.arcStage}
                      </div>
                      <p className="muted-sm">{story.memory.summary}</p>
                      {story.memory.unresolvedThreads.length > 0 && (
                        <ul className="memory-threads">
                          {story.memory.unresolvedThreads.map((t, i) => (
                            <li key={i}>{t}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              )}

              {drawerTab === 'scene' && activeScene && (
                <div className="flex-col gap-4">
                  <div>
                    <div className="drawer-section-label">Weather & Atmosphere</div>
                    <div className="chip-grid">
                      {WEATHER_OPTIONS.map(w => (
                        <button
                          key={w}
                          className={`studio-chip ${activeScene.weather === w ? 'is-active' : ''}`}
                          onClick={() => handleScenePatch({ weather: w })}
                        >
                          {w.replace(/_/g, ' ')}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="drawer-section-label">Trigger Live FX Clip</div>
                    <div className="chip-grid">
                      {FX_QUICK_TRIGGERS.map(fx => (
                        <button
                          key={fx.id}
                          className="studio-chip"
                          onClick={() => setManualFx({ type: fx.id, key: `${fx.id}-${Date.now()}` })}
                        >
                          <Sparkles size={10} /> {fx.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="drawer-section-label">Drawn Layers ({activeScene.elements.length})</div>
                    <div className="flex-col gap-1">
                      {activeScene.elements.map(el => (
                        <div key={el.id} className="layer-row">
                          <span className="mono-tiny" style={{ color: 'var(--amber)' }}>{el.layer}</span>
                          <span className="layer-label">{el.label || el.type}</span>
                          <span className="mono-tiny">{el.animation || 'static'}</span>
                        </div>
                      ))}
                    </div>
                    <button className="btn-ghost w-full" style={{ marginTop: 10 }} onClick={() => setReplayKey(k => k + 1)}>
                      <RotateCcw size={14} /> Replay Drawing Animation
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Generating / Live Choreography Indicator */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div
            className="studio-live-banner"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <span className="pulse-amber-dot" />
            <span className="mono-label">
              Single AI Orchestrating {batchMode === 'full_story' ? 'Full 3-Act Story' : batchMode === 'act' ? 'Act Sequence' : 'Beat'} via Tool Calls...
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notifications */}
      <AnimatePresence>
        {toast && (
          <motion.div
            className={`studio-toast ${toast.tone === 'error' ? 'is-error' : ''}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Floating Director & Playback Bar */}
      <footer className="studio-bottom-bar">
        {/* Twist suggestions from the AI */}
        {story.memory?.twistSuggestions && story.memory.twistSuggestions.length > 0 && !isGenerating && (
          <div className="twist-strip">
            {story.memory.twistSuggestions.slice(0, 3).map((twist, i) => (
              <button
                key={i}
                className="twist-chip"
                onClick={() => handleDirectBatch(twist)}
                disabled={isGenerating}
                title="Run this twist in 1 API call"
              >
                <Sparkles size={11} /> {twist}
              </button>
            ))}
          </div>
        )}

        <div className="director-dock">
          {/* Playback controls */}
          <div className="playback-cluster">
            <button
              className="studio-icon-btn"
              onClick={() => {
                setIsPlaying(false);
                setActiveIndex(i => Math.max(0, i - 1));
              }}
              disabled={beats.length === 0 || activeIndex === 0}
              title="Previous Beat"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              className={`studio-play-btn ${isPlaying ? 'is-playing' : ''}`}
              onClick={() => setIsPlaying(p => !p)}
              disabled={beats.length === 0}
              title="Play / Pause Living Canvas (Space)"
            >
              {isPlaying ? <Pause size={15} /> : <Play size={15} />}
            </button>
            <button
              className="studio-icon-btn"
              onClick={() => {
                setIsPlaying(false);
                setActiveIndex(i => Math.min(Math.max(beats.length - 1, 0), i + 1));
              }}
              disabled={beats.length === 0 || activeIndex >= beats.length - 1}
              title="Next Beat"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Interactive Story Timeline Scrubber */}
          {beats.length > 0 && (
            <div className="timeline-scrubber">
              <div className="timeline-dots">
                {beats.map((b, i) => {
                  const ch = characters[b.characterId];
                  const isAct = i === activeIndex;
                  return (
                    <button
                      key={b.id}
                      className={`timeline-dot ${isAct ? 'is-active' : i < activeIndex ? 'is-past' : ''}`}
                      style={{ ['--dot-color' as string]: ch?.accentColor || '#D8A96B' }}
                      onClick={() => {
                        setIsPlaying(false);
                        setActiveIndex(i);
                      }}
                      title={`${i + 1}. ${ch?.name || 'Narrator'}${b.beatTitle ? ` — ${b.beatTitle}` : ''}`}
                    />
                  );
                })}
              </div>
              <span className="mono-tiny">
                {String(activeIndex + 1).padStart(2, '0')}/{String(beats.length).padStart(2, '0')}
              </span>
            </div>
          )}

          {/* Unified Single-AI Director Prompt */}
          <div className="director-prompt-wrap">
            <select
              className="batch-select"
              value={batchMode}
              onChange={e => setBatchMode(e.target.value as BatchMode)}
              aria-label="Batch size per single API call"
            >
              <option value="beat">1 Call → Beat</option>
              <option value="act">1 Call → Act (5–6)</option>
              <option value="full_story">1 Call → Full Story</option>
            </select>
            <input
              ref={inputRef}
              className="director-input"
              placeholder={
                hasApiKey
                  ? 'Direct the next sequence (all POVs + live drawing in 1 call)...'
                  : 'Add Gemini key in Profile to direct new scenes — or play the Showcase!'
              }
              value={directorInput}
              onChange={e => setDirectorInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleDirectBatch()}
            />
            <button
              className="btn-amber director-send-btn"
              onClick={() => handleDirectBatch()}
              disabled={isGenerating}
            >
              <Send size={14} /> Direct
            </button>
          </div>
        </div>
      </footer>

      {/* Export Modal */}
      <AnimatePresence>
        {showExportModal && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowExportModal(false)}
          >
            <motion.div
              className="modal-card"
              initial={{ scale: 0.95, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center" style={{ marginBottom: '1rem' }}>
                <h2 className="font-serif" style={{ margin: 0, fontSize: '2rem', fontWeight: 400 }}>
                  Export Screening
                </h2>
                <button className="studio-icon-btn" onClick={() => setShowExportModal(false)}>
                  <X size={16} />
                </button>
              </div>

              <div className="export-option">
                <div>
                  <div style={{ fontWeight: 600 }}>Interactive Canvas Film (.html)</div>
                  <p className="muted-sm">
                    Exports the full animated canvas, SVG draw layers, weather, silhouettes, and beat playback. Runs offline.
                  </p>
                </div>
                <button className="btn-amber" onClick={handleExportFilm}>
                  <Download size={14} /> Export · 0 Calls
                </button>
              </div>

              <div className="export-divider" />

              <div>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>Literary Novel Edition (.html)</div>
                <p className="muted-sm" style={{ marginBottom: 10 }}>
                  Optional: uses 1 single Gemini API call to weave all POV beats into continuous novel prose.
                </p>
                <textarea
                  className="field-input"
                  placeholder="Optional prose style, e.g. Sparse literary noir, tactile details, poetic quiet."
                  value={exportStyle}
                  onChange={e => setExportStyle(e.target.value)}
                  style={{ minHeight: 80, resize: 'vertical' }}
                />
                <button
                  className="btn-ghost w-full"
                  style={{ marginTop: 12 }}
                  onClick={handleExportNovel}
                  disabled={isExportingNovel || beats.length === 0}
                >
                  <Wand2 size={14} /> {isExportingNovel ? 'Compiling Literary Edition...' : 'Compile Novel · 1 API Call'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
