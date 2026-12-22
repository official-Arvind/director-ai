import { useId } from 'react';
import { motion } from 'framer-motion';
import {
  getComicStyleMeta,
  type ComicArtStyle,
  type ComicCharacterRig,
  type ComicDialogue,
  type ComicExpression,
  type ComicPage,
  type ComicPanel,
  type ComicPanelCharacter,
  type ComicPanelLayout,
  type ComicSceneElement,
} from '../lib/comicTypes';

interface ComicPageRendererProps {
  page: ComicPage;
  characters: ComicCharacterRig[];
  artStyle: ComicArtStyle;
  bookTitle?: string;
  compact?: boolean;
  animateDraw?: boolean;
}

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function toGray(hex: string, tint: 'cool' | 'warm' = 'warm'): string {
  const m = hex.replace('#', '');
  const full = m.length === 3 ? m.split('').map(c => c + c).join('') : m;
  const r = parseInt(full.slice(0, 2), 16) || 120;
  const g = parseInt(full.slice(2, 4), 16) || 120;
  const b = parseInt(full.slice(4, 6), 16) || 120;
  const lum = Math.round(r * 0.299 + g * 0.587 + b * 0.114);
  if (tint === 'cool') {
    const v = Math.max(18, Math.min(246, lum));
    return `rgb(${Math.round(v * 0.96)}, ${Math.round(v * 0.98)}, ${v})`;
  }
  const v = Math.max(38, Math.min(244, Math.round(lum * 0.94 + 14)));
  return `rgb(${Math.min(250, v + 8)}, ${v}, ${Math.max(24, v - 14)})`;
}

function adaptColor(hex: string | undefined, style: ComicArtStyle, fallback: string): string {
  const c = hex && hex.startsWith('#') ? hex : fallback;
  if (style === 'anime') return toGray(c, 'cool');
  if (style === 'pencil') return toGray(c, 'warm');
  if (style === 'noir_ink') {
    const m = c.replace('#', '');
    const full = m.length === 3 ? m.split('').map(ch => ch + ch).join('') : m;
    const r = parseInt(full.slice(0, 2), 16) || 0;
    const g = parseInt(full.slice(2, 4), 16) || 0;
    const b = parseInt(full.slice(4, 6), 16) || 0;
    const lum = r * 0.299 + g * 0.587 + b * 0.114;
    // Keep warm amber/crimson hues as dramatic spot color!
    if (r > g + 35 && r > 140) return '#D89B54';
    return lum > 155 ? '#EAE4D8' : lum > 80 ? '#3A3D45' : '#0E0F13';
  }
  return c;
}

/**
 * Computes exact panel bounding boxes (percent CSS grid areas) for every comic layout.
 */
function getLayoutClass(layout: ComicPanelLayout): string {
  switch (layout) {
    case 'splash':
      return 'cp-layout-splash';
    case 'two_panel':
      return 'cp-layout-two';
    case 'three_panel_stack':
      return 'cp-layout-three-stack';
    case 'three_panel_hero':
      return 'cp-layout-three-hero';
    case 'four_grid':
      return 'cp-layout-four';
    case 'manga_dynamic':
      return 'cp-layout-manga';
    case 'five_action':
      return 'cp-layout-five';
    case 'diagonal_split':
      return 'cp-layout-diagonal';
    default:
      return 'cp-layout-three-hero';
  }
}

