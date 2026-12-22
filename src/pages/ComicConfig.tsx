import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, BookOpen, Sparkles } from 'lucide-react';
import { saveComic } from '../lib/db';
import { ensureShowcaseComic } from '../lib/comicShowcase';
import { COMIC_STYLES, type ComicArtStyle, type ComicBook } from '../lib/comicTypes';

export default function ComicConfig() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [premise, setPremise] = useState('');
  const [artStyle, setArtStyle] = useState<ComicArtStyle>('colorful_anime');
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);

  const handleOpenBlankBook = async () => {
    setError('');
    if (!title.trim() || !premise.trim()) {
      setError('Give your comic book a title and a story idea or opening line.');
      return;
    }

    setCreating(true);
    try {
      const book: ComicBook = {
        id: `comic-${crypto.randomUUID().slice(0, 8)}`,
        title: title.trim(),
        premise: premise.trim(),
        artStyle,
        targetInitialPages: 10,
        characters: [],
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

  const handleOpenShowcase = async () => {
    const id = await ensureShowcaseComic();
    navigate(`/comic/${id}`);
  };

  const selectedMeta = COMIC_STYLES.find(s => s.id === artStyle) || COMIC_STYLES[0];

  return (
    <motion.div
      className="page-container narrow"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex justify-between items-center flex-wrap gap-3" style={{ marginBottom: '1.5rem' }}>
        <button className="btn-ghost" onClick={() => navigate('/dashboard')}>
          <ArrowLeft size={14} /> Back to Library
        </button>
        <button className="studio-chip is-active" onClick={handleOpenShowcase}>
          <Sparkles size={12} /> Browse 10-Page Showcase (0 Calls)
        </button>
      </div>

      <header style={{ marginBottom: '2rem' }}>
        <p className="mono-label" style={{ color: 'var(--amber)', marginBottom: 6 }}>
          Pure-Code Comic Book Studio
        </p>
        <h1 className="font-serif page-title">Create a Blank Comic Book</h1>
        <p className="page-subtitle">
          Name your book, write your opening story idea, and pick an art style. Your blank comic opens immediately — then a single AI builds every character and scene in code across 10 live pages.
        </p>
      </header>

      <div className="form-surface">
        <div className="field-group">
          <label className="field-label">Comic Book Name</label>
          <input
            className="field-input"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Echoes of Iron, Starfall Courier, Rain Over Shibuya"
          />
        </div>

        <div className="field-group">
          <label className="field-label">Story Idea / Opening Starting Point</label>
          <textarea
            className="field-input"
            value={premise}
            onChange={e => setPremise(e.target.value)}
            placeholder="e.g. A quiet high school astronomer discovers that every falling star above her rooftop is actually a message from her missing twin brother..."
            style={{ minHeight: 112, resize: 'vertical' }}
          />
        </div>

        <div className="field-group">
          <div className="flex justify-between items-center" style={{ marginBottom: 8 }}>
            <label className="field-label" style={{ margin: 0 }}>Comic Art Style</label>
            <span className="mono-tiny" style={{ color: 'var(--amber)' }}>
              Switchable live anytime after generation
            </span>
          </div>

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

        {/* Live Blank Book Preview Strip */}
        <div
          className="blank-preview-strip"
          style={{
            background: selectedMeta.paperBg,
            color: selectedMeta.inkColor,
            borderColor: selectedMeta.inkColor,
          }}
        >
          <span className="mono-tiny" style={{ color: selectedMeta.accent }}>
            ISSUE #1 · 10 PAGES · {selectedMeta.name.toUpperCase()}
          </span>
          <div className="blank-preview-title">
            {title.trim() || 'YOUR COMIC TITLE'}
          </div>
          <div className="blank-preview-premise">
            {premise.trim() || 'Your story idea & blank drafting panels will open here…'}
          </div>
        </div>

        {error && <div className="form-error">{error}</div>}

        <button
          className="btn-amber w-full"
          style={{ padding: '14px 24px', fontSize: '0.95rem', marginTop: 14 }}
          onClick={handleOpenBlankBook}
          disabled={creating}
        >
          <BookOpen size={16} /> Open Blank Comic Book
        </button>
      </div>
    </motion.div>
  );
}
