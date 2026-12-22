import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BookMarked, Layers, Play, Sparkles, Zap } from 'lucide-react';
import LiveCanvas from '../components/LiveCanvas';
import { ensureShowcaseComic } from '../lib/comicShowcase';
import { ensureShowcaseStory } from '../lib/showcaseStory';
import type { StageScene } from '../lib/types';

const HERO_SCENE: StageScene = {
  id: 'landing-hero-scene',
  title: 'Glass Nocturne',
  actNumber: 1,
  weather: 'rain',
  weatherIntensity: 0.65,
  lighting: 'tungsten',
  cameraMotion: 'slow_zoom_in',
  transition: 'fade',
  palette: {
    skyTop: '#06080E',
    skyBottom: '#151E2B',
    ambient: '#293B4E',
    accent: '#D8A96B',
    ground: '#080A0F',
    text: '#F4EEE2',
  },
  elements: [
    {
      id: 'hero-moon',
      type: 'sun_moon',
      layer: 'bg',
      x: 780,
      y: 230,
      radius: 70,
      fill: '#EED1A2',
      stroke: '#D8A96B',
      opacity: 0.72,
      glow: 32,
      animation: 'breathe',
      animDuration: 6,
    },
    {
      id: 'hero-city',
      type: 'silhouette_city',
      layer: 'bg',
      x: 500,
      y: 675,
      width: 1120,
      height: 225,
      fill: '#0C121B',
      stroke: '#2D3F52',
      strokeWidth: 0.9,
      opacity: 0.9,
      animation: 'fade_in',
      animDuration: 2,
      seed: 19,
    },
    {
      id: 'hero-arch',
      type: 'path',
      layer: 'mid',
      x: 500,
      y: 520,
      d: 'M -20 725 Q 500 310 1020 725 M 95 725 Q 500 390 905 725',
      fill: 'none',
      stroke: '#D8A96B',
      strokeWidth: 1.8,
      opacity: 0.42,
      glow: 12,
      animation: 'draw_in',
      animDuration: 3.8,
    },
    {
      id: 'hero-lamp',
      type: 'spotlight',
      layer: 'mid',
      x: 250,
      y: 250,
      width: 240,
      height: 520,
      fill: '#D8A96B',
      opacity: 0.2,
      animation: 'flicker',
      animDuration: 6,
    },
    {
      id: 'hero-water',
      type: 'water_reflection',
      layer: 'mid',
      x: 500,
      y: 800,
      width: 1100,
      height: 200,
      fill: '#101B27',
      stroke: '#D8A96B',
      opacity: 0.42,
      animation: 'wave',
      animDuration: 5,
    },
  ],
  characters: [
    {
      characterId: 'hero-a',
      x: 315,
      y: 725,
      scale: 0.98,
      facing: 'right',
      pose: 'standing',
      emotion: 'melancholy',
      auraColor: '#D8A96B',
      label: 'Kaelen',
    },
    {
      characterId: 'hero-b',
      x: 695,
      y: 725,
      scale: 0.96,
      facing: 'left',
      pose: 'confronting',
      emotion: 'determined',
      auraColor: '#7EC4CF',
      label: 'Lyra',
    },
  ],
  fxClips: [
    {
      id: 'hero-ripples',
      type: 'rain_ripples',
      color: '#9BC3D1',
      x: 500,
      y: 770,
      durationMs: 6000,
      loop: true,
    },
  ],
  createdAt: Date.now(),
};

export default function Landing() {
  const navigate = useNavigate();
  const [openingDemo, setOpeningDemo] = useState(false);

  const handleOpenShowcase = async () => {
    setOpeningDemo(true);
    try {
      const id = await ensureShowcaseStory();
      navigate(`/story/${id}`);
    } finally {
      setOpeningDemo(false);
    }
  };

  const handleOpenComicShowcase = async () => {
    setOpeningDemo(true);
    try {
      const id = await ensureShowcaseComic();
      navigate(`/comic/${id}`);
    } finally {
      setOpeningDemo(false);
    }
  };

  return (
    <div className="landing-page">
      {/* Full-bleed Live Animated Canvas Hero */}
      <section className="landing-hero">
        <div className="landing-hero-canvas">
          <LiveCanvas scene={HERO_SCENE} characters={{}} activeCharacterId="hero-a" />
        </div>

        <div className="landing-hero-overlay">
          <motion.div
            className="landing-hero-copy"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="mono-label landing-kicker">
              Single-AI Tool Calling · Pure-Code Comic & Live Canvas Studio
            </p>
            <h1 className="font-serif landing-headline">
              Direct living stories<br />in a single call.
            </h1>
            <p className="landing-subhead">
              Open a blank comic book or live animated stage. One unified AI builds every
              character and scene in pure code, draws 10 pages live, and voices every POV
              without burning API quota.
            </p>

            <div className="landing-actions">
              <button
                className="btn-amber landing-cta"
                onClick={handleOpenComicShowcase}
                disabled={openingDemo}
              >
                <BookMarked size={16} />
                {openingDemo ? 'Opening Comic...' : '10-Page Comic Showcase (0 Calls)'}
              </button>
              <button
                className="btn-ghost landing-cta"
                onClick={handleOpenShowcase}
                disabled={openingDemo}
              >
                <Play size={15} /> Live Canvas Showcase
              </button>
              <button
                className="btn-ghost landing-cta"
                onClick={() => navigate('/comic/new')}
              >
                Create Blank Comic <ArrowRight size={15} />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Editorial Craft Strip */}
      <section className="landing-pillars">
        <div className="landing-pillar">
          <span className="pillar-index mono-label">01</span>
          <div className="pillar-icon"><Zap size={18} /></div>
          <h2 className="font-serif">1 AI · All POVs</h2>
          <p>
            Replaces noisy multi-agent ping-pong with one Gemini model executing
            batched parallel tool calls — generating an entire Act or 3-Act story
            in 1–3 API calls instead of 25+.
          </p>
        </div>

        <div className="landing-pillar">
          <span className="pillar-index mono-label">02</span>
          <div className="pillar-icon"><Sparkles size={18} /></div>
          <h2 className="font-serif">Agents That Draw</h2>
          <p>
            Real tool calls paint sky gradients, rain, snow, embers, self-drawing
            SVG paths, silhouettes, spotlights, animated actors, and kinetic FX
            clips at 60fps.
          </p>
        </div>

        <div className="landing-pillar">
          <span className="pillar-index mono-label">03</span>
          <div className="pillar-icon"><Layers size={18} /></div>
          <h2 className="font-serif">Stage · Map · Script</h2>
          <p>
            Watch your story play like a film, arrange beats across an infinite
            pan-and-zoom storyboard map, sketch with a glowing brush, and export
            a standalone HTML5 Canvas Film in 0 calls.
          </p>
        </div>
      </section>
    </div>
  );
}