function renderSceneElement(
  el: ComicSceneElement,
  idx: number,
  style: ComicArtStyle,
  ink: string,
  accent: string
) {
  const sw = style === 'pencil' ? 2.2 : style === 'noir_ink' ? 3 : style === 'watercolor' ? 1.4 : 2.6;
  const fill = el.fill ? adaptColor(el.fill, style, accent) : 'none';
  const stroke = el.stroke ? adaptColor(el.stroke, style, ink) : ink;
  const x = el.x ?? 500;
  const y = el.y ?? 500;
  const w = el.width ?? 400;
  const h = el.height ?? 300;
  const op = el.opacity ?? (style === 'watercolor' ? 0.72 : 1);

  switch (el.type) {
    case 'path':
      return el.d ? (
        <path
          key={idx}
          d={el.d}
          fill={fill}
          stroke={stroke}
          strokeWidth={el.strokeWidth ?? sw}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={op}
        />
      ) : null;

    case 'rect':
      return (
        <rect
          key={idx}
          x={x - w / 2}
          y={y - h / 2}
          width={w}
          height={h}
          rx={style === '3d' ? 8 : 2}
          fill={fill}
          stroke={stroke}
          strokeWidth={el.strokeWidth ?? sw}
          opacity={op}
        />
      );

    case 'circle':
      return (
        <circle
          key={idx}
          cx={x}
          cy={y}
          r={el.radius ?? 70}
          fill={fill}
          stroke={stroke}
          strokeWidth={el.strokeWidth ?? sw}
          opacity={op}
        />
      );

    case 'ellipse':
      return (
        <ellipse
          key={idx}
          cx={x}
          cy={y}
          rx={w / 2}
          ry={h / 2}
          fill={fill}
          stroke={stroke}
          strokeWidth={el.strokeWidth ?? sw}
          opacity={op}
        />
      );

    case 'polygon':
      return el.points ? (
        <polygon
          key={idx}
          points={el.points}
          fill={fill}
          stroke={stroke}
          strokeWidth={el.strokeWidth ?? sw}
          strokeLinejoin="round"
          opacity={op}
        />
      ) : null;

    case 'line':
      return (
        <line
          key={idx}
          x1={x}
          y1={y}
          x2={el.x2 ?? x + 220}
          y2={el.y2 ?? y}
          stroke={stroke}
          strokeWidth={el.strokeWidth ?? sw}
          strokeLinecap="round"
          opacity={op}
        />
      );

    case 'moon_sun': {
      const r = el.radius ?? 95;
      const orbColor = style === 'noir_ink' ? '#D89B54' : fill !== 'none' ? fill : '#FFE5A8';
      return (
        <g key={idx} opacity={op}>
          <circle cx={x} cy={y} r={r * 1.9} fill={orbColor} opacity={0.18} />
          <circle cx={x} cy={y} r={r * 1.38} fill={orbColor} opacity={0.28} />
          <circle
            cx={x}
            cy={y}
            r={r}
            fill={orbColor}
            stroke={style === 'pencil' || style === 'anime' ? ink : 'none'}
            strokeWidth={style === 'pencil' ? 2 : 1.5}
          />
          {style === '3d' && (
            <ellipse cx={x - r * 0.28} cy={y - r * 0.28} rx={r * 0.34} ry={r * 0.22} fill="#FFFFFF" opacity={0.42} />
          )}
        </g>
      );
    }

    case 'city': {
      const rand = seededRandom(el.seed ?? 42 + idx);
      const startX = x - w / 2;
      const baseY = y + h * 0.45;
      const buildings: React.ReactNode[] = [];
      let cx = startX;
      let bi = 0;
      const bFill = el.fill ? adaptColor(el.fill, style, '#1E2738') : adaptColor('#1F2A3E', style, ink);
      while (cx < x + w / 2) {
        const bw = 44 + rand() * 88;
        const bh = 80 + rand() * h * 0.92;
        const ty = baseY - bh;
        buildings.push(
          <g key={bi}>
            <rect
              x={cx}
              y={ty}
              width={bw}
              height={bh + 240}
              fill={bFill}
              stroke={ink}
              strokeWidth={style === 'pencil' ? 2 : 2.2}
            />
            {/* Roofline bevel for 3D / colorful anime */}
            {(style === 'colorful_anime' || style === '3d') && (
              <rect x={cx + 3} y={ty + 3} width={bw - 6} height={10} fill="#FFFFFF" opacity={0.14} />
            )}
            {/* Lit windows */}
            {Array.from({ length: Math.min(4, Math.floor(bh / 55)) }).map((_, wi) =>
              rand() > 0.35 ? (
                <rect
                  key={wi}
                  x={cx + 10 + (wi % 2) * (bw * 0.42)}
                  y={ty + 24 + wi * 38}
                  width={Math.max(8, bw * 0.22)}
                  height={16}
                  fill={style === 'anime' ? '#FFFFFF' : accent}
                  opacity={style === 'pencil' ? 0.25 : 0.65}
                />
              ) : null
            )}
          </g>
        );
        cx += bw + (rand() > 0.7 ? 12 : -4);
        bi++;
      }
      return <g key={idx} opacity={op}>{buildings}</g>;
    }

    case 'mountains': {
      const rand = seededRandom(el.seed ?? 17 + idx);
      const startX = x - w / 2;
      const baseY = y + h * 0.45;
      const segs = 7;
      let d = `M ${startX} ${baseY + 260} L ${startX} ${baseY - h * 0.25}`;
      let shade = '';
      for (let i = 1; i <= segs; i++) {
        const px = startX + (w / segs) * i;
        const peakH = (i % 2 === 1 ? 0.75 + rand() * 0.35 : 0.25 + rand() * 0.22) * h;
        const py = baseY - peakH;
        d += ` L ${px.toFixed(0)} ${py.toFixed(0)}`;
        if (i % 2 === 1) {
          shade += ` M ${px.toFixed(0)} ${py.toFixed(0)} L ${(px + 45).toFixed(0)} ${(baseY + 40).toFixed(0)} L ${(px - 18).toFixed(0)} ${(baseY + 40).toFixed(0)} Z`;
        }
      }
      d += ` L ${x + w / 2} ${baseY + 260} Z`;
      const mFill = el.fill ? adaptColor(el.fill, style, '#2C3D52') : adaptColor('#2C3D52', style, '#404040');
      return (
        <g key={idx} opacity={op}>
          <path d={d} fill={mFill} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
          <path d={shade} fill={ink} opacity={style === 'pencil' ? 0.16 : 0.22} />
        </g>
      );
    }

    case 'bridge': {
      const bFill = adaptColor(el.fill || '#3A4556', style, ink);
      return (
        <g key={idx} opacity={op}>
          <path
            d={`M ${x - w / 2} ${y} Q ${x} ${y - h * 0.62} ${x + w / 2} ${y}`}
            fill="none"
            stroke={ink}
            strokeWidth={6}
          />
          <path
            d={`M ${x - w / 2} ${y} Q ${x} ${y - h * 0.62} ${x + w / 2} ${y}`}
            fill="none"
            stroke={accent}
            strokeWidth={2.5}
          />
          <rect x={x - w / 2} y={y} width={w} height={26} fill={bFill} stroke={ink} strokeWidth={3} />
          {[-0.36, -0.18, 0, 0.18, 0.36].map(f => (
            <line
              key={f}
              x1={x + w * f}
              y1={y - h * 0.3 * (1 - Math.abs(f) * 1.4)}
              x2={x + w * f}
              y2={y}
              stroke={ink}
              strokeWidth={3}
            />
          ))}
        </g>
      );
    }

    case 'rooftop': {
      const rFill = adaptColor(el.fill || '#232836', style, '#303030');
      return (
        <g key={idx} opacity={op}>
          <rect x={-40} y={y} width={1080} height={1080 - y} fill={rFill} stroke={ink} strokeWidth={4} />
          {/* Safety railing */}
          <line x1={-20} y1={y - 72} x2={1020} y2={y - 72} stroke={ink} strokeWidth={5} />
          <line x1={-20} y1={y - 36} x2={1020} y2={y - 36} stroke={ink} strokeWidth={2.5} />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1={i * 92} y1={y - 72} x2={i * 92} y2={y} stroke={ink} strokeWidth={4} />
          ))}
          {/* Perspective roof tile lines */}
          {[-200, 100, 380, 620, 900, 1200].map((tx, i) => (
            <line key={i} x1={500} y1={y} x2={tx} y2={1020} stroke={ink} strokeWidth={1.6} opacity={0.3} />
          ))}
        </g>
      );
    }

    case 'portal': {
      const r = el.radius ?? 190;
      const pColor = adaptColor(el.fill || accent, style, accent);
      return (
        <g key={idx} opacity={op}>
          <circle cx={x} cy={y} r={r * 1.42} fill={pColor} opacity={0.22} />
          <circle cx={x} cy={y} r={r} fill="#0E1220" stroke={pColor} strokeWidth={10} />
          <circle cx={x} cy={y} r={r * 0.8} fill="none" stroke="#FFFFFF" strokeWidth={3} strokeDasharray="24 14" opacity={0.75} />
          <circle cx={x} cy={y} r={r * 0.56} fill={pColor} opacity={0.5} />
          <circle cx={x} cy={y} r={r * 0.28} fill="#FFFFFF" opacity={0.8} />
        </g>
      );
    }

    case 'forest': {
      const rand = seededRandom(el.seed ?? 99 + idx);
      const tFill = adaptColor(el.fill || '#1B2D2A', style, ink);
      return (
        <g key={idx} opacity={op}>
          {Array.from({ length: 9 }).map((_, i) => {
            const tx = x - w / 2 + (w / 8) * i + (rand() - 0.5) * 40;
            const th = h * (0.65 + rand() * 0.55);
            return (
              <g key={i}>
                <rect x={tx - 10} y={y - th} width={20} height={th + 200} fill={tFill} stroke={ink} strokeWidth={2.5} />
                <polygon
                  points={`${tx},${y - th - 110} ${tx - 78},${y - th + 60} ${tx + 78},${y - th + 60}`}
                  fill={tFill}
                  stroke={ink}
                  strokeWidth={2.5}
                />
              </g>
            );
          })}
        </g>
      );
    }

    case 'interior_window': {
      const glassColor = adaptColor(el.fill || '#6E95B8', style, '#9BAAB8');
      return (
        <g key={idx} opacity={op}>
          <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill={glassColor} stroke={ink} strokeWidth={8} />
          <line x1={x} y1={y - h / 2} x2={x} y2={y + h / 2} stroke={ink} strokeWidth={6} />
          <line x1={x - w / 2} y1={y} x2={x + w / 2} y2={y} stroke={ink} strokeWidth={6} />
          {/* Diagonal sunlight beam */}
          <polygon
            points={`${x - w / 2 + 12},${y - h / 2 + 12} ${x + 30},${y - h / 2 + 12} ${x + 120},${y + h / 2 - 12} ${x - w / 2 + 80},${y + h / 2 - 12}`}
            fill="#FFFFFF"
            opacity={style === 'noir_ink' ? 0.2 : 0.22}
          />
        </g>
      );
    }

    case 'train': {
      const cFill = adaptColor(el.fill || '#D97B66', style, '#505560');
      return (
        <g key={idx} opacity={op}>
          <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={18} fill={cFill} stroke={ink} strokeWidth={4} />
          <rect x={x - w / 2 + 12} y={y - h / 2 + 28} width={w - 24} height={h * 0.32} fill="#1E2D3D" stroke={ink} strokeWidth={2.5} />
          <circle cx={x - w * 0.28} cy={y + h * 0.28} r={16} fill="#FFF2B8" stroke={ink} strokeWidth={2} />
          <circle cx={x + w * 0.28} cy={y + h * 0.28} r={16} fill="#FFF2B8" stroke={ink} strokeWidth={2} />
        </g>
      );
    }

    case 'streetlamp': {
      return (
        <g key={idx} opacity={op}>
          <line x1={x} y1={y} x2={x} y2={y - h} stroke={ink} strokeWidth={8} />
          <path d={`M ${x} ${y - h} Q ${x + 38} ${y - h - 22} ${x + 68} ${y - h}`} fill="none" stroke={ink} strokeWidth={6} />
          <circle cx={x + 68} cy={y - h + 8} r={76} fill={accent} opacity={0.22} />
          <circle cx={x + 68} cy={y - h + 8} r={18} fill="#FFF3CC" stroke={ink} strokeWidth={2.5} />
        </g>
      );
    }

    default:
      return null;
  }
}

