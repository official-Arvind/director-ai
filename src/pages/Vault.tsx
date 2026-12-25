import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image as ImageIcon, Plus, Sparkles, Trash2, Wand2 } from 'lucide-react';
import { deleteCharacter, getCharacters, saveCharacter, type Character } from '../lib/db';
import { generateImage, polishCharacterNotes } from '../lib/gemini';
import { generateMasterCharacterSheet } from '../lib/comicEngine';
import {
  COMIC_STYLES,
  getComicStyleMeta,
  type ComicAccessory,
  type ComicArtStyle,
  type ComicBrowStyle,
  type ComicBuild,
  type ComicCapeStyle,
  type ComicCharacterRig,
  type ComicExpression,
  type ComicEyeShape,
  type ComicFaceMark,
  type ComicHairStyle,
  type ComicJawline,
  type ComicOutfitStyle,
  type ComicPose,
  type ComicPropType,
} from '../lib/comicTypes';
import { ComicCharacterActor } from '../components/comicArt/characters';
import { CHARACTER_ACCENTS } from '../lib/types';

type EditorTab = 'face' | 'wardrobe' | 'bible';

const BUILDS: ComicBuild[] = ['petite', 'slim', 'athletic', 'broad', 'stocky', 'towering'];
const JAWLINES: ComicJawline[] = ['soft', 'oval', 'sharp', 'square', 'heart'];
const EYE_SHAPES: ComicEyeShape[] = ['round', 'almond', 'sharp_shonen', 'narrow_cool', 'wide_expressive'];
const BROW_STYLES: ComicBrowStyle[] = ['thin', 'bold', 'fierce', 'arched', 'scarred'];
const FACE_MARKS: ComicFaceMark[] = [
  'none', 'whiskers', 'cheek_scar', 'eye_scar', 'freckles', 'blush',
  'war_paint', 'glasses_wire', 'forehead_mark', 'goatee', 'stubble',
];
const HAIR_STYLES: ComicHairStyle[] = [
  'spiky', 'undercut', 'short_messy', 'bob', 'wavy_layered', 'long_flowing',
  'ponytail', 'twin_tails', 'sleek', 'dreads', 'afro', 'hooded', 'bald',
];
const OUTFIT_STYLES: ComicOutfitStyle[] = [
  'tactical_jacket', 'trench_coat', 'school_uniform', 'kimono_robe',
  'street_hoodie', 'armor_plate', 'suit_tie', 'tracksuit', 'bodysuit', 'casual_tee',
];
const CAPE_STYLES: ComicCapeStyle[] = ['none', 'cape', 'scarf', 'muffler', 'shoulder_mantle'];
const ACCESSORIES: ComicAccessory[] = ['none', 'glasses', 'scarf', 'cape', 'katana', 'hat', 'visor', 'coat_collar'];
const PROPS: ComicPropType[] = [
  'none', 'katana', 'energy_blade', 'staff', 'shield', 'book',
  'air_cannon', 'bamboo_copter', 'rasengan', 'big_light', 'kunai',
  'shuriken', 'dorayaki', 'ramen_bowl', 'scroll',
];

const PREVIEW_POSES: { id: ComicPose; label: string }[] = [
  { id: 'standing', label: 'Stand' },
  { id: 'action_leap', label: 'Leap' },
  { id: 'charging', label: 'Charge' },
  { id: 'closeup_face', label: 'Bust' },
];

const PREVIEW_EXPRS: ComicExpression[] = ['neutral', 'determined', 'smirk', 'angry', 'shocked', 'smiling'];

const fmt = (s: string) => s.replace(/_/g, ' ');

function makeDefaultRig(name = '', accent = '#D8A96B'): ComicCharacterRig {
  return {
    id: `char-${crypto.randomUUID().slice(0, 6)}`,
    name: name || 'Untitled',
    archetype: 'generic',
    accentColor: accent,
    skinTone: '#E8C5A8',
    skinShadowTone: '#C49A7C',
    eyeColor: '#4A7FB5',
    eyeShape: 'sharp_shonen',
    eyebrowStyle: 'fierce',
    jawline: 'sharp',
    faceMarks: 'none',
    hairColor: '#1E2330',
    hairHighlightColor: '#FFFFFF',
    hairStyle: 'undercut',
    outfitColor: '#253142',
    secondaryColor: '#151922',
    outfitStyle: 'trench_coat',
    capeOrScarf: 'scarf',
    accessory: 'none',
    defaultProp: 'katana',
    build: 'athletic',
    heightRatio: 1,
  };
}

