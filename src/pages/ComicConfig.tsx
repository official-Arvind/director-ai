import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { getCharacters, saveComic, type Character } from '../lib/db';
import { COMIC_STYLES, type ComicArtStyle, type ComicBook, type ComicCharacterRig } from '../lib/comicTypes';

export default function ComicConfig() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [premise, setPremise] = useState('');
  const [artStyle, setArtStyle] = useState<ComicArtStyle>('colorful_anime');
  const [vaultChars, setVaultChars] = useState<Character[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    getCharacters().then(list => setVaultChars(list));
  }, []);

  const toggleCast = (id: string) => {
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  const handleOpenBlankBook = async () => {
    setError('');
    if (!title.trim() || !premise.trim()) {
      setError('Enter a book title and story idea.');
      return;
    }

    setCreating(true);
    try {
      const characters: ComicCharacterRig[] = vaultChars
        .filter(c => selectedIds.includes(c.id))
        .map(c =>
          c.comicRig
            ? { ...c.comicRig, id: c.id, name: c.name }
            : {
                id: c.id,
                name: c.name,
                role: c.archetype,
                archetype: 'generic',
                accentColor: c.accentColor || '#D8A96B',
                skinTone: '#E8C5A8',
                hairColor: '#1E2330',
                outfitColor: '#253142',
                hairStyle: 'short_messy',
                accessory: 'none',
                description: c.description,
              }
        );

      const book: ComicBook = {
        id: `comic-${crypto.randomUUID().slice(0, 8)}`,
        title: title.trim(),
        premise: premise.trim(),
        artStyle,
        targetInitialPages: 10,
        characters,
        pages: [],
        stats: {
          apiCalls: 0,
          toolCalls: 0,
          pagesGenerated: 0,
          panelsDrawn: 0,
        },
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      await saveComic(book);
      navigate(`/comic/${book.id}`);
    } finally {
      setCreating(false);
    }
  };

  const selectedMeta = COMIC_STYLES.find(s => s.id === artStyle) || COMIC_STYLES[0];

  return (
    <div className="page-container narrow">
      <button className="btn-ghost" onClick={() => navigate('/dashboard')} style={{ marginBottom: 20 }}>
        <ArrowLeft size={14} /> Library
      </button>

      <header style={{ marginBottom: 24 }}>
        <h1 className="font-serif page-title">New Comic</h1>
        <p className="page-subtitle">Set the title, premise, and art style. Generates 10 pages first, then continues on demand.</p>
      </header>

      <div className="form-surface">
        <div className="field-group">
          <label className="field-label">Title</label>
          <input
            className="field-input"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Echoes of Iron"
          />
        </div>

        <div className="field-group">
          <label className="field-label">Story Idea or Opening</label>
          <textarea
            className="field-input"
            value={premise}
            onChange={e => setPremise(e.target.value)}
            placeholder="What happens on page one?"
            style={{ minHeight: 104, resize: 'vertical' }}
          />
        </div>

        <div className="field-group">
          <label className="field-label">Art Style</label>
          <div className="comic-style-grid">
            {COMIC_STYLES.map(st => (
              <button
                key={st.id}
                type="button"
                className={`preset-card ${artStyle === st.id ? 'is-active' : ''}`}
                onClick={() => setArtStyle(st.id)}
              >
                <div className="preset-swatch" style={{ background: st.previewGradient }} />
                <div className="preset-name">{st.name}</div>
                <div className="preset-desc">{st.subtitle}</div>
              </button>
            ))}
          </div>
        </div>

        {vaultChars.length > 0 && (
          <div className="field-group">
            <label className="field-label">Cast from Vault (optional)</label>
            <div className="chip-grid">
              {vaultChars.map(ch => (
                <button
                  key={ch.id}
                  type="button"
                  className={`studio-chip ${selectedIds.includes(ch.id) ? 'is-active' : ''}`}
                  onClick={() => toggleCast(ch.id)}
                >
                  {ch.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div
          className="blank-preview-strip"
          style={{
            background: selectedMeta.paperBg,
            color: selectedMeta.inkColor,
            borderColor: selectedMeta.inkColor,
          }}
        >
          <span className="mono-tiny" style={{ color: selectedMeta.accent }}>
            {selectedMeta.name} · 10 pages
          </span>
          <div className="blank-preview-title">
            {title.trim() || 'Untitled Issue'}
          </div>
          <div className="blank-preview-premise">
            {premise.trim() || 'Your blank comic cover opens next.'}
          </div>
        </div>

        {error && <div className="form-error">{error}</div>}

        <button
          className="btn-amber w-full"
          style={{ padding: '13px 20px', marginTop: 16 }}
          onClick={handleOpenBlankBook}
          disabled={creating}
        >
          <BookOpen size={15} /> Open Blank Book
        </button>
      </div>
    </div>
  );
}