function renderEyes(expression: ComicExpression, ink: string, eyeColor: string, style: ComicArtStyle) {
  const glow = style === 'colorful_anime' || style === '3d';
  if (expression === 'angry' || expression === 'determined' || expression === 'intense') {
    return (
      <g>
        <path d="M -22 -14 L -6 -9" stroke={ink} strokeWidth={4} strokeLinecap="round" />
        <path d="M 22 -14 L 6 -9" stroke={ink} strokeWidth={4} strokeLinecap="round" />
        <ellipse cx={-13} cy={-4} rx={5.5} ry={4.2} fill={glow ? eyeColor : ink} />
        <ellipse cx={13} cy={-4} rx={5.5} ry={4.2} fill={glow ? eyeColor : ink} />
        <circle cx={-14.5} cy={-5.5} r={1.8} fill="#FFFFFF" />
        <circle cx={11.5} cy={-5.5} r={1.8} fill="#FFFFFF" />
      </g>
    );
  }
  if (expression === 'shocked' || expression === 'scared') {
    return (
      <g>
        <path d="M -22 -19 Q -13 -24 -6 -19" fill="none" stroke={ink} strokeWidth={3} />
        <path d="M 6 -19 Q 13 -24 22 -19" fill="none" stroke={ink} strokeWidth={3} />
        <circle cx={-13} cy={-5} r={6.5} fill="#FFFFFF" stroke={ink} strokeWidth={2.5} />
        <circle cx={13} cy={-5} r={6.5} fill="#FFFFFF" stroke={ink} strokeWidth={2.5} />
        <circle cx={-13} cy={-5} r={2.4} fill={ink} />
        <circle cx={13} cy={-5} r={2.4} fill={ink} />
      </g>
    );
  }
  if (expression === 'smiling' || expression === 'smirk') {
    return (
      <g>
        <path d="M -20 -6 Q -13 -12 -6 -6" fill="none" stroke={ink} strokeWidth={3.5} strokeLinecap="round" />
        <path d="M 6 -6 Q 13 -12 20 -6" fill="none" stroke={ink} strokeWidth={3.5} strokeLinecap="round" />
      </g>
    );
  }
  if (expression === 'sad') {
    return (
      <g>
        <path d="M -21 -12 L -7 -16" stroke={ink} strokeWidth={3} strokeLinecap="round" />
        <path d="M 21 -12 L 7 -16" stroke={ink} strokeWidth={3} strokeLinecap="round" />
        <ellipse cx={-13} cy={-4} rx={4.8} ry={4.6} fill={glow ? eyeColor : ink} />
        <ellipse cx={13} cy={-4} rx={4.8} ry={4.6} fill={glow ? eyeColor : ink} />
        <circle cx={-14} cy={-6} r={1.8} fill="#FFFFFF" />
        <circle cx={12} cy={-6} r={1.8} fill="#FFFFFF" />
      </g>
    );
  }
  return (
    <g>
      <ellipse cx={-13} cy={-5} rx={5.2} ry={5} fill={glow ? eyeColor : ink} />
      <ellipse cx={13} cy={-5} rx={5.2} ry={5} fill={glow ? eyeColor : ink} />
      <circle cx={-14.5} cy={-6.8} r={2} fill="#FFFFFF" />
      <circle cx={11.5} cy={-6.8} r={2} fill="#FFFFFF" />
    </g>
  );
}

