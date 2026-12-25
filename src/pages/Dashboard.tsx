import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookMarked, BookOpen, Film, Play, Plus, Trash2 } from 'lucide-react';
import {
  deleteComic,
  deleteStory,
  getComics,
  getProfile,
  getStories,
  type ComicBook,
  type Story,
} from '../lib/db';
import { ensureShowcaseComic } from '../lib/comicShowcase';
import { getComicStyleMeta } from '../lib/comicTypes';
import { ensureShowcaseStory } from '../lib/showcaseStory';
import ComicPageRenderer from '../components/ComicPageRenderer';

export default function Dashboard() {
  const [comics, setComics] = useState<ComicBook[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [hasKey, setHasKey] = useState(true);
  const navigate = useNavigate();

  const loadData = async () => {
    const [p, s, cb] = await Promise.all([getProfile(), getStories(), getComics()]);
    setHasKey(Boolean(p?.apiKeys?.some(k => k.trim().length > 0)));
    setStories(s.sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt)));
    setComics(cb);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openSampleComic = async () => {
    const id = await ensureShowcaseComic();
    navigate(`/comic/${id}`);
  };

  const openSampleStory = async () => {
    const id = await ensureShowcaseStory();
    navigate(`/story/${id}`);
  };

  const handleDeleteComic = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Delete this comic book?')) {
      await deleteComic(id);
      loadData();
    }
  };

  const handleDeleteStory = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm('Delete this story?')) {
      await deleteStory(id);
      loadData();
    }
  };

  return (
    <div className="page-container">
      <header className="page-header">
        <div>
          <h1 className="font-serif page-title">Library</h1>
          <p className="page-subtitle">Your comic books and animated stories.</p>
        </div>

        <div className="flex gap-2 flex-wrap">
          <button className="btn-ghost" onClick={() => navigate('/config')}>
            <Plus size={14} /> New Story
          </button>
          <button className="btn-amber" onClick={() => navigate('/comic/new')}>
            <Plus size={14} /> New Comic
          </button>
        </div>
      </header>

      {!hasKey && (
        <div className="inline-notice" style={{ marginBottom: 28 }}>
          <span>Add a Gemini API key in Settings to generate new comics and stories.</span>
          <button className="studio-chip is-active" onClick={() => navigate('/profile')}>
            Settings
          </button>
        </div>
      )}

      {/* Comics Shelf */}
      <section>
        <div className="section-heading-row">
          <h2 className="font-serif shelf-heading">Comics</h2>
          <button className="text-link" onClick={openSampleComic}>
            Open sample issue
          </button>
        </div>

        {comics.length === 0 ? (
          <div className="empty-panel">
            <BookMarked size={26} style={{ color: 'var(--amber)' }} />
            <p className="muted-sm" style={{ margin: '12px auto 16px', maxWidth: 340 }}>
              No comic books yet. Start a blank book or read the sample issue.
            </p>
            <div className="flex gap-2 justify-center flex-wrap">
              <button className="btn-amber" onClick={() => navigate('/comic/new')}>
                New Comic
              </button>
              <button className="btn-ghost" onClick={openSampleComic}>
                Read Sample
              </button>
            </div>
          </div>
        ) : (
          <div className="comic-shelf-grid">
            {comics.map(c => {
              const st = getComicStyleMeta(c.artStyle);
              return (
                <div
                  key={c.id}
                  className="comic-shelf-card"
                  onClick={() => navigate(`/comic/${c.id}`)}
                >
                  <div className="comic-shelf-cover">
                    {c.pages[0] ? (
                      <ComicPageRenderer
                        page={c.pages[0]}
                        characters={c.characters}
                        artStyle={c.artStyle}
                        bookTitle={c.title}
                        compact
                      />
                    ) : (
                      <div className="comic-shelf-blank" style={{ background: st.paperBg, color: st.inkColor }}>
                        <span className="font-serif">{c.title}</span>
                      </div>
                    )}
                  </div>
                  <div className="comic-shelf-meta">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="comic-shelf-title">{c.title}</h3>
                      <button
                        className="story-card-delete"
                        onClick={e => handleDeleteComic(e, c.id)}
                        aria-label="Delete comic"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="comic-shelf-sub">
                      <span>{st.name}</span>
                      <span>·</span>
                      <span>{c.pages.length > 0 ? `${c.pages.length} pages` : 'Blank'}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Stories Shelf */}
      <section style={{ marginTop: 48 }}>
        <div className="section-heading-row">
          <h2 className="font-serif shelf-heading">Stories</h2>
          <button className="text-link" onClick={openSampleStory}>
            Open sample story
          </button>
        </div>

        {stories.length === 0 ? (
          <div className="empty-panel">
            <Film size={24} style={{ color: 'var(--muted)' }} />
            <p className="muted-sm" style={{ margin: '10px auto 14px' }}>
              No interactive stories yet.
            </p>
            <button className="btn-ghost" onClick={openSampleStory}>
              <Play size={13} /> Open Sample
            </button>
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
                  <span className="mono-tiny">
                    {s.stats?.beatsGenerated || 0} beats · {s.stats?.apiCalls || 0} calls
                  </span>
                  <button
                    className="story-card-delete"
                    onClick={e => handleDeleteStory(e, s.id)}
                    aria-label="Delete story"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <h3 className="font-serif story-card-title">{s.name}</h3>
                <p className="story-card-premise">{s.startingPoint}</p>
                <div className="story-card-footer">
                  <span className="story-card-open">
                    <BookOpen size={12} /> Open
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
