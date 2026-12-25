import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  Grid,
  Plus,
  Send,
  Users,
  X,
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

function isPhoneViewport(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < 860;
}

export default function ComicStudio() {
  const { comicId } = useParams();
  const navigate = useNavigate();

  const [comic, setComic] = useState<ComicBook | null>(null);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [viewMode, setViewMode] = useState<ComicViewMode>(() => (isPhoneViewport() ? 'single' : 'spread'));
  const [activePageIdx, setActivePageIdx] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genStatus, setGenStatus] = useState('');
  const [promptInput, setPromptInput] = useState('');
  const [showCast, setShowCast] = useState(false);
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);
  const touchStartX = useRef<number | null>(null);

  const notify = (text: string, isError = false) => {
    setToast({ text, isError });
    setTimeout(() => setToast(prev => (prev?.text === text ? null : prev)), 3200);
  };

  useEffect(() => {
    const onResize = () => {
      if (isPhoneViewport()) {
        setViewMode(v => (v === 'spread' ? 'single' : v));
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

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
  };

  const handleGenerateTenPages = async () => {
    if (!comic || isGenerating) return;
    if (!hasApiKey) {
      notify('Add a Gemini API key in Settings first.', true);
      return;
    }

    setIsGenerating(true);
    setGenStatus('Drawing pages 1–5…');
    try {
      const updated = await generateTenPageIssue(comic, (partial, status) => {
        setComic(partial);
        setGenStatus(status);
      });
      setComic(updated);
      setActivePageIdx(0);
      notify(`Done — ${updated.pages.length} pages in ${updated.stats.apiCalls} API calls.`);
    } catch (err: any) {
      notify(err?.message || 'Generation failed.', true);
    } finally {
      setIsGenerating(false);
      setGenStatus('');
    }
  };

  const handleGenerateMore = async (count: number, customPrompt?: string) => {
    if (!comic || isGenerating) return;
    if (!hasApiKey) {
      notify('Add a Gemini API key in Settings first.', true);
      return;
    }

    setIsGenerating(true);
    const startPage = comic.pages.length + 1;
    const endPage = startPage + count - 1;
    setGenStatus(`Drawing pages ${startPage}–${endPage}…`);

    try {
      let current = comic;
      for (let p = startPage; p <= endPage; p += 5) {
        const chunkEnd = Math.min(p + 4, endPage);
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
      setViewMode(isPhoneViewport() ? 'single' : count === 1 ? 'single' : 'spread');
      notify(`Added pages ${startPage}–${endPage}.`);
    } catch (err: any) {
      notify(err?.message || 'Could not generate more pages.', true);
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
    a.download = `${comic.title.replace(/\s+/g, '_')}.html`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported HTML comic book.');
  };

  if (!comic) {
    return (
      <div className="studio-loading">
        <span className="mono-label">Loading…</span>
      </div>
    );
  }

  const meta = getComicStyleMeta(comic.artStyle);
  const hasPages = comic.pages.length > 0;
  const step = viewMode === 'spread' ? 2 : 1;
  const leftIdx = viewMode === 'spread' ? Math.floor(activePageIdx / 2) * 2 : activePageIdx;
  const leftPage = comic.pages[leftIdx] || null;
  const rightPage = viewMode === 'spread' ? comic.pages[leftIdx + 1] || null : null;

  const goPrev = () => setActivePageIdx(i => Math.max(0, i - step));
  const goNext = () => setActivePageIdx(i => Math.min(comic.pages.length - 1, i + step));

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || !hasPages || viewMode === 'grid') return;
    const dx = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (dx < -48) goNext();
    else if (dx > 48) goPrev();
  };

  return (
    <div className="comic-studio-shell">
      {/* Compact Top Bar */}
      <header className="comic-topbar">
        <div className="comic-topbar-left">
          <button className="studio-icon-btn" onClick={() => navigate('/dashboard')} aria-label="Library">
            <ArrowLeft size={16} />
          </button>
          <div className="comic-title-wrap">
            <span className="comic-topbar-title font-serif">{comic.title}</span>
            <span className="comic-topbar-meta">
              {hasPages ? `${comic.pages.length} pp` : 'Blank'} · {meta.name}
              {comic.stats.apiCalls > 0 ? ` · ${comic.stats.apiCalls} calls` : ''}
            </span>
          </div>
        </div>

        {/* Live Art Style Switcher (single horizontal scroll row on phones) */}
        <div className="comic-style-switcher" role="group" aria-label="Art style">
          {COMIC_STYLES.map(st => (
            <button
              key={st.id}
              className={comic.artStyle === st.id ? 'is-active' : ''}
              onClick={() => handleStyleChange(st.id)}
              title={st.name}
            >
              {st.shortName}
            </button>
          ))}
        </div>

        {/* View + Tools */}
        <div className="comic-topbar-right">
          {hasPages && (
            <div className="studio-view-switcher comic-view-toggle">
              <button className={viewMode === 'spread' ? 'is-active desktop-only-btn' : 'desktop-only-btn'} onClick={() => setViewMode('spread')} title="Two-page spread">
                <BookOpen size={13} />
              </button>
              <button className={viewMode === 'single' ? 'is-active' : ''} onClick={() => setViewMode('single')} title="Single page">
                1p
              </button>
              <button className={viewMode === 'grid' ? 'is-active' : ''} onClick={() => setViewMode('grid')} title="All pages">
                <Grid size={13} />
              </button>
            </div>
          )}
          <button
            className={`studio-icon-btn ${showCast ? 'is-active' : ''}`}
            onClick={() => setShowCast(c => !c)}
            aria-label="Characters"
          >
            <Users size={15} />
          </button>
          {hasPages && (
            <button className="studio-icon-btn desktop-only-icon" onClick={handleExport} aria-label="Export">
              <Download size={15} />
            </button>
          )}
        </div>
      </header>

      {/* Main Reader / Drafting Desk */}
      <section
        className="comic-desk"
        aria-label="Comic reader"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* Blank Comic Book Opening Spread */}
        {!hasPages && (
          <div className="comic-spread-wrap">
            <div className={`comic-book-spread ${isPhoneViewport() ? 'is-single-blank' : ''}`}>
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
                <button
                  className="btn-amber mobile-blank-cta"
                  onClick={handleGenerateTenPages}
                  disabled={isGenerating}
                >
                  {isGenerating ? genStatus || 'Drawing…' : 'Generate 10 Pages'}
                </button>
              </div>

              <div className="comic-spine-shadow" />

              <div
                className="blank-comic-page blank-draft-page"
                style={{ background: meta.paperBg, color: meta.inkColor, borderColor: meta.inkColor }}
              >
                <div className="blank-page-head">
                  <span>{comic.title}</span>
                  <span>PAGE 01</span>
                </div>
                <div className="blank-panel-blueprint">
                  <div className="bp-cell bp-hero">
                    <span>{isGenerating ? genStatus || 'Drawing…' : 'PANEL 1'}</span>
                  </div>
                  <div className="bp-row">
                    <div className="bp-cell"><span>PANEL 2</span></div>
                    <div className="bp-cell"><span>PANEL 3</span></div>
                  </div>
                </div>
                <div className="blank-generate-cta">
                  <button
                    className="btn-amber"
                    onClick={handleGenerateTenPages}
                    disabled={isGenerating}
                  >
                    {isGenerating ? genStatus || 'Drawing…' : 'Generate 10 Pages'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Open Spread / Single Page Reader */}
        {hasPages && viewMode !== 'grid' && (
          <div className="comic-reader-stage">
            <button
              className="comic-page-nav left"
              onClick={goPrev}
              disabled={leftIdx === 0}
              aria-label="Previous page"
            >
              <ChevronLeft size={22} />
            </button>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${leftPage?.id}-${viewMode}`}
                className={`comic-book-spread ${viewMode === 'single' ? 'is-single' : ''}`}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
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
                    <h2 className="blank-cover-title" style={{ fontSize: '2rem' }}>
                      To Be Continued
                    </h2>
                    <div className="flex gap-2 justify-center flex-wrap" style={{ marginTop: 14 }}>
                      <button className="btn-amber" onClick={() => handleGenerateMore(5)} disabled={isGenerating}>
                        +5 Pages
                      </button>
                      <button
                        className="btn-ghost"
                        style={{ color: meta.inkColor, borderColor: meta.inkColor }}
                        onClick={() => handleGenerateMore(10)}
                        disabled={isGenerating}
                      >
                        +10 Pages
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <button
              className="comic-page-nav right"
              onClick={goNext}
              disabled={viewMode === 'spread' ? leftIdx + 2 >= comic.pages.length : leftIdx >= comic.pages.length - 1}
              aria-label="Next page"
            >
              <ChevronRight size={22} />
            </button>
          </div>
        )}

        {/* All Pages Grid */}
        {hasPages && viewMode === 'grid' && (
          <div className="comic-light-table">
            {comic.pages.map((p, idx) => (
              <button
                key={p.id}
                className={`comic-thumb-btn ${idx === activePageIdx ? 'is-active' : ''}`}
                onClick={() => {
                  setActivePageIdx(idx);
                  setViewMode(isPhoneViewport() ? 'single' : 'spread');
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
                  {String(p.pageNumber).padStart(2, '0')} · {p.title}
                </span>
              </button>
            ))}

            <button
              className="comic-thumb-add"
              onClick={() => handleGenerateMore(5)}
              disabled={isGenerating}
            >
              <Plus size={20} />
              <span>+5 Pages</span>
            </button>
          </div>
        )}
      </section>

      {/* Cast Drawer */}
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
                  Cast ({comic.characters.length})
                </span>
                <button className="studio-icon-btn" onClick={() => setShowCast(false)}>
                  <X size={14} />
                </button>
              </div>
            </div>
            <div className="drawer-scroll flex-col gap-3">
              {comic.characters.map(ch => (
                <div key={ch.id} className="drawer-cast-card">
                  <div className="flex items-center gap-2" style={{ marginBottom: 4 }}>
                    <span className="stage-pov-dot" style={{ background: ch.accentColor }} />
                    <strong style={{ fontSize: '0.92rem' }}>{ch.name}</strong>
                    <span className="mono-tiny" style={{ marginLeft: 'auto' }}>{ch.role}</span>
                  </div>
                  {ch.description && <p className="muted-sm">{ch.description}</p>}
                </div>
              ))}
              {comic.memory && (
                <div className="drawer-memory-box">
                  <div className="drawer-section-label">Story so far</div>
                  <p className="muted-sm">{comic.memory.summary}</p>
                </div>
              )}
              {hasPages && (
                <button className="btn-ghost w-full" onClick={handleExport}>
                  <Download size={14} /> Export HTML
                </button>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Status & Toast */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div className="studio-live-banner" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <span className="pulse-amber-dot" />
            <span className="mono-label">{genStatus || 'Drawing…'}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div className={`studio-toast ${toast.isError ? 'is-error' : ''}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}>
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Mobile-First Reader & Continuation Dock */}
      <footer className="comic-bottom-dock">
        {comic.memory?.nextSuggestions && comic.memory.nextSuggestions.length > 0 && !isGenerating && (
          <div className="comic-next-chips">
            {comic.memory.nextSuggestions.slice(0, 3).map((sug, i) => (
              <button key={i} className="twist-chip" onClick={() => handleGenerateMore(3, sug)}>
                {sug}
              </button>
            ))}
          </div>
        )}

        <div className="comic-dock-bar">
          {hasPages && (
            <div className="comic-pager">
              <button className="studio-icon-btn" onClick={goPrev} disabled={leftIdx === 0} aria-label="Previous">
                <ChevronLeft size={16} />
              </button>
              <span className="comic-page-counter-clean">
                {viewMode === 'spread'
                  ? `${leftIdx + 1}${rightPage ? `–${leftIdx + 2}` : ''} / ${comic.pages.length}`
                  : `${leftIdx + 1} / ${comic.pages.length}`}
              </span>
              <button
                className="studio-icon-btn"
                onClick={goNext}
                disabled={viewMode === 'spread' ? leftIdx + 2 >= comic.pages.length : leftIdx >= comic.pages.length - 1}
                aria-label="Next"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}

          <div className="comic-prompt-row">
            <input
              className="director-input"
              placeholder={hasPages ? 'Add next scene or twist…' : 'Optional note for page 1…'}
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
              <button
                className="btn-amber comic-action-btn"
                onClick={() => handleGenerateMore(promptInput.trim() ? 3 : 5, promptInput || undefined)}
                disabled={isGenerating}
              >
                <Send size={13} /> <span>{promptInput.trim() ? 'Add' : '+5 pp'}</span>
              </button>
            ) : (
              <button className="btn-amber comic-action-btn" onClick={handleGenerateTenPages} disabled={isGenerating}>
                <span>Generate 10 pp</span>
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