function renderMouth(expression: ComicExpression, ink: string) {
  switch (expression) {
    case 'shocked':
    case 'angry':
      return <ellipse cx={0} cy={17} rx={7} ry={expression === 'shocked' ? 8 : 5} fill={ink} />;
    case 'smiling':
      return <path d="M -10 14 Q 0 24 10 14" fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" />;
    case 'smirk':
      return <path d="M -7 16 Q 4 19 11 12" fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" />;
    case 'sad':
    case 'scared':
      return <path d="M -9 19 Q 0 12 9 19" fill="none" stroke={ink} strokeWidth={2.8} strokeLinecap="round" />;
    default:
      return <line x1={-7} y1={16} x2={7} y2={16} stroke={ink} strokeWidth={2.8} strokeLinecap="round" />;
  }
}

function renderHair(hairStyle: ComicCharacterRig['hairStyle'], fill: string, ink: string, sw: number, isGlossy: boolean) {
  const sheen = isGlossy ? (
    <path d="M -22 -30 Q 0 -42 22 -28" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.42} />
  ) : null;

  switch (hairStyle) {
    case 'spiky':
      return (
        <g>
          <path
            d="M -42 -4 L -50 -28 L -32 -32 L -28 -58 L -6 -40 L 8 -62 L 22 -36 L 44 -48 L 36 -22 L 50 -8 L 34 4 L 24 -22 L 0 -18 L -22 -24 Z"
            fill={fill}
            stroke={ink}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {sheen}
        </g>
      );
    case 'bob':
      return (
        <g>
          <path
            d="M -42 -6 Q -44 -50 0 -52 Q 44 -50 42 -6 L 46 28 L 28 24 L 30 -18 Q 0 -28 -30 -18 L -28 24 L -46 28 Z"
            fill={fill}
            stroke={ink}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {sheen}
        </g>
      );
    case 'long_flowing':
      return (
        <g>
          <path
            d="M -42 -10 Q -48 -52 0 -54 Q 48 -52 44 -8 L 62 76 L 34 62 L 32 -16 Q 0 -26 -32 -16 L -38 70 L -60 56 Z"
            fill={fill}
            stroke={ink}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
          {sheen}
        </g>
      );
    case 'ponytail':
      return (
        <g>
          <path d="M 28 -36 Q 68 -48 76 18 Q 52 2 34 -18 Z" fill={fill} stroke={ink} strokeWidth={sw} />
          <path d="M -38 -8 Q -38 -48 0 -50 Q 38 -48 38 -8 Q 10 -26 -38 -8 Z" fill={fill} stroke={ink} strokeWidth={sw} />
          {sheen}
        </g>
      );
    case 'hooded':
      return (
        <path
          d="M -52 18 Q -58 -58 0 -64 Q 58 -58 52 18 L 36 22 Q 40 -34 0 -38 Q -40 -34 -36 22 Z"
          fill={fill}
          stroke={ink}
          strokeWidth={sw}
        />
      );
    case 'sleek':
      return (
        <g>
          <path d="M -39 -12 Q -38 -48 0 -48 Q 38 -48 39 -12 L 28 -26 L -12 -22 L -39 -12 Z" fill={fill} stroke={ink} strokeWidth={sw} />
          {sheen}
        </g>
      );
    default:
      return (
        <g>
          <path d="M -40 -10 Q -42 -48 0 -50 Q 42 -48 40 -10 L 32 -22 L 10 -14 L -8 -26 L -28 -16 Z" fill={fill} stroke={ink} strokeWidth={sw} />
          {sheen}
        </g>
      );
  }
}

