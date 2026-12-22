import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image as ImageIcon, Plus, Trash2, Wand2 } from 'lucide-react';
import { deleteCharacter, getCharacters, saveCharacter, type Character } from '../lib/db';
import { generateImage, polishCharacterNotes } from '../lib/gemini';
import { CHARACTER_ACCENTS } from '../lib/types';

export default function VaultPage() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [editingChar, setEditingChar] = useState<Partial<Character> | null>(null);
  const [isPolishing, setIsPolishing] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  const loadData = async () => {
    const c = await getCharacters();
    setCharacters(c);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveCharacter = async () => {
    if (!editingChar?.name?.trim()) return;
    const charToSave: Character = {
      id: editingChar.id || `char-${crypto.randomUUID().slice(0, 8)}`,
      name: editingChar.name.trim(),
      age: editingChar.age || 28,
      archetype: editingChar.archetype?.trim() || undefined,
      accentColor: editingChar.accentColor || CHARACTER_ACCENTS[characters.length % CHARACTER_ACCENTS.length],
      description: editingChar.description || '',
      createdAt: editingChar.createdAt || Date.now(),
      imageUrl: editingChar.imageUrl,
    };
    await saveCharacter(charToSave);
    setEditingChar(null);
    loadData();
  };

  const handleDeleteCharacter = async (id: string) => {
    if (window.confirm('Remove this character from your vault?')) {
      await deleteCharacter(id);
      if (editingChar?.id === id) setEditingChar(null);
      loadData();
    }
  };

  const handleAIPolish = async () => {
    if (!editingChar?.description?.trim()) return;
    try {
      setIsPolishing(true);
      const polished = await polishCharacterNotes(editingChar.description);
      setEditingChar(prev => ({ ...prev, description: polished }));
    } catch (err: any) {
      alert(err?.message || 'Failed to polish notes. Check your Gemini API key in Settings.');
    } finally {
      setIsPolishing(false);
    }
  };

  const handleGenerateAvatar = async () => {
    if (!editingChar?.name || !editingChar?.description) {
      alert('Enter a name and description first.');
      return;
    }
    try {
      setIsGeneratingImage(true);
      const prompt = `Cinematic film portrait of ${editingChar.name}, age ${editingChar.age || 28}. ${editingChar.description}. Moody dramatic lighting, 35mm film grain.`;
      const imgUrl = await generateImage(prompt);
      setEditingChar(prev => ({ ...prev, imageUrl: imgUrl }));
    } catch (err: any) {
      alert(err?.message || 'Failed to generate portrait.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  return (
    <motion.div
      className="page-container"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <header className="page-header">
        <div>
          <p className="mono-label" style={{ color: 'var(--amber)', marginBottom: 6 }}>
            Persistent Cast
          </p>
          <h1 className="font-serif page-title">Character Vault</h1>
          <p className="page-subtitle">
            Define voices, visual aura colors, and contradictions for your single AI orchestrator to inhabit.
          </p>
        </div>
        <button
          className="btn-amber"
          onClick={() =>
            setEditingChar({
              accentColor: CHARACTER_ACCENTS[characters.length % CHARACTER_ACCENTS.length],
              age: 28,
            })
          }
        >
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
                  {char.imageUrl ? (
                    <img src={char.imageUrl} alt={char.name} />
                  ) : (
                    <span>{char.name.slice(0, 1)}</span>
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif" style={{ margin: 0, fontSize: '1.45rem', fontWeight: 400 }}>
                      {char.name}
                    </h3>
                    <span className="mono-tiny">{char.age}</span>
                  </div>
                  {char.archetype && (
                    <div className="mono-tiny" style={{ color: char.accentColor || 'var(--amber)', marginBottom: 4 }}>
                      {char.archetype}
                    </div>
                  )}
                  <p className="vault-desc">{char.description}</p>
                </div>
                <div className="flex gap-2">
                  <button className="btn-ghost" onClick={() => setEditingChar(char)}>Edit</button>
                  <button className="studio-icon-btn danger" onClick={() => handleDeleteCharacter(char.id)}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {characters.length === 0 && (
            <div className="empty-panel">
              <p className="muted-sm">No characters yet. Create two or more to begin directing.</p>
            </div>
          )}
        </div>

        <div>
          {editingChar && (
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              className="form-surface sticky-editor"
            >
              <h2 className="font-serif" style={{ fontSize: '1.8rem', fontWeight: 400, marginBottom: '1.25rem' }}>
                {editingChar.id ? 'Edit Character' : 'New Character'}
              </h2>

              {editingChar.imageUrl && (
                <div className="flex justify-center" style={{ marginBottom: '1.25rem' }}>
                  <img
                    src={editingChar.imageUrl}
                    alt="Portrait"
                    style={{
                      width: 108,
                      height: 108,
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: `2px solid ${editingChar.accentColor || '#D8A96B'}`,
                    }}
                  />
                </div>
              )}

              <div className="flex gap-3 field-group">
                <div style={{ flex: 1 }}>
                  <label className="field-label">Name</label>
                  <input
                    className="field-input"
                    placeholder="e.g. Arthur Mercer"
                    value={editingChar.name || ''}
                    onChange={e => setEditingChar({ ...editingChar, name: e.target.value })}
                  />
                </div>
                <div style={{ width: 92 }}>
                  <label className="field-label">Age</label>
                  <input
                    className="field-input"
                    type="number"
                    value={editingChar.age || ''}
                    onChange={e => setEditingChar({ ...editingChar, age: parseInt(e.target.value, 10) || 28 })}
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label">Archetype / Role (Optional)</label>
                <input
                  className="field-input"
                  placeholder="e.g. Reluctant Archivist"
                  value={editingChar.archetype || ''}
                  onChange={e => setEditingChar({ ...editingChar, archetype: e.target.value })}
                />
              </div>

              <div className="field-group">
                <label className="field-label">Stage Aura & POV Accent Color</label>
                <div className="sketch-swatches">
                  {CHARACTER_ACCENTS.map(c => (
                    <button
                      key={c}
                      type="button"
                      className={`swatch-btn lg ${editingChar.accentColor === c ? 'is-active' : ''}`}
                      style={{ background: c }}
                      onClick={() => setEditingChar({ ...editingChar, accentColor: c })}
                    />
                  ))}
                </div>
              </div>

              <div className="field-group">
                <div className="flex justify-between items-center" style={{ marginBottom: 6 }}>
                  <label className="field-label" style={{ margin: 0 }}>Character Profile</label>
                  <button className="studio-chip" onClick={handleAIPolish} disabled={isPolishing}>
                    <Wand2 size={11} /> {isPolishing ? 'Polishing...' : 'AI Polish'}
                  </button>
                </div>
                <textarea
                  className="field-input"
                  placeholder="Core contradiction, voice, secret desire, physical presence..."
                  style={{ minHeight: 140, resize: 'vertical' }}
                  value={editingChar.description || ''}
                  onChange={e => setEditingChar({ ...editingChar, description: e.target.value })}
                />
              </div>

              <button
                className="btn-ghost w-full"
                style={{ marginBottom: '1rem' }}
                onClick={handleGenerateAvatar}
                disabled={isGeneratingImage}
              >
                <ImageIcon size={14} /> {isGeneratingImage ? 'Generating Portrait...' : 'Generate Film Portrait'}
              </button>

              <div className="flex justify-between gap-3">
                <button className="btn-ghost" onClick={() => setEditingChar(null)}>Cancel</button>
                <button className="btn-amber" onClick={handleSaveCharacter}>Save Character</button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
