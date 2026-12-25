import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import ComicPageRenderer from '../components/ComicPageRenderer';
import { ensureShowcaseComic } from '../lib/comicShowcase';
import { ensureShowcaseStory } from '../lib/showcaseStory';
import { getComic } from '../lib/db';
import type { ComicBook } from '../lib/comicTypes';

export default function Landing() {
  const navigate = useNavigate();
  const [featured, setFeatured] = useState<ComicBook | null>(null);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const id = await ensureShowcaseComic();
      const book = await getComic(id);
      if (active && book) setFeatured(book);
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleReadComic = async () => {
    setOpening(true);
    try {
      const id = await ensureShowcaseComic();
      navigate(`/comic/${id}`);
    } finally {
      setOpening(false);
    }
  };

  const handleOpenStory = async () => {
    setOpening(true);
    try {
      const id = await ensureShowcaseStory();
      navigate(`/story/${id}`);
    } finally {
      setOpening(false);
    }
  };

  return (
    <div className="editorial-landing">
      <section className="editorial-hero">
        <div className="editorial-copy">
          <p className="editorial-issue-label">Issue #1 · Featured</p>
          <h1 className="font-serif editorial-title">
            Doraemon and his friends, Fight Naruto!
          </h1>
          <p className="editorial-desc">
            A 10-page crossover comic drawn directly in your browser. Flip through the issue, switch between Color Anime, Manga Ink, Pencil, 3D, Noir, and Watercolor, or create a blank book of your own.
          </p>

          <div className="editorial-actions">
            <button
              className="btn-amber editorial-btn"
              onClick={handleReadComic}
              disabled={opening}
            >
              <BookOpen size={15} /> Read Issue #1
            </button>
            <button
              className="btn-ghost editorial-btn"
              onClick={() => navigate('/comic/new')}
            >
              New Comic <ArrowRight size={15} />
            </button>
          </div>

          <div className="editorial-sublinks">
            <button className="text-link" onClick={() => navigate('/dashboard')}>
              Library
            </button>
            <span className="dot-sep">·</span>
            <button className="text-link" onClick={handleOpenStory}>
              Live Story Canvas
            </button>
            <span className="dot-sep">·</span>
            <button className="text-link" onClick={() => navigate('/profile')}>
              API Settings
            </button>
          </div>
        </div>

        <button
          className="editorial-cover-wrap"
          onClick={handleReadComic}
          aria-label="Read Doraemon and his friends, Fight Naruto!"
        >
          {featured && featured.pages[0] ? (
            <ComicPageRenderer
              page={featured.pages[0]}
              characters={featured.characters}
              artStyle="colorful_anime"
              bookTitle={featured.title}
            />
          ) : (
            <div className="editorial-cover-skeleton" />
          )}
        </button>
      </section>
    </div>
  );
}