/**
 * Pure-code parametric Anime / Comic Character Rig Renderer!
 * Renders consistently across all 10+ pages in ANY of the 6 comic art styles.
 */
function ComicCharacterActor({
  placement,
  rig,
  style,
  ink,
}: {
  placement: ComicPanelCharacter;
  rig: ComicCharacterRig;
  style: ComicArtStyle;
  ink: string;
}) {
  const skin = adaptColor(rig.skinTone, style, '#F1D4BF');
  const hair = adaptColor(rig.hairColor, style, '#23283B');
  const outfit = adaptColor(rig.outfitColor, style, '#354963');
  const accent = adaptColor(placement.highlightColor || rig.accentColor, style, '#E86A4A');
  const sw = style === 'pencil' ? 2.5 : style === 'noir_ink' ? 3.5 : 3;
  const facing = placement.facing === 'left' ? -1 : 1;
  const scale = placement.scale ?? 1;
  const isGlossy = style === 'colorful_anime' || style === '3d';
  const lean =
    placement.pose === 'running'
      ? 14
      : placement.pose === 'action_leap'
      ? 18
      : placement.pose === 'clashing'
      ? 10
      : 0;
  const isCloseup = placement.pose === 'closeup_face';
  const finalScale = isCloseup ? scale * 2.25 : scale;

  return (
    <g transform={`translate(${placement.x}, ${placement.y}) scale(${facing * finalScale}, ${finalScale}) rotate(${lean})`}>
      {/* Energy Aura */}
      {placement.aura && (
        <>
          <ellipse cx={0} cy={-120} rx={110} ry={160} fill={accent} opacity={0.2} />
          <path
            d="M -78 -10 Q -95 -140 -22 -245 Q 0 -275 26 -240 Q 98 -140 78 -10"
            fill="none"
            stroke={accent}
            strokeWidth={6}
            opacity={0.75}
          />
        </>
      )}

      {/* Ground shadow (skip on closeup) */}
      {!isCloseup && <ellipse cx={0} cy={4} rx={68} ry={14} fill={ink} opacity={0.26} />}

      {/* Flowing Cape / Scarf behind torso */}
      {(rig.accessory === 'cape' || rig.accessory === 'scarf') && (
        <path
          d={
            rig.accessory === 'cape'
              ? 'M -36 -152 Q -96 -90 -118 0 L 22 -8 L 36 -152 Z'
              : 'M -24 -152 Q -78 -134 -116 -108 Q -88 -90 -58 -104 Q -32 -124 -12 -140 Z'
          }
          fill={accent}
          stroke={ink}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
      )}

      {/* Torso / Jacket */}
      <path
        d="M -46 -156 Q -56 -72 -62 8 L 62 8 Q 56 -72 44 -156 Q 0 -174 -46 -156 Z"
        fill={outfit}
        stroke={ink}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Cel-shading shadow wedge */}
      <path
        d="M -46 -156 Q -56 -72 -62 8 L -8 8 L -4 -156 Z"
        fill="#000000"
        opacity={style === '3d' ? 0.28 : 0.16}
      />
      {/* Bright anime / 3D rim light on facing edge */}
      {isGlossy && (
        <path d="M 42 -152 Q 52 -72 56 4" fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={0.38} strokeLinecap="round" />
      )}
      {/* Coat collar / scarf wrap */}
      <path d="M -30 -158 L 0 -122 L 30 -158" fill="none" stroke={accent} strokeWidth={8} strokeLinecap="round" />
      <path d="M -30 -158 L 0 -122 L 30 -158" fill="none" stroke={ink} strokeWidth={2.5} strokeLinecap="round" />

      {/* Katana / Weapon blade if equipped */}
      {rig.accessory === 'katana' && (
        <g transform="rotate(-24) translate(32, -135)">
          <line x1={0} y1={28} x2={0} y2={-175} stroke="#E8F1F5" strokeWidth={8} strokeLinecap="round" />
          <line x1={0} y1={28} x2={0} y2={-175} stroke={ink} strokeWidth={2.5} strokeLinecap="round" />
          <rect x={-16} y={24} width={32} height={8} rx={2} fill={accent} stroke={ink} strokeWidth={2} />
          <rect x={-6} y={32} width={12} height={42} rx={3} fill={ink} />
        </g>
      )}

      {/* Neck */}
      <rect x={-12} y={-180} width={24} height={32} fill={skin} stroke={ink} strokeWidth={sw * 0.8} />

      {/* Head Group */}
      <g transform="translate(0, -214)">
        {/* Face shape */}
        <path
          d="M -34 -18 Q -36 16 0 38 Q 36 16 34 -18 Q 32 -46 0 -46 Q -32 -46 -34 -18 Z"
          fill={skin}
          stroke={ink}
          strokeWidth={sw}
        />
        {/* 3D sculpted highlight cheek */}
        {style === '3d' && <ellipse cx={14} cy={4} rx={14} ry={18} fill="#FFFFFF" opacity={0.18} />}

        {/* Eyes & Mouth */}
        <g transform={`scale(${facing}, 1)`}>
          {renderEyes(placement.expression, ink, accent, style)}
          {renderMouth(placement.expression, ink)}
        </g>

        {/* Hair */}
        {renderHair(rig.hairStyle, hair, ink, sw, isGlossy)}

        {/* Glasses / Visor / Hat */}
        {rig.accessory === 'glasses' && (
          <g stroke={ink} strokeWidth={3} fill="rgba(255,255,255,0.28)">
            <rect x={-26} y={-13} width={21} height={14} rx={3} />
            <rect x={5} y={-13} width={21} height={14} rx={3} />
            <line x1={-5} y1={-6} x2={5} y2={-6} />
          </g>
        )}
        {rig.accessory === 'visor' && (
          <path d="M -34 -14 Q 0 -22 34 -14 L 30 0 Q 0 6 -30 0 Z" fill={accent} stroke={ink} strokeWidth={2.5} opacity={0.85} />
        )}
        {rig.accessory === 'hat' && (
          <g>
            <ellipse cx={0} cy={-38} rx={58} ry={12} fill={outfit} stroke={ink} strokeWidth={sw} />
            <path d="M -34 -40 L -26 -72 L 26 -72 L 34 -40 Z" fill={outfit} stroke={ink} strokeWidth={sw} />
          </g>
        )}
      </g>
    </g>
  );
}

