import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Play, Plus, Sparkles, X, Zap } from 'lucide-react';
import { getCharacters, getProfile, saveCharacter, saveStory } from '../lib/db';
import { runDirectorBatch } from '../lib/directorTools';
import { buildOrchestratorPrompt } from '../lib/gemini';
import type { BatchMode, Character, Story } from '../lib/types';
import { CHARACTER_ACCENTS, STAGE_PRESETS } from '../lib/types';

export default function StoryConfig() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [name, setName] = useState('');
  const [startingPoint, setStartingPoint] = useState('');
  const [selectedChars, setSelectedChars] = useState<string[]>([]);
  const [dynamics, setDynamics] = useState('');
  const [visualStyle, setVisualStyle] = useState(STAGE_PRESETS[0].id);
  const [batchMode, setBatchMode] = useState<BatchMode>('act');
  const [autoGenerate, setAutoGenerate] = useState(true);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [isLaunching, setIsLaunching] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    (async () => {
      const [c, p] = await Promise.all([getCharacters(), getProfile()]);
      if (!active) return;
      setCharacters(c);
      setHasApiKey(Boolean(p?.apiKeys?.some(k => k.trim().length > 0)));
      if (p?.defaultBatchMode) setBatchMode(p.defaultBatchMode);
      if (c.length >= 2) {
        setSelectedChars(prev => (prev.length === 0 ? [c[0].id, c[1].id] : prev));
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleInstallSampleCast = async () => {
    const samples: Character[] = [
      {
        id: `char-${crypto.randomUUID().slice(0, 8)}`,
        name: 'Sora Takahashi',
        age: 27,
        accentColor: CHARACTER_ACCENTS[0],
        archetype: 'Neon Archivist',
        description:
          'Wry, restless restorer of lost magnetic tapes who remembers conversations word for word but distrusts her own motives.',
        createdAt: Date.now(),
      },
      {
        id: `char-${crypto.randomUUID().slice(0, 8)}`,
        name: 'Julian Vance',
        age: 34,
        accentColor: CHARACTER_ACCENTS[1],
        archetype: 'Night Conductor',
        description:
          'Measured, quietly devastating strategist who drives the last midnight train across border towns. Always arrives three minutes early.',
        createdAt: Date.now() + 10,
      },
    ];
    await Promise.all(samples.map(s => saveCharacter(s)));
    const updated = await getCharacters();
    setCharacters(updated);
    setSelectedChars([samples[0].id, samples[1].id]);
  };

  const toggleOrAddChar = () => {
    const unused = characters.find(c => !selectedChars.includes(c.id));
    if (unused && selectedChars.length < 6) {
      setSelectedChars(prev => [...prev, unused.id]);
    }
  };

  const handleStart = async () => {
    setError('');
    const uniqueCharIds = Array.from(new Set(selectedChars.filter(Boolean)));
    if (!name.trim() || !startingPoint.trim() || !dynamics.trim()) {
      setError('Please enter a story title, opening scene, and character dynamics.');
      return;
    }
    if (uniqueCharIds.length < 2) {
      setError('Select at least 2 distinct characters for multi-POV orchestration.');
      return;
    }

    setIsLaunching(true);
    try {
      const charMap: Record<string, Character> = {};
      characters.forEach(c => {
        charMap[c.id] = c;
      });
      const activeChars = uniqueCharIds.map(id => charMap[id]).filter(Boolean);
      const preset = STAGE_PRESETS.find(p => p.id === visualStyle) || STAGE_PRESETS[0];

      const story: Story = {
        id: crypto.randomUUID(),
        name: name.trim(),
        startingPoint: startingPoint.trim(),
        characterIds: uniqueCharIds,
        relationshipDynamics: dynamics.trim(),
        visualStyle: preset.id,
        batchMode,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        orchestratorPrompt: buildOrchestratorPrompt(
          dynamics.trim(),
          activeChars,
          `${preset.name}: ${preset.description}`
        ),
        stats: {
          apiCalls: 0,
          toolCalls: 0,
          beatsGenerated: 0,
          scenesCreated: 0,
          elementsDrawn: 0,
          fxTriggered: 0,
        },
      };

      await saveStory(story);

      // Optional: build the entire opening act or complete 3-act story right now in ONE single API call!
      if (autoGenerate && hasApiKey) {
        await runDirectorBatch({
          story,
          scenes: [],
          beats: [],
          characters: charMap,
          directorNote: `Launch the story from: ${story.startingPoint}`,
          batchMode,
        });
      }

      navigate(`/story/${story.id}`);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Failed to launch story canvas.');
      setIsLaunching(false);
    }
  };

  return (
    <motion.div
      className="page-container narrow"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <button className="btn-ghost" onClick={() => navigate('/dashboard')} style={{ marginBottom: '1.5rem' }}>
        <ArrowLeft size={14} /> Back to Library
      </button>

      <header style={{ marginBottom: '2rem' }}>
        <p className="mono-label" style={{ color: 'var(--amber)', marginBottom: 6 }}>
          New Live Story Canvas
        </p>
        <h1 className="font-serif page-title">Configure Your Production</h1>
        <p className="page-subtitle">
          One unified AI will direct every selected character POV and draw the living animated canvas using batched tool calls.
        </p>
      </header>

      <div className="form-surface">
        <div className="field-group">
          <label className="field-label">Story Title</label>
          <input
            className="field-input"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. The Midnight Signal"
          />
        </div>

        <div className="field-group">
          <label className="field-label">Opening Scene & Atmosphere</label>
          <textarea
            className="field-input"
            value={startingPoint}
            onChange={e => setStartingPoint(e.target.value)}
            placeholder="e.g. A misty cliffside observatory minutes before a solar eclipse. An old radio crackles to life with a familiar voice..."
            style={{ minHeight: 88, resize: 'vertical' }}
          />
        </div>

        <div className="field-group">
          <div className="flex justify-between items-center" style={{ marginBottom: 8 }}>
            <label className="field-label" style={{ margin: 0 }}>
              Cast (2–6 Characters · All Voiced by 1 AI)
            </label>
            {characters.length >= 2 && selectedChars.length < Math.min(6, characters.length) && (
              <button className="studio-chip" onClick={toggleOrAddChar}>
                <Plus size={12} /> Add Actor
              </button>
            )}
          </div>

          {characters.length < 2 ? (
            <div className="inline-notice">
              <Sparkles size={15} style={{ color: 'var(--amber)', flexShrink: 0 }} />
              <span>You need at least 2 characters in your vault to direct a multi-POV story.</span>
              <button className="studio-chip is-active" onClick={handleInstallSampleCast}>
                Add Sample Cast
              </button>
            </div>
          ) : (
            <div className="flex-col gap-2">
              {selectedChars.map((cid, idx) => (
                <div key={idx} className="flex gap-2 items-center">
                  <select
                    className="field-input"
                    value={cid}
                    onChange={e => {
                      const next = [...selectedChars];
                      next[idx] = e.target.value;
                      setSelectedChars(next);
                    }}
                  >
                    {characters.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.age})
                      </option>
                    ))}
                  </select>
                  {selectedChars.length > 2 && (
                    <button
                      className="studio-icon-btn danger"
                      onClick={() => setSelectedChars(prev => prev.filter((_, i) => i !== idx))}
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="field-group">
          <label className="field-label">Relationship Dynamics & Conflict</label>
          <textarea
            className="field-input"
            value={dynamics}
            onChange={e => setDynamics(e.target.value)}
            placeholder="e.g. Sora believes Julian destroyed the last tape on purpose; Julian actually hid it to protect her..."
            style={{ minHeight: 96, resize: 'vertical' }}
          />
        </div>

        {/* Visual Stage Preset Picker */}
        <div className="field-group">
          <label className="field-label">Visual Stage Direction</label>
          <div className="preset-grid">
            {STAGE_PRESETS.map(p => (
              <button
                key={p.id}
                type="button"
                className={`preset-card ${visualStyle === p.id ? 'is-active' : ''}`}
                onClick={() => setVisualStyle(p.id)}
              >
                <div
                  className="preset-swatch"
                  style={{
                    background: `linear-gradient(110deg, ${p.palette.skyTop}, ${p.palette.skyBottom}, ${p.palette.accent})`,
                  }}
                />
                <div className="preset-name">{p.name}</div>
                <div className="preset-desc">{p.weather.replace(/_/g, ' ')} · {p.lighting.replace(/_/g, ' ')}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Minimal API Call Mode Selector */}
        <div className="field-group">
          <label className="field-label">API-Call Efficiency Mode</label>
          <div className="batch-mode-grid">
            {[
              { id: 'full_story' as BatchMode, title: 'Whole Story in 1 Call', desc: 'Generates 3 Acts, 9–12 POV beats & drawn scenes in 1 single request.' },
              { id: 'act' as BatchMode, title: 'Act Batch (Recommended)', desc: '5–6 POV beats + animated canvas choreography per API call.' },
              { id: 'beat' as BatchMode, title: 'Beat-by-Beat', desc: '1–2 focused turns per call for tight manual steering.' },
            ].map(opt => (
              <button
                key={opt.id}
                type="button"
                className={`preset-card ${batchMode === opt.id ? 'is-active' : ''}`}
                onClick={() => setBatchMode(opt.id)}
              >
                <div className="preset-name" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Zap size={12} style={{ color: 'var(--amber)' }} /> {opt.title}
                </div>
                <div className="preset-desc">{opt.desc}</div>
              </button>
            ))}
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={autoGenerate}
              onChange={e => setAutoGenerate(e.target.checked)}
              disabled={!hasApiKey}
            />
            <span>
              {hasApiKey
                ? 'Immediately execute the first AI tool-call batch upon launch (1 API call)'
                : 'Open blank canvas first (add a Gemini API key in Settings to auto-generate)'}
            </span>
          </label>
        </div>

        {error && <div className="form-error">{error}</div>}

        <button
          className="btn-amber w-full"
          style={{ padding: '14px 24px', fontSize: '0.96rem', marginTop: 8 }}
          onClick={handleStart}
          disabled={isLaunching}
        >
          <Play size={16} />
          {isLaunching
            ? autoGenerate && hasApiKey
              ? 'Single AI Drawing Scenes & Writing POVs...'
              : 'Preparing Canvas...'
            : 'Action — Open Live Canvas'}
        </button>
      </div>
    </motion.div>
  );
}