function RigThumb({ rig, style }: { rig: ComicCharacterRig; style: ComicArtStyle }) {
  const meta = getComicStyleMeta(style);
  return (
    <svg viewBox="0 0 180 180" className="vault-rig-thumb" aria-label={rig.name}>
      <rect x={0} y={0} width={180} height={180} fill={meta.paperBg} />
      <g transform="translate(0, 12)">
        <ComicCharacterActor
          placement={{
            characterId: rig.id,
            x: 90,
            y: 255,
            scale: 0.92,
            facing: 'right',
            pose: 'standing',
            expression: 'neutral',
            prop: 'none',
          }}
          rig={rig}
          style={style}
          ink={meta.inkColor}
        />
      </g>
    </svg>
  );
}

export default function VaultPage() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [editingChar, setEditingChar] = useState<Partial<Character> | null>(null);
  const [rig, setRig] = useState<ComicCharacterRig>(makeDefaultRig());
  const [tab, setTab] = useState<EditorTab>('face');
  const [previewStyle, setPreviewStyle] = useState<ComicArtStyle>('colorful_anime');
  const [previewPose, setPreviewPose] = useState<ComicPose>('standing');
  const [previewExpr, setPreviewExpr] = useState<ComicExpression>('determined');
  const [previewAura, setPreviewAura] = useState(false);
  const [aiBrief, setAiBrief] = useState('');
  const [isDesigning, setIsDesigning] = useState(false);
  const [isPolishing, setIsPolishing] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = async () => {
    const c = await getCharacters();
    setCharacters(c);
  };

  useEffect(() => {
    loadData();
  }, []);

  const previewMeta = useMemo(() => getComicStyleMeta(previewStyle), [previewStyle]);

  const openNewEditor = () => {
    const accent = CHARACTER_ACCENTS[characters.length % CHARACTER_ACCENTS.length];
    const nextRig = makeDefaultRig('', accent);
    setRig(nextRig);
    setEditingChar({ accentColor: accent, age: 24, description: '' });
    setTab('face');
    setErrorMsg('');
    setAiBrief('');
  };

  const openEditCharacter = (char: Character) => {
    const baseRig = char.comicRig
      ? { ...makeDefaultRig(char.name, char.accentColor), ...char.comicRig }
      : {
          ...makeDefaultRig(char.name, char.accentColor || '#D8A96B'),
          id: char.id,
          name: char.name,
          role: char.archetype,
          description: char.description,
        };
    setRig(baseRig);
    setEditingChar(char);
    setTab('face');
    setErrorMsg('');
  };

  const updateRig = <K extends keyof ComicCharacterRig>(key: K, value: ComicCharacterRig[K]) => {
    setRig(prev => ({ ...prev, [key]: value }));
    if (key === 'accentColor' && typeof value === 'string') {
      setEditingChar(prev => (prev ? { ...prev, accentColor: value } : prev));
    }
  };

  const handleDesignWithAI = async () => {
    const idea = aiBrief.trim() || editingChar?.description?.trim() || editingChar?.name?.trim();
    if (!idea) {
      setErrorMsg('Enter a character concept first.');
      return;
    }
    setErrorMsg('');
    setIsDesigning(true);
    try {
      const sheet = await generateMasterCharacterSheet(idea, previewStyle);
      setRig(sheet);
      setEditingChar(prev => ({
        ...prev,
        name: sheet.name || prev?.name,
        archetype: sheet.role || prev?.archetype,
        accentColor: sheet.accentColor || prev?.accentColor,
        description: sheet.description || sheet.personality || prev?.description || idea,
      }));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Character generation failed. Check your Gemini key in Settings.');
    } finally {
      setIsDesigning(false);
    }
  };

  const handleSaveCharacter = async () => {
    const cleanName = (editingChar?.name || rig.name || '').trim();
    if (!cleanName) {
      setErrorMsg('Enter a character name.');
      return;
    }
    const id = editingChar?.id || rig.id || `char-${crypto.randomUUID().slice(0, 8)}`;
    const syncedRig: ComicCharacterRig = {
      ...rig,
      id,
      name: cleanName,
      role: editingChar?.archetype?.trim() || rig.role,
      description: editingChar?.description?.trim() || rig.description,
      accentColor: editingChar?.accentColor || rig.accentColor,
    };
    const charToSave: Character = {
      id,
      name: cleanName,
      age: editingChar?.age || 24,
      archetype: syncedRig.role,
      accentColor: syncedRig.accentColor,
      description: syncedRig.description || syncedRig.personality || '',
      createdAt: editingChar?.createdAt || Date.now(),
      imageUrl: editingChar?.imageUrl,
      comicRig: syncedRig,
    };
    await saveCharacter(charToSave);
    setEditingChar(null);
    loadData();
  };

  const handleDeleteCharacter = async (id: string) => {
    if (window.confirm('Remove this character from your cast?')) {
      await deleteCharacter(id);
      if (editingChar?.id === id) setEditingChar(null);
      loadData();
    }
  };

  const handleAIPolish = async () => {
    if (!editingChar?.description?.trim()) return;
    setErrorMsg('');
    try {
      setIsPolishing(true);
      const polished = await polishCharacterNotes(editingChar.description);
      setEditingChar(prev => ({ ...prev, description: polished }));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to polish notes.');
    } finally {
      setIsPolishing(false);
    }
  };

  const handleGenerateAvatar = async () => {
    if (!editingChar?.name || !editingChar?.description) {
      setErrorMsg('Enter a name and description first.');
      return;
    }
    setErrorMsg('');
    try {
      setIsGeneratingImage(true);
      const prompt = `Comic book character portrait of ${editingChar.name}, age ${editingChar.age || 24}. ${editingChar.description}. Dramatic rim lighting.`;
      const imgUrl = await generateImage(prompt);
      setEditingChar(prev => ({ ...prev, imageUrl: imgUrl }));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to generate portrait.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  return (
    <motion.div
      className="page-container"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <header className="page-header">
        <div>
          <p className="mono-label" style={{ color: 'var(--amber)', marginBottom: 6 }}>
            Model-Sheet Studio
          </p>
          <h1 className="font-serif page-title">Cast</h1>
          <p className="page-subtitle">
            Build reusable SVG characters with full anatomy, wardrobe, and psychological notes.
          </p>
        </div>
        <button className="btn-amber" onClick={openNewEditor}>
          <Plus size={15} /> New Character
        </button>
      </header>

      <div className="vault-layout">
        <div className="flex-col gap-3">
          <AnimatePresence>
            {characters.map(char => (
              <motion.div
                layout
                key={char.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className={`vault-card ${editingChar?.id === char.id ? 'is-selected' : ''}`}
              >
                <div
                  className="cast-avatar-ring lg"
                  style={{ borderColor: char.accentColor || '#D8A96B' }}
                >
                  {char.comicRig ? (
                    <RigThumb rig={char.comicRig} style={previewStyle} />
                  ) : char.imageUrl ? (
                    <img src={char.imageUrl} alt={char.name} />
                  ) : (
                    <span>{char.name.slice(0, 1)}</span>
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif" style={{ margin: 0, fontSize: '1.35rem', fontWeight: 400 }}>
                      {char.name}
                    </h3>
                    <span className="mono-tiny">{char.age}</span>
                  </div>
                  {(char.archetype || char.comicRig?.build) && (
                    <div className="mono-tiny" style={{ color: char.accentColor || 'var(--amber)', marginBottom: 4 }}>
                      {[char.archetype, char.comicRig?.build, char.comicRig?.outfitStyle && fmt(char.comicRig.outfitStyle)]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                  )}
                  <p className="vault-desc">{char.description || char.comicRig?.personality}</p>
                </div>
                <div className="flex gap-2">
                  <button className="btn-ghost" onClick={() => openEditCharacter(char)}>Edit</button>
                  <button className="studio-icon-btn danger" onClick={() => handleDeleteCharacter(char.id)} aria-label="Delete character">
                    <Trash2 size={15} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {characters.length === 0 && (
            <div className="empty-panel">
              <p className="muted-sm">No characters yet. Create one to design its live model sheet.</p>
            </div>
          )}
        </div>

        <div>
          {editingChar && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="form-surface sticky-editor model-sheet-editor"
            >
              <div className="flex justify-between items-center" style={{ marginBottom: 12 }}>
                <h2 className="font-serif" style={{ fontSize: '1.55rem', fontWeight: 400, margin: 0 }}>
                  {editingChar.id ? 'Edit Sheet' : 'New Model Sheet'}
                </h2>
                <button
                  type="button"
                  className={`studio-chip ${previewAura ? 'is-active' : ''}`}
                  onClick={() => setPreviewAura(v => !v)}
                >
                  Aura
                </button>
              </div>

              {/* Live SVG Model-Sheet Turnaround Preview */}
              <div
                className="model-sheet-stage"
                style={{
                  background: previewMeta.paperBg,
                  borderColor: previewMeta.inkColor,
                }}
              >
                <svg viewBox="0 0 360 340" className="model-sheet-svg" role="img" aria-label="Character model sheet preview">
                  <defs>
                    <pattern id="ms-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M 24 0 L 0 0 0 24" fill="none" stroke={previewMeta.inkColor} strokeOpacity={0.07} strokeWidth={1} />
                    </pattern>
                  </defs>
                  <rect width="360" height="340" fill="url(#ms-grid)" />
                  {previewPose !== 'closeup_face' && (
                    <line x1={28} y1={314} x2={332} y2={314} stroke={previewMeta.inkColor} strokeOpacity={0.22} strokeDasharray="4 4" />
                  )}
                  <text x={14} y={22} fontSize="10" fontFamily="JetBrains Mono, monospace" fill={previewMeta.inkColor} opacity={0.55}>
                    {previewMeta.name.toUpperCase()} · {fmt(rig.build || 'athletic').toUpperCase()} · {(rig.heightRatio ?? 1).toFixed(2)}×
                  </text>
                  <g
                    transform={
                      previewPose === 'closeup_face'
                        ? 'translate(180, 200) scale(1.72) translate(-180, -142)'
                        : undefined
                    }
                  >
                    <ComicCharacterActor
                      placement={{
                        characterId: rig.id,
                        x: 180,
                        y: 308,
                        scale: 0.9,
                        facing: 'right',
                        pose: previewPose === 'closeup_face' ? 'standing' : previewPose,
                        expression: previewExpr,
                        prop: previewPose === 'closeup_face' ? 'none' : rig.defaultProp,
                        aura: previewAura,
                      }}
                      rig={{ ...rig, name: editingChar.name || rig.name }}
                      style={previewStyle}
                      ink={previewMeta.inkColor}
                    />
                  </g>
                </svg>

                <div className="model-sheet-controls">
                  <div className="ms-pill-row">
                    {COMIC_STYLES.map(s => (
                      <button
                        key={s.id}
                        type="button"
                        className={`ms-pill ${previewStyle === s.id ? 'is-active' : ''}`}
                        onClick={() => setPreviewStyle(s.id)}
                      >
                        {s.shortName}
                      </button>
                    ))}
                  </div>
                  <div className="ms-pill-row">
                    {PREVIEW_POSES.map(p => (
                      <button
                        key={p.id}
                        type="button"
                        className={`ms-pill ${previewPose === p.id ? 'is-active' : ''}`}
                        onClick={() => setPreviewPose(p.id)}
                      >
                        {p.label}
                      </button>
                    ))}
                    <select
                      className="ms-select"
                      value={previewExpr}
                      onChange={e => setPreviewExpr(e.target.value as ComicExpression)}
                      aria-label="Preview expression"
                    >
                      {PREVIEW_EXPRS.map(ex => (
                        <option key={ex} value={ex}>{fmt(ex)}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* 1-Call AI Character Designer */}
              <div className="ms-ai-row">
                <input
                  className="field-input"
                  placeholder="e.g. rogue cyber monk"
                  value={aiBrief}
                  onChange={e => setAiBrief(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleDesignWithAI()}
                />
                <button
                  type="button"
                  className="btn-amber ms-ai-btn"
                  onClick={handleDesignWithAI}
                  disabled={isDesigning}
                >
                  <Sparkles size={13} /> {isDesigning ? 'Drawing…' : 'Design'}
                </button>
              </div>

              {errorMsg && <div className="form-error" style={{ marginBottom: 12 }}>{errorMsg}</div>}

              {/* Core Identity */}
              <div className="ms-identity-grid">
                <div>
                  <label className="field-label">Name</label>
                  <input
                    className="field-input"
                    placeholder="e.g. Kenji Kuroda"
                    value={editingChar.name || ''}
                    onChange={e => {
                      setEditingChar({ ...editingChar, name: e.target.value });
                      updateRig('name', e.target.value);
                    }}
                  />
                </div>
                <div>
                  <label className="field-label">Age</label>
                  <input
                    className="field-input"
                    type="number"
                    value={editingChar.age || ''}
                    onChange={e => setEditingChar({ ...editingChar, age: parseInt(e.target.value, 10) || 24 })}
                  />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label className="field-label">Role</label>
                  <input
                    className="field-input"
                    placeholder="e.g. Rogue Watchmaker"
                    value={editingChar.archetype || ''}
                    onChange={e => {
                      setEditingChar({ ...editingChar, archetype: e.target.value });
                      updateRig('role', e.target.value);
                    }}
                  />
                </div>
              </div>

              {/* Editor Tabs */}
              <div className="ms-tabs">
                <button type="button" className={tab === 'face' ? 'is-active' : ''} onClick={() => setTab('face')}>
                  Face
                </button>
                <button type="button" className={tab === 'wardrobe' ? 'is-active' : ''} onClick={() => setTab('wardrobe')}>
                  Wardrobe
                </button>
                <button type="button" className={tab === 'bible' ? 'is-active' : ''} onClick={() => setTab('bible')}>
                  Bible
                </button>
              </div>

              {tab === 'face' && (
                <div className="ms-tab-body">
                  <div className="ms-grid-2">
                    <label className="ms-field">
                      <span>Build</span>
                      <select className="field-input" value={rig.build || 'athletic'} onChange={e => updateRig('build', e.target.value as ComicBuild)}>
                        {BUILDS.map(v => <option key={v} value={v}>{fmt(v)}</option>)}
                      </select>
                    </label>
                    <label className="ms-field">
                      <span>Height ({(rig.heightRatio ?? 1).toFixed(2)}×)</span>
                      <input
                        type="range"
                        min={0.78}
                        max={1.22}
                        step={0.02}
                        value={rig.heightRatio ?? 1}
                        onChange={e => updateRig('heightRatio', parseFloat(e.target.value))}
                      />
                    </label>
                    <label className="ms-field">
                      <span>Jawline</span>
                      <select className="field-input" value={rig.jawline || 'oval'} onChange={e => updateRig('jawline', e.target.value as ComicJawline)}>
                        {JAWLINES.map(v => <option key={v} value={v}>{fmt(v)}</option>)}
                      </select>
                    </label>
                    <label className="ms-field">
                      <span>Eye Shape</span>
                      <select className="field-input" value={rig.eyeShape || 'almond'} onChange={e => updateRig('eyeShape', e.target.value as ComicEyeShape)}>
                        {EYE_SHAPES.map(v => <option key={v} value={v}>{fmt(v)}</option>)}
                      </select>
                    </label>
                    <label className="ms-field">
                      <span>Eyebrows</span>
                      <select className="field-input" value={rig.eyebrowStyle || 'bold'} onChange={e => updateRig('eyebrowStyle', e.target.value as ComicBrowStyle)}>
                        {BROW_STYLES.map(v => <option key={v} value={v}>{fmt(v)}</option>)}
                      </select>
                    </label>
                    <label className="ms-field">
                      <span>Face Mark</span>
                      <select className="field-input" value={rig.faceMarks || 'none'} onChange={e => updateRig('faceMarks', e.target.value as ComicFaceMark)}>
                        {FACE_MARKS.map(v => <option key={v} value={v}>{fmt(v)}</option>)}
                      </select>
                    </label>
                    <label className="ms-field" style={{ gridColumn: '1 / -1' }}>
                      <span>Hair Style</span>
                      <select className="field-input" value={rig.hairStyle} onChange={e => updateRig('hairStyle', e.target.value as ComicHairStyle)}>
                        {HAIR_STYLES.map(v => <option key={v} value={v}>{fmt(v)}</option>)}
                      </select>
                    </label>
                  </div>

                  <div className="ms-color-row">
                    <label className="ms-color">
                      <input type="color" value={rig.skinTone} onChange={e => updateRig('skinTone', e.target.value)} />
                      <span>Skin</span>
                    </label>
                    <label className="ms-color">
                      <input type="color" value={rig.skinShadowTone || '#C49A7C'} onChange={e => updateRig('skinShadowTone', e.target.value)} />
                      <span>Shade</span>
                    </label>
                    <label className="ms-color">
                      <input type="color" value={rig.eyeColor || '#4A7FB5'} onChange={e => updateRig('eyeColor', e.target.value)} />
                      <span>Eyes</span>
                    </label>
                    <label className="ms-color">
                      <input type="color" value={rig.hairColor} onChange={e => updateRig('hairColor', e.target.value)} />
                      <span>Hair</span>
                    </label>
                    <label className="ms-color">
                      <input type="color" value={rig.hairHighlightColor || '#FFFFFF'} onChange={e => updateRig('hairHighlightColor', e.target.value)} />
                      <span>Sheen</span>
                    </label>
                  </div>
                </div>
              )}

              {tab === 'wardrobe' && (
                <div className="ms-tab-body">
                  <div className="ms-grid-2">
                    <label className="ms-field">
                      <span>Outfit</span>
                      <select className="field-input" value={rig.outfitStyle || 'tactical_jacket'} onChange={e => updateRig('outfitStyle', e.target.value as ComicOutfitStyle)}>
                        {OUTFIT_STYLES.map(v => <option key={v} value={v}>{fmt(v)}</option>)}
                      </select>
                    </label>
                    <label className="ms-field">
                      <span>Cape / Scarf</span>
                      <select className="field-input" value={rig.capeOrScarf || 'none'} onChange={e => updateRig('capeOrScarf', e.target.value as ComicCapeStyle)}>
                        {CAPE_STYLES.map(v => <option key={v} value={v}>{fmt(v)}</option>)}
                      </select>
                    </label>
                    <label className="ms-field">
                      <span>Accessory</span>
                      <select className="field-input" value={rig.accessory} onChange={e => updateRig('accessory', e.target.value as ComicAccessory)}>
                        {ACCESSORIES.map(v => <option key={v} value={v}>{fmt(v)}</option>)}
                      </select>
                    </label>
                    <label className="ms-field">
                      <span>Default Prop</span>
                      <select className="field-input" value={rig.defaultProp || 'none'} onChange={e => updateRig('defaultProp', e.target.value as ComicPropType)}>
                        {PROPS.map(v => <option key={v} value={v}>{fmt(v)}</option>)}
                      </select>
                    </label>
                  </div>

                  <div className="ms-color-row">
                    <label className="ms-color">
                      <input type="color" value={rig.outfitColor} onChange={e => updateRig('outfitColor', e.target.value)} />
                      <span>Outfit</span>
                    </label>
                    <label className="ms-color">
                      <input type="color" value={rig.secondaryColor || '#151922'} onChange={e => updateRig('secondaryColor', e.target.value)} />
                      <span>Trim</span>
                    </label>
                    <label className="ms-color">
                      <input type="color" value={rig.accentColor} onChange={e => updateRig('accentColor', e.target.value)} />
                      <span>Accent</span>
                    </label>
                  </div>

                  <label className="ms-field">
                    <span>Custom Head SVG path (horns, masks, crown)</span>
                    <input
                      className="field-input mono-input"
                      placeholder="M -26 -42 L -38 -74 L -12 -46 ..."
                      value={rig.customHeadSvg || ''}
                      onChange={e => updateRig('customHeadSvg', e.target.value || undefined)}
                    />
                  </label>
                  <label className="ms-field">
                    <span>Custom Outfit SVG path (crest, sash, runes)</span>
                    <input
                      className="field-input mono-input"
                      placeholder="M -18 -130 L 0 -100 L 18 -130 ..."
                      value={rig.customOutfitSvg || ''}
                      onChange={e => updateRig('customOutfitSvg', e.target.value || undefined)}
                    />
                  </label>
                  <label className="ms-field">
                    <span>Custom Aura SVG path (wings, tails, sigil)</span>
                    <input
                      className="field-input mono-input"
                      placeholder="M -30 -150 Q -120 -240 -95 -60 ..."
                      value={rig.customAuraSvg || ''}
                      onChange={e => updateRig('customAuraSvg', e.target.value || undefined)}
                    />
                  </label>
                </div>
              )}

              {tab === 'bible' && (
                <div className="ms-tab-body">
                  <div>
                    <div className="flex justify-between items-center" style={{ marginBottom: 5 }}>
                      <span className="field-label" style={{ margin: 0 }}>Overview</span>
                      <button type="button" className="studio-chip" onClick={handleAIPolish} disabled={isPolishing}>
                        <Wand2 size={11} /> {isPolishing ? 'Polishing…' : 'Polish'}
                      </button>
                    </div>
                    <textarea
                      className="field-input"
                      placeholder="Silhouette, contradiction, presence..."
                      style={{ minHeight: 74, resize: 'vertical' }}
                      value={editingChar.description || ''}
                      onChange={e => setEditingChar({ ...editingChar, description: e.target.value })}
                    />
                  </div>
                  <div className="ms-grid-2">
                    <label className="ms-field">
                      <span>Personality</span>
                      <input className="field-input" value={rig.personality || ''} onChange={e => updateRig('personality', e.target.value)} placeholder="Stoic yet fiercely loyal" />
                    </label>
                    <label className="ms-field">
                      <span>Voice</span>
                      <input className="field-input" value={rig.voiceStyle || ''} onChange={e => updateRig('voiceStyle', e.target.value)} placeholder="Clipped, dry humor" />
                    </label>
                    <label className="ms-field">
                      <span>Core Desire</span>
                      <input className="field-input" value={rig.coreDesire || ''} onChange={e => updateRig('coreDesire', e.target.value)} />
                    </label>
                    <label className="ms-field">
                      <span>Fatal Flaw</span>
                      <input className="field-input" value={rig.fatalFlaw || ''} onChange={e => updateRig('fatalFlaw', e.target.value)} />
                    </label>
                    <label className="ms-field">
                      <span>Secret</span>
                      <input className="field-input" value={rig.secret || ''} onChange={e => updateRig('secret', e.target.value)} />
                    </label>
                    <label className="ms-field">
                      <span>Combat Style</span>
                      <input className="field-input" value={rig.combatStyle || ''} onChange={e => updateRig('combatStyle', e.target.value)} />
                    </label>
                  </div>
                  <label className="ms-field">
                    <span>Backstory</span>
                    <textarea
                      className="field-input"
                      style={{ minHeight: 62, resize: 'vertical' }}
                      value={rig.backstory || ''}
                      onChange={e => updateRig('backstory', e.target.value)}
                    />
                  </label>
                  <button
                    type="button"
                    className="btn-ghost w-full"
                    onClick={handleGenerateAvatar}
                    disabled={isGeneratingImage}
                  >
                    <ImageIcon size={14} /> {isGeneratingImage ? 'Generating…' : 'Generate Film Portrait'}
                  </button>
                </div>
              )}

              <div className="flex justify-between gap-3" style={{ marginTop: 16 }}>
                <button type="button" className="btn-ghost" onClick={() => setEditingChar(null)}>Cancel</button>
                <button type="button" className="btn-amber" onClick={handleSaveCharacter}>Save Character</button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