function renderPanelFx(fx: ComicPanel['fx'], accent: string, ink: string, uid: string) {
  switch (fx) {
    case 'speed_lines':
      return (
        <g opacity={0.55}>
          {Array.from({ length: 28 }).map((_, i) => {
            const angle = (i / 28) * Math.PI * 2;
            const r1 = 220 + (i % 3) * 45;
            const r2 = 760;
            return (
              <line
                key={i}
                x1={500 + Math.cos(angle) * r1}
                y1={500 + Math.sin(angle) * r1}
                x2={500 + Math.cos(angle) * r2}
                y2={500 + Math.sin(angle) * r2}
                stroke={ink}
                strokeWidth={i % 2 === 0 ? 4.5 : 2}
              />
            );
          })}
        </g>
      );

    case 'impact_burst':
      return (
        <polygon
          points={Array.from({ length: 24 })
            .map((_, i) => {
              const a = (i / 24) * Math.PI * 2;
              const r = i % 2 === 0 ? 490 : 280;
              return `${(500 + Math.cos(a) * r).toFixed(0)},${(500 + Math.sin(a) * r).toFixed(0)}`;
            })
            .join(' ')}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={6}
          opacity={0.75}
        />
      );

    case 'rain':
      return (
        <g opacity={0.5}>
          {Array.from({ length: 34 }).map((_, i) => {
            const rx = ((i * 73) % 1040) - 20;
            const ry = (i * 119) % 1000;
            return (
              <line
                key={i}
                x1={rx}
                y1={ry}
                x2={rx - 44}
                y2={ry + 125}
                stroke="#E8F4FA"
                strokeWidth={2.2}
                strokeLinecap="round"
              />
            );
          })}
        </g>
      );

    case 'petals':
      return (
        <g>
          {Array.from({ length: 18 }).map((_, i) => (
            <ellipse
              key={i}
              cx={(i * 97 + 40) % 980}
              cy={(i * 131 + 20) % 960}
              rx={12}
              ry={5.5}
              fill={i % 2 === 0 ? '#FFD4DC' : '#FFFFFF'}
              opacity={0.85}
              transform={`rotate(${i * 37} ${(i * 97 + 40) % 980} ${(i * 131 + 20) % 960})`}
            />
          ))}
        </g>
      );

    case 'sparkles':
    case 'lens_flare':
      return (
        <g>
          {fx === 'lens_flare' && <circle cx={720} cy={220} r={190} fill={`url(#flare-${uid})`} opacity={0.65} />}
          {Array.from({ length: 14 }).map((_, i) => {
            const sx = (i * 113 + 70) % 920 + 40;
            const sy = (i * 89 + 50) % 880 + 40;
            const sz = 10 + (i % 3) * 8;
            return (
              <path
                key={i}
                d={`M ${sx} ${sy - sz} L ${sx + 3} ${sy - 3} L ${sx + sz} ${sy} L ${sx + 3} ${sy + 3} L ${sx} ${sy + sz} L ${sx - 3} ${sy + 3} L ${sx - sz} ${sy} L ${sx - 3} ${sy - 3} Z`}
                fill="#FFFCEB"
                opacity={0.9}
              />
            );
          })}
        </g>
      );

    case 'embers':
      return (
        <g>
          {Array.from({ length: 24 }).map((_, i) => (
            <circle
              key={i}
              cx={(i * 83 + 30) % 980}
              cy={(i * 107 + 15) % 960}
              r={4 + (i % 4) * 2.5}
              fill={i % 2 === 0 ? '#FFD07A' : accent}
              opacity={0.85}
            />
          ))}
        </g>
      );

    case 'snow':
      return (
        <g>
          {Array.from({ length: 30 }).map((_, i) => (
            <circle
              key={i}
              cx={(i * 67 + 20) % 990}
              cy={(i * 93 + 10) % 990}
              r={4 + (i % 3) * 3}
              fill="#FFFFFF"
              opacity={0.82}
            />
          ))}
        </g>
      );

    case 'halftone_heavy':
      return <rect x={0} y={0} width={1000} height={1000} fill={`url(#ht-${uid})`} opacity={0.45} />;

    default:
      return null;
  }
}

