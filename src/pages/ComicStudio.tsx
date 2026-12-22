import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  Grid,
  Palette,
  Plus,
  Send,
  Sparkles,
  Users,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import ComicPageRenderer from '../components/ComicPageRenderer';
import { getComic, getProfile, saveComic } from '../lib/db';
import {
  exportComicBookPrintHtml,
  generateComicPagesBatch,
  generateTenPageIssue,
} from '../lib/comicEngine';
import {
  COMIC_STYLES,
  getComicStyleMeta,
  type ComicArtStyle,
  type ComicBook,
} from '../lib/comicTypes';

type ComicViewMode = 'spread' | 'single' | 'grid';

export default function ComicStudio() {
  const { comicId } = useParams();
  const navigate = useNavigate();

  const [comic, setComic] = useState<ComicBook | null>(null);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [viewMode, setViewMode] = useState<ComicViewMode>('spread');
  const [activePageIdx, setActivePageIdx] = useState(0); // 0-indexed page
  const [isGenerating, setIsGenerating] = useState(false);
  const [genStatus, setGenStatus] = useState('');
  const [promptInput, setPromptInput] = useState('');
  const [showCast, setShowCast] = useState(false);
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);

  const notify = (text: string, isError = false) => {
    setToast({ text, isError });
    setTimeout(() => setToast(prev => (prev?.text === text ? null : prev)), 4000);
  };

  useEffect(() => {
    if (!comicId) return;
    let active = true;
    (async () => {
      const [c, p] = await Promise.all([getComic(comicId), getProfile()]);
      if (!active) return;
      if (!c) {
        navigate('/dashboard');
        return;
      }
      setComic(c);
      setHasApiKey(Boolean(p?.apiKeys?.some(k => k.trim().length > 0)));
    })();
    return () => {
      active = false;
    };
  }, [comicId, navigate]);

  // Keyboard page flipping
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!comic || comic.pages.length === 0) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const step = viewMode === 'spread' ? 2 : 1;
      if (e.key === 'ArrowRight') {
        setActivePageIdx(i => Math.min(comic.pages.length - 1, i + step));
      } else if (e.key === 'ArrowLeft') {
        setActivePageIdx(i => Math.max(0, i - step));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [comic, viewMode]);

  const handleStyleChange = async (nextStyle: ComicArtStyle) => {
    if (!comic) return;
    const updated = { ...comic, artStyle: nextStyle, updatedAt: Date.now() };
    setComic(updated);
    await saveComic(updated);
    const meta = getComicStyleMeta(nextStyle);
    notify(`Re-rendered entire comic live in ${meta.name} (0 API calls)`);
  };

  const handleGenerateTenPages = async () => {
    if (!comic || isGenerating) return;
    if (!hasApiKey) {
      notify('Add a Gemini API key in Settings to generate original AI comics with tool calls.', true);
      return;
    }

    setIsGenerating(true);
    setGenStatus('Designing code characters & Pages 1–5...');
    try {
      const updated = await generateTenPageIssue(comic, (partial, status) => {
        setComic(partial);
        setGenStatus(status);
        if (partial.pages.length > 0) {
          setActivePageIdx(Math.max(0, partial.pages.length - (viewMode === 'spread' ? 2 : 1)));
        }
      });
      setComic(updated);
      setActivePageIdx(0);
      notify(`Issue #1 complete! ${updated.pages.length} pages inked in ${updated.stats.apiCalls} API calls.`);
    } catch (err: any) {
      console.error(err);
      notify(err?.message || 'Generation failed. Try gemini-2.5-flash in Settings.', true);
    } finally {
      setIsGenerating(false);
      setGenStatus('');
    }
  };

  const handleGenerateMore = async (count: number, customPrompt?: string) => {
    if (!comic || isGenerating) return;
    if (!hasApiKey) {
      notify('Add a Gemini API key in Settings to continue generating pages.', true);
      return;
    }

    setIsGenerating(true);
    const startPage = comic.pages.length + 1;
    const endPage = startPage + count - 1;
    setGenStatus(`Drawing Pages ${startPage}–${endPage}...`);

    try {
      let current = comic;
      for (let p = startPage; p <= endPage; p += 5) {
        const chunkEnd = Math.min(p + 4, endPage);
        setGenStatus(`Drawing Pages ${p}–${chunkEnd} in pure code...`);
        current = await generateComicPagesBatch({
          comic: current,
          startPage: p,
          endPage: chunkEnd,
          userDirection: customPrompt,
        });
        setComic(current);
      }
      setPromptInput('');
      setActivePageIdx(Math.max(0, startPage - 1));
      setViewMode(count === 1 ? 'single' : 'spread');
      notify(`Added Pages ${startPage}–${endPage}! Total: ${current.pages.length} pages.`);
    } catch (err: any) {
      console.error(err);
      notify(err?.message || 'Failed to generate continuation pages.', true);
    } finally {
      setIsGenerating(false);
      setGenStatus('');
    }
  };

  const handleExport = () => {
    if (!comic || comic.pages.length === 0) return;
    const blob = exportComicBookPrintHtml(comic);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${comic.title.replace(/\s+/g, '_')}_ComicIssue.html`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Printable HTML Comic Book exported (0 API calls)');
  };

  if (!comic) {
    return (
      <div className="studio-loading">
        <span className="mono-label">Opening Drafting Table...</span>
      </div>
    );
  }

  const meta = getComicStyleMeta(comic.artStyle);
  const hasPages = comic.pages.length > 0;
  const step = viewMode === 'spread' ? 2 : 1;

  // Spread left/right pages
  const leftIdx = viewMode === 'spread' ? Math.floor(activePageIdx / 2) * 2 : activePageIdx;
  const leftPage = comic.pages[leftIdx] || null;
  const rightPage = viewMode === 'spread' ? comic.pages[leftIdx + 1] || null : null;

  return (
    <div className="comic-studio-shell">
      {/* Top Studio Bar */}
      <header className="comic-topbar">
        <div className="flex items-center gap-3" style={{ minWidth: 0 }}>
          <button className="studio-icon-btn" onClick={() => navigate('/dashboard')} title="Back to Library">
            <ArrowLeft size={16} />
          </button>
          <div style={{ minWidth: 0 }}>
            <div className="flex items-center gap-2">
              <span className="comic-topbar-title font-serif">{comic.title}</span>
              <span className="studio-act-pill">
                {hasPages ? `${comic.pages.length} PAGES` : 'BLANK BOOK'}
              </span>
            </div>
            <div className="studio-efficiency-row">
              <span className="mono-tiny">
                {comic.isDemo && comic.stats.apiCalls === 0
                  ? 'SHOWCASE · 0 API CALLS'
                  : `${comic.stats.apiCalls} API CALL${comic.stats.apiCalls === 1 ? '' : 'S'}`}
              </span>
              <span className="sep">·</span>
              <span className="mono-tiny" style={{ color: 'var(--amber)' }}>
                {comic.stats.panelsDrawn} PANELS IN CODE
              </span>
              <span className="sep">·</span>
              <span className="mono-tiny">{meta.name}</span>
            </div>
          </div>
        </div>

        {/* Live Style Switcher */}
        <div className="comic-style-switcher" role="group" aria-label="Switch comic art style live">
          <Palette size={13} style={{ color: 'var(--amber)', marginLeft: 8, marginRight: 2, flexShrink: 0 }} />
          {COMIC_STYLES.map(st => (
            <button
              key={st.id}
              className={comic.artStyle === st.id ? 'is-active' : ''}
              onClick={() => handleStyleChange(st.id)}
              title={st.subtitle}
            >
              {st.id === 'colorful_anime' ? 'Color Anime' : st.id === 'noir_ink' ? 'Noir' : st.name.split(' ')[0]}
            </button>
          ))}
        </div>

        {/* View Modes + Utility Actions */}
        <div className="flex items-center gap-2">
          {hasPages && (
            <div className="studio-view-switcher">
              <button className={viewMode === 'spread' ? 'is-active' : ''} onClick={() => setViewMode('spread')}>
                <BookOpen size={13} /> Spread
              </button>
              <button className={viewMode === 'single' ? 'is-active' : ''} onClick={() => setViewMode('single')}>
                Single
              </button>
              <button className={viewMode === 'grid' ? 'is-active' : ''} onClick={() => setViewMode('grid')}>
                <Grid size={13} /> Pages
              </button>
            </div>
          )}
          <button
            className={`studio-icon-btn ${showCast ? 'is-active' : ''}`}
            onClick={() => setShowCast(c => !c)}
            title="Inspect Code Character Rigs"
          >
            <Users size={15} />
          </button>
          {hasPages && (
            <button className="studio-icon-btn" onClick={handleExport} title="Export Printable HTML Comic">
              <Download size={15} />
            </button>
          )}
        </div>
      </header>

      {/* Main Drafting Table Area */}
      <section className="comic-desk" aria-label="Comic drafting table">
        {/* BLANK COMIC BOOK OPENING SPREAD (0 pages yet) */}
        {!hasPages && (
          <motion.div
            className="comic-spread-wrap"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="comic-book-spread">
              {/* Left Cover Page with User's Title, Idea, and Style */}
              <div
                className="blank-comic-page blank-cover"
                style={{ background: meta.paperBg, color: meta.inkColor, borderColor: meta.inkColor }}
              >
                <div className="draft-crop tl" />
                <div className="draft-crop tr" />
                <div className="draft-crop bl" />
                <div className="draft-crop br" />

                <span className="blank-issue-badge" style={{ background: meta.accent, color: '#FFF' }}>
                  ISSUE #1 · {meta.name.toUpperCase()}
                </span>
                <h1 className="blank-cover-title">{comic.title}</h1>
                <div className="blank-cover-rule" style={{ background: meta.inkColor }} />
                <p className="blank-cover-premise">{comic.premise}</p>
                <div className="blank-cover-footer">
                  <span>10 PAGES · PURE CODE ILLUSTRATION</span>
                </div>
              </div>

              <div className="comic-spine-shadow" />

              {/* Right Blank Drafted Page 01 waiting to be inked */}
              <div
                className="blank-comic-page blank-draft-page"
                style={{ background: meta.paperBg, color: meta.inkColor, borderColor: meta.inkColor }}
              >
                <div className="blank-page-head">
                  <span>{comic.title}</span>
                  <span>PAGE 01 · UNINKED</span>
                </div>
                <div className="blank-panel-blueprint">
                  <div className="bp-cell bp-hero">
                    <span>{isGenerating ? genStatus || 'Inking splash panel…' : 'PANEL 1 · OPENING SPLASH'}</span>
                  </div>
                  <div className="bp-row">
                    <div className="bp-cell"><span>PANEL 2</span></div>
                    <div className="bp-cell"><span>PANEL 3</span></div>
                  </div>
                </div>
                <div className="blank-generate-cta">
                  <button
                    className="btn-amber"
                    style={{ padding: '13px 26px', fontSize: '0.92rem' }}
                    onClick={handleGenerateTenPages}
                    disabled={isGenerating}
                  >
                    <Zap size={16} />
                    {isGenerating ? genStatus || 'Generating 10 Pages…' : 'Generate 10-Page Comic Book'}
                  </button>
                  <p className="blank-cta-hint" style={{ color: meta.inkColor }}>
                    {hasApiKey
                      ? 'Builds all characters & 10 pages live in code using 2 minimal batched AI calls.'
                      : 'Add a free Gemini API key in Settings to ink your book with AI.'}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* LIVE OPEN SPREAD / SINGLE READER */}
        {hasPages && viewMode !== 'grid' && (
          <div className="comic-reader-stage">
            <button
              className="comic-page-nav left"
              onClick={() => setActivePageIdx(i => Math.max(0, i - step))}
              disabled={leftIdx === 0}
              aria-label="Previous page"
            >
              <ChevronLeft size={24} />
            </button>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${leftPage?.id}-${viewMode}`}
                className={`comic-book-spread ${viewMode === 'single' ? 'is-single' : ''}`}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                {leftPage && (
                  <ComicPageRenderer
                    page={leftPage}
                    characters={comic.characters}
                    artStyle={comic.artStyle}
                    bookTitle={comic.title}
                    animateDraw
                  />
                )}
                {viewMode === 'spread' && <div className="comic-spine-shadow" />}
                {viewMode === 'spread' && rightPage && (
                  <ComicPageRenderer
                    page={rightPage}
                    characters={comic.characters}
                    artStyle={comic.artStyle}
                    bookTitle={comic.title}
                    animateDraw
                  />
                )}
                {viewMode === 'spread' && !rightPage && (
                  <div
                    className="blank-comic-page blank-end-page"
                    style={{ background: meta.paperBg, color: meta.inkColor, borderColor: meta.inkColor }}
                  >
                    <span className="mono-tiny" style={{ color: meta.accent }}>
                      END OF CURRENT PAGES ({comic.pages.length})
                    </span>
                    <h2 className="blank-cover-title" style={{ fontSize: '2.1rem' }}>
                      To Be Continued…
                    </h2>
                    <p className="blank-cover-premise" style={{ fontSize: '0.9rem' }}>
                      Generate 5 or 10 more pages below, or prompt a custom scene to add right into the story!
                    </p>
                    <div className="flex gap-2 justify-center flex-wrap" style={{ marginTop: 18 }}>
                      <button
                        className="btn-amber"
                        onClick={() => handleGenerateMore(5)}
                        disabled={isGenerating}
                      >
                        <Plus size={14} /> +5 Pages
                      </button>
                      <button
                        className="btn-ghost"
                        style={{ color: meta.inkColor, borderColor: meta.inkColor }}
                        onClick={() => handleGenerateMore(10)}
                        disabled={isGenerating}
                      >
                        <Plus size={14} /> +10 Pages
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <button
              className="comic-page-nav right"
              onClick={() => setActivePageIdx(i => Math.min(comic.pages.length - 1, i + step))}
              disabled={viewMode === 'spread' ? leftIdx + 2 >= comic.pages.length : leftIdx >= comic.pages.length - 1}
              aria-label="Next page"
            >
              <ChevronRight size={24} />
            </button>
          </div>
        )}

        {/* GRID LIGHT TABLE (ALL PAGES) */}
        {hasPages && viewMode === 'grid' && (
          <div className="comic-light-table">
            {comic.pages.map((p, idx) => (
              <button
                key={p.id}
                className={`comic-thumb-btn ${idx === activePageIdx ? 'is-active' : ''}`}
                onClick={() => {
                  setActivePageIdx(idx);
                  setViewMode('spread');
                }}
              >
                <ComicPageRenderer
                  page={p}
                  characters={comic.characters}
                  artStyle={comic.artStyle}
                  bookTitle={comic.title}
                  compact
                />
                <span className="comic-thumb-label">
                  Page {p.pageNumber} · {p.title}
                </span>
              </button>
            ))}

            <button
              className="comic-thumb-add"
              onClick={() => handleGenerateMore(5)}
              disabled={isGenerating}
            >
              <Plus size={22} />
              <span>Add 5 More Pages</span>
            </button>
          </div>
        )}
      </section>

      {/* Cast Character Rig Inspector Drawer */}
      <AnimatePresence>
        {showCast && (
          <motion.aside
            className="studio-drawer"
            initial={{ x: 340, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 340, opacity: 0 }}
          >
            <div className="drawer-tabs">
              <div className="flex justify-between items-center w-full" style={{ padding: '12px 16px' }}>
                <span className="mono-label" style={{ color: 'var(--amber)' }}>
                  Code Character Rigs ({comic.characters.length})
                </span>
                <button className="studio-icon-btn" onClick={() => setShowCast(false)}>
                  <X size={14} />
                </button>
              </div>
            </div>
            <div className="drawer-scroll flex-col gap-3">
              {comic.characters.length === 0 ? (
                <p className="muted-sm">
                  Characters will appear here once the AI generates your comic book via `define_comic_character`.
                </p>
              ) : (
                comic.characters.map(ch => (
                  <div key={ch.id} className="drawer-cast-card">
                    <div className="flex items-center gap-2" style={{ marginBottom: 4 }}>
                      <span className="stage-pov-dot" style={{ background: ch.accentColor }} />
                      <strong style={{ fontSize: '0.95rem' }}>{ch.name}</strong>
                      <span className="mono-tiny" style={{ marginLeft: 'auto' }}>{ch.hairStyle}</span>
                    </div>
                    <div className="mono-tiny" style={{ color: ch.accentColor, marginBottom: 6 }}>
                      {ch.role || 'Cast'} · {ch.accessory}
                    </div>
                    {ch.description && <p className="muted-sm">{ch.description}</p>}
                  </div>
                ))
              )}

              {comic.memory && (
                <div className="drawer-memory-box">
                  <div className="drawer-section-label">Story Continuity Memory</div>
                  <div className="mono-tiny" style={{ color: 'var(--teal)', marginBottom: 6 }}>
                    {comic.memory.arcStage}
                  </div>
                  <p className="muted-sm">{comic.memory.summary}</p>
                </div>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Live Generation Banner */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div
            className="studio-live-banner"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
          >
            <span className="pulse-amber-dot" />
            <span className="mono-label">{genStatus || 'Drawing Comic Pages in Code...'}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            className={`studio-toast ${toast.isError ? 'is-error' : ''}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Continuation & Prompt Bar */}
      <footer className="studio-bottom-bar">
        {comic.memory?.nextSuggestions && comic.memory.nextSuggestions.length > 0 && !isGenerating && (
          <div className="twist-strip">
            {comic.memory.nextSuggestions.slice(0, 3).map((sug, i) => (
              <button
                key={i}
                className="twist-chip"
                onClick={() => handleGenerateMore(3, sug)}
              >
                <Sparkles size={11} /> {sug}
              </button>
            ))}
          </div>
        )}

        <div className="director-dock">
          {hasPages && (
            <div className="comic-page-counter mono-tiny">
              {viewMode === 'spread'
                ? `${leftIdx + 1}${rightPage ? `–${leftIdx + 2}` : ''} / ${comic.pages.length}`
                : `${leftIdx + 1} / ${comic.pages.length}`}
            </div>
          )}

          <div className="director-prompt-wrap">
            <input
              className="director-input"
              placeholder={
                hasPages
                  ? 'Prompt what happens next (e.g. "Add a dragon attack on the rooftop") to continue...'
                  : 'Or add extra opening direction before generating Pages 1–10...'
              }
              value={promptInput}
              onChange={e => setPromptInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  if (hasPages) handleGenerateMore(3, promptInput);
                  else handleGenerateTenPages();
                }
              }}
            />

            {hasPages ? (
              <>
                <button
                  className="studio-chip"
                  onClick={() => handleGenerateMore(5, promptInput || undefined)}
                  disabled={isGenerating}
                >
                  <Plus size={12} /> +5 Pages
                </button>
                <button
                  className="studio-chip"
                  onClick={() => handleGenerateMore(10, promptInput || undefined)}
                  disabled={isGenerating}
                >
                  <Plus size={12} /> +10
                </button>
                <button
                  className="btn-amber director-send-btn"
                  onClick={() => handleGenerateMore(promptInput.trim() ? 3 : 5, promptInput || undefined)}
                  disabled={isGenerating}
                >
                  <Send size={13} /> Continue
                </button>
              </>
            ) : (
              <button
                className="btn-amber director-send-btn"
                onClick={handleGenerateTenPages}
                disabled={isGenerating}
              >
                <Wand2 size={13} /> Generate 10 Pages
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
