import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookMarked, BookOpen, Film, Play, Sparkles, Trash2, Wand2, Zap } from 'lucide-react';
import {
  deleteComic,
  deleteStory,
  getCharacters,
  getComics,
  getProfile,
  getStories,
  type Character,
  type ComicBook,
  type Profile,
  type Story,
} from '../lib/db';
import { ensureShowcaseComic } from '../lib/comicShowcase';
import { getComicStyleMeta } from '../lib/comicTypes';
import { ensureShowcaseStory } from '../lib/showcaseStory';

export default function Dashboard() {
  const [profile, setProfile] = useState<Profile>({ id: 'default', name: '', apiKeys: ['', ''] });
  const [characters, setCharacters] = useState<Character[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [comics, setComics] = useState<ComicBook[]>([]);
  const [loadingShowcase, setLoadingShowcase] = useState(false);
  const navigate = useNavigate();

  const loadData = async () => {
    const [p, c, s, cb] = await Promise.all([
      getProfile(),
      getCharacters(),
      getStories(),
      getComics(),
    ]);
    if (p) setProfile(p);
    setCharacters(c);
    setStories(s.sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt)));
    setComics(cb);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenShowcase = async () => {
    setLoadingShowcase(true);
    try {
      const id = await ensureShowcaseStory();
      navigate(`/story/${id}`);
    } finally {
      setLoadingShowcase(false);
    }
  };

  const handleOpenComicShowcase = async () => {
    setLoadingShowcase(true);
    try {
      const id = await ensureShowcaseComic();
      navigate(`/comic/${id}`);
    } finally {
      setLoadingShowcase(false);
    }
  };

  const handleDeleteStory = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Remove this story canvas and its scenes?')) {
      await deleteStory(id);
      loadData();
    }
  };

  const handleDeleteComic = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Remove this comic book?')) {
      await deleteComic(id);
      loadData();
    }
  };

  const hasKey = profile.apiKeys.some(k => k.trim().length > 0);
  const totalPages = comics.reduce((sum, c) => sum + c.pages.length, 0);
  const totalCalls =
    stories.reduce((sum, s) => sum + (s.stats?.apiCalls || 0), 0) +
    comics.reduce((sum, c) => sum + (c.stats?.apiCalls || 0), 0);
  const totalBeats = stories.reduce((sum, s) => sum + (s.stats?.beatsGenerated || 0), 0);
  const totalTools =
    stories.reduce((sum, s) => sum + (s.stats?.toolCalls || 0), 0) +
    comics.reduce((sum, c) => sum + (c.stats?.toolCalls || 0), 0);

  return (
    <motion.div
      className="page-container"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <header className="page-header">
        <div>
          <p className="mono-label" style={{ color: 'var(--amber)', marginBottom: 6 }}>
            Screening Room & Comic Desk
          </p>
          <h1 className="font-serif page-title">
            {profile.name ? `Welcome back, ${profile.name}` : 'Welcome, Director'}
          </h1>
          <p className="page-subtitle">
            Build pure-code 10-page comic books or live animated multi-POV canvases from one unified AI.
          </p>
        </div>

        <div className="flex gap-3 flex-wrap">
          <button className="btn-ghost" onClick={handleOpenComicShowcase} disabled={loadingShowcase}>
            <Sparkles size={15} /> 10-Page Comic Demo
          </button>
          <button className="btn-amber" onClick={() => navigate('/comic/new')}>
            <BookMarked size={15} /> New Comic Book
          </button>
        </div>
      </header>

      {/* Studio Telemetry */}
      <div className="studio-metrics-bar">
        <div className="metric-item">
          <span className="metric-val">{comics.length}</span>
          <span className="mono-tiny">Comic Books</span>
        </div>
        <div className="metric-divider" />
        <div className="metric-item">
          <span className="metric-val">{totalPages}</span>
          <span className="mono-tiny">Comic Pages</span>
        </div>
        <div className="metric-divider" />
        <div className="metric-item">
          <span className="metric-val">{stories.length}</span>
          <span className="mono-tiny">Live Canvases</span>
        </div>
        <div className="metric-divider" />
        <div className="metric-item">
          <span className="metric-val">{totalBeats}</span>
          <span className="mono-tiny">Beats</span>
        </div>
        <div className="metric-divider" />
        <div className="metric-item">
          <span className="metric-val" style={{ color: 'var(--amber)' }}>{totalTools}</span>
          <span className="mono-tiny">Tool Calls</span>
        </div>
        <div className="metric-divider" />
        <div className="metric-item">
          <span className="metric-val" style={{ color: 'var(--sage)' }}>{totalCalls}</span>
          <span className="mono-tiny">API Calls</span>
        </div>
      </div>

      {!hasKey && (
        <div className="inline-notice">
          <Zap size={15} style={{ color: 'var(--amber)', flexShrink: 0 }} />
          <span>
            No Gemini API key configured yet. Explore the 10-page <strong>Skyline Zero</strong> comic book and <strong>Glass Nocturne</strong> live canvas in 0 API calls, or add your key in Settings to generate original issues.
          </span>
          <button className="studio-chip is-active" onClick={() => navigate('/profile')}>
            Add Key
          </button>
        </div>
      )}

      {/* COMIC BOOKS SHELF */}
      <section style={{ marginTop: '2.5rem' }}>
        <div className="section-heading-row">
          <h2 className="font-serif" style={{ fontSize: '1.85rem', fontWeight: 400, margin: 0 }}>
            Your Comic Books
          </h2>
          <div className="flex gap-2">
            <button className="studio-chip" onClick={handleOpenComicShowcase}>
              <Sparkles size={12} /> Showcase (10 Pages)
            </button>
            <button className="studio-chip is-active" onClick={() => navigate('/comic/new')}>
              <BookMarked size={12} /> Blank Comic
            </button>
          </div>
        </div>

        {comics.length === 0 ? (
          <div className="empty-panel">
            <BookMarked size={32} style={{ color: 'var(--amber)', opacity: 0.75 }} />
            <h3 className="font-serif" style={{ fontSize: '1.7rem', fontWeight: 400, margin: '0.75rem 0 0.4rem' }}>
              Start your first comic issue.
            </h3>
            <p className="muted-sm" style={{ maxWidth: 460, margin: '0 auto 1.5rem' }}>
              Create a blank comic book in Pencil, 3D, Anime, or Colorful Anime style — or explore our 10-page hand-coded showcase live across all 6 styles!
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <button className="btn-amber" onClick={() => navigate('/comic/new')}>
                <BookMarked size={14} /> Create Blank Comic
              </button>
              <button className="btn-ghost" onClick={handleOpenComicShowcase}>
                <Play size={14} /> Read 10-Page Showcase
              </button>
            </div>
          </div>
        ) : (
          <div className="story-library-grid">
            {comics.map(c => {
              const st = getComicStyleMeta(c.artStyle);
              return (
                <div
                  key={c.id}
                  className="story-card"
                  onClick={() => navigate(`/comic/${c.id}`)}
                >
                  <div
                    className="comic-card-stripe"
                    style={{ background: st.previewGradient }}
                  />
                  <div className="story-card-top">
                    <span className="mono-tiny" style={{ color: c.isDemo ? 'var(--teal)' : 'var(--amber)' }}>
                      {st.name} · {c.pages.length > 0 ? `${c.pages.length} PAGES` : 'BLANK'}
                    </span>
                    <button
                      className="story-card-delete"
                      onClick={e => handleDeleteComic(e, c.id)}
                      title="Delete comic"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <h3 className="font-serif story-card-title">{c.title}</h3>
                  <p className="story-card-premise">{c.premise}</p>

                  <div className="story-card-footer">
                    <span className="mono-tiny">
                      {c.stats.panelsDrawn} panels · {c.stats.apiCalls} API calls
                    </span>
                    <span className="story-card-open">
                      <BookOpen size={12} /> Open Book
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* LIVE STORY CANVASES SHELF */}
      <section style={{ marginTop: '3rem' }}>
        <div className="section-heading-row">
          <h2 className="font-serif" style={{ fontSize: '1.85rem', fontWeight: 400, margin: 0 }}>
            Live Story Canvases
          </h2>
          <div className="flex gap-2">
            <button className="studio-chip" onClick={handleOpenShowcase}>
              <Film size={12} /> Live Demo
            </button>
            <button className="studio-chip" onClick={() => navigate('/config')}>
              <Wand2 size={12} /> New Canvas
            </button>
            <button className="studio-chip" onClick={() => navigate('/vault')}>
              <BookOpen size={12} /> Cast ({characters.length})
            </button>
          </div>
        </div>

        {stories.length === 0 ? (
          <div className="empty-panel">
            <Film size={28} style={{ color: 'var(--amber)', opacity: 0.7 }} />
            <p className="muted-sm" style={{ marginTop: 10, marginBottom: 14 }}>
              No animated canvas stories yet. Open the Glass Nocturne showcase or configure a new stage.
            </p>
            <div className="flex gap-3 justify-center flex-wrap">
              <button className="btn-ghost" onClick={handleOpenShowcase}>
                <Play size={14} /> Live Canvas Showcase
              </button>
              <button className="btn-ghost" onClick={() => navigate('/config')}>
                Configure New Stage
              </button>
            </div>
          </div>
        ) : (
          <div className="story-library-grid">
            {stories.map(s => (
              <div
                key={s.id}
                className="story-card"
                onClick={() => navigate(`/story/${s.id}`)}
              >
                <div className="story-card-top">
                  <span className="mono-tiny" style={{ color: s.isDemo ? 'var(--teal)' : 'var(--amber)' }}>
                    {s.isDemo && (s.stats?.apiCalls || 0) === 0
                      ? 'SHOWCASE · 0 API CALLS'
                      : `${s.stats?.apiCalls || 0} API CALL${(s.stats?.apiCalls || 0) === 1 ? '' : 'S'}`}
                  </span>
                  <button
                    className="story-card-delete"
                    onClick={e => handleDeleteStory(e, s.id)}
                    title="Delete story"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <h3 className="font-serif story-card-title">{s.name}</h3>
                <p className="story-card-premise">{s.startingPoint}</p>

                <div className="story-card-footer">
                  <span className="mono-tiny">
                    {s.stats?.beatsGenerated || 0} beats · {s.stats?.toolCalls || 0} tools
                  </span>
                  <span className="story-card-open">
                    <Play size={12} /> Open Stage
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </motion.div>
  );
}