function ComicSpeechBubble({
  d,
  style,
}: {
  d: ComicDialogue;
  style: ComicArtStyle;
}) {
  const meta = getComicStyleMeta(style);
  const bx = Math.max(12, Math.min(86, (d.x / 1000) * 100));
  const by = Math.max(10, Math.min(84, (d.y / 1000) * 100));

  return (
    <div
      className={`comic-bubble style-${d.style}`}
      style={{
        left: `${bx}%`,
        top: `${by}%`,
        background: d.style === 'shout' ? meta.accent : meta.bubbleBg,
        color: d.style === 'shout' ? '#FFFFFF' : meta.bubbleText,
        borderColor: meta.bubbleBorder,
      }}
    >
      {d.speakerName && style === 'noir_ink' && (
        <span className="bubble-speaker">{d.speakerName}</span>
      )}
      <span>{d.text}</span>
    </div>
  );
}

function SingleComicPanel({
  panel,
  characters,
  artStyle,
  index,
  animateDraw,
}: {
  panel: ComicPanel;
  characters: ComicCharacterRig[];
  artStyle: ComicArtStyle;
  index: number;
  animateDraw?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const meta = getComicStyleMeta(artStyle);
  const skyTop = adaptColor(panel.skyTop, artStyle, '#1F2D42');
  const skyBottom = adaptColor(panel.skyBottom, artStyle, '#E07A5F');
  const accent = adaptColor(panel.accent, artStyle, meta.accent);
  const ink = artStyle === '3d' ? '#161A24' : artStyle === 'noir_ink' ? '#0B0C0F' : meta.inkColor;

  return (
    <motion.div
      className={`comic-panel art-${artStyle}`}
      initial={animateDraw ? { opacity: 0, scale: 0.985 } : false}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.22, delay: Math.min(index * 0.035, 0.14), ease: [0.22, 1, 0.36, 1] }}
      style={{ borderColor: artStyle === 'noir_ink' ? '#2A2C33' : artStyle === '3d' ? '#2E3645' : meta.inkColor }}
    >
      <svg className="comic-panel-svg" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyBottom} />
          </linearGradient>
          <radialGradient id={`flare-${uid}`}>
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="45%" stopColor={accent} stopOpacity="0.4" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <pattern id={`ht-${uid}`} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="2.2" fill={ink} opacity="0.28" />
            <circle cx="12" cy="12" r="1.8" fill={ink} opacity="0.22" />
          </pattern>
          <pattern id={`hatch-${uid}`} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <line x1="0" y1="0" x2="0" y2="14" stroke="#36332D" strokeWidth="1.2" opacity="0.26" />
          </pattern>
        </defs>

        {/* Sky / Background Base */}
        <rect x={-10} y={-10} width={1020} height={1020} fill={`url(#sky-${uid})`} />

        {/* Style-specific texture layer */}
        {artStyle === 'anime' && <rect x={0} y={0} width={1000} height={1000} fill={`url(#ht-${uid})`} opacity={0.42} />}
        {artStyle === 'pencil' && <rect x={0} y={0} width={1000} height={1000} fill={`url(#hatch-${uid})`} opacity={0.5} />}
        {artStyle === 'watercolor' && (
          <g opacity={0.28}>
            <circle cx={220} cy={260} r={320} fill={accent} />
            <circle cx={780} cy={680} r={340} fill={skyTop} />
          </g>
        )}

        {/* Back lighting glow */}
        {panel.lighting === 'backlit' && (
          <circle cx={500} cy={460} r={380} fill="#FFFFFF" opacity={0.28} />
        )}

        {/* Scene elements built by AI in code */}
        {panel.sceneElements.map((el, i) => renderSceneElement(el, i, artStyle, ink, accent))}

        {/* Parametric Characters built in code */}
        {panel.characters.map((pc, i) => {
          const rig =
            characters.find(c => c.id === pc.characterId || c.name.toLowerCase() === pc.characterId.toLowerCase()) ||
            characters[i % Math.max(characters.length, 1)];
          if (!rig) return null;
          return <ComicCharacterActor key={`${pc.characterId}-${i}`} placement={pc} rig={rig} style={artStyle} ink={ink} />;
        })}

        {/* FX overlays (speed lines, rain, petals, sparkles, embers, etc.) */}
        {renderPanelFx(panel.fx, accent, ink, uid)}

        {/* Noir ink Venetian shadow bars */}
        {artStyle === 'noir_ink' && (
          <g opacity={0.18}>
            {[120, 260, 400, 540, 680, 820].map(y => (
              <rect key={y} x={0} y={y} width={1000} height={42} fill="#000000" transform={`skewY(-8)`} />
            ))}
          </g>
        )}

        {/* Subtle inner panel vignette for 3D */}
        {artStyle === '3d' && (
          <rect
            x={0}
            y={0}
            width={1000}
            height={1000}
            fill="none"
            stroke="#000000"
            strokeWidth={60}
            opacity={0.28}
          />
        )}
      </svg>

      {/* Editorial Narrator Caption Box */}
      {panel.caption && (
        <div
          className="comic-caption-box"
          style={{
            background: meta.captionBg,
            color: meta.captionText,
            borderColor: meta.inkColor,
          }}
        >
          {panel.caption}
        </div>
      )}

      {/* Speech / Thought / Shout Bubbles */}
      {panel.dialogues.map(d => (
        <ComicSpeechBubble key={d.id} d={d} style={artStyle} />
      ))}

      {/* Dynamic Sound Effect Lettering */}
      {panel.sfx && (
        <div
          className="comic-sfx"
          style={{
            left: `${Math.max(10, Math.min(82, (panel.sfx.x / 1000) * 100))}%`,
            top: `${Math.max(10, Math.min(82, (panel.sfx.y / 1000) * 100))}%`,
            color: artStyle === 'anime' || artStyle === 'pencil' ? '#FFFFFF' : (panel.sfx.color || accent),
            WebkitTextStroke: `2.5px ${meta.inkColor === '#F4EEE2' ? '#090A0D' : meta.inkColor}`,
            transform: `translate(-50%, -50%) rotate(${panel.sfx.rotation ?? -10}deg)`,
            fontSize: `${Math.max(1.1, Math.min(2.8, (panel.sfx.size ?? 1.7)))}rem`,
          }}
        >
          {panel.sfx.text}
        </div>
      )}
    </motion.div>
  );
}

export default function ComicPageRenderer({
  page,
  characters,
  artStyle,
  bookTitle,
  compact = false,
  animateDraw = false,
}: ComicPageRendererProps) {
  const meta = getComicStyleMeta(artStyle);

  return (
    <article
      className={`comic-page-sheet art-${artStyle} ${compact ? 'is-compact' : ''}`}
      style={{
        background: meta.paperBg,
        color: meta.inkColor,
      }}
    >
      {/* Subtle running comic page header */}
      {!compact && (
        <header className="comic-page-header" style={{ color: meta.inkColor }}>
          <span className="comic-running-title">{bookTitle || 'ISSUE #1'}</span>
          <span className="comic-page-chapter">{page.title}</span>
        </header>
      )}

      {/* Dynamic Comic Panel Grid */}
      <div className={`comic-panel-grid ${getLayoutClass(page.layout)}`}>
        {page.panels.map((panel, i) => (
          <SingleComicPanel
            key={panel.id}
            panel={panel}
            characters={characters}
            artStyle={artStyle}
            index={i}
            animateDraw={animateDraw}
          />
        ))}
      </div>

      {/* Classic comic page folio */}
      <footer className="comic-page-folio" style={{ color: meta.inkColor }}>
        {String(page.pageNumber).padStart(2, '0')}
      </footer>
    </article>
  );
}
