import { useId } from 'react';
import { motion } from 'framer-motion';
import {
  getComicStyleMeta,
  type ComicArtStyle,
  type ComicCharacterRig,
  type ComicCustomVectorLayer,
  type ComicDialogue,
  type ComicPage,
  type ComicPanel,
  type ComicPanelLayout,
  type ComicReactionSymbol,
} from '../lib/comicTypes';
import { ComicCharacterActor } from './comicArt/characters';
import { adaptColor, renderComicSceneElement } from './comicArt/scenes';

interface ComicPageRendererProps {
  page: ComicPage;
  characters: ComicCharacterRig[];
  artStyle: ComicArtStyle;
  bookTitle?: string;
  compact?: boolean;
  animateDraw?: boolean;
}

interface PanelRect {
  x: number;
  y: number;
  w: number;
  h: number;
  clipPolygon?: string;
}

// Unified Tankobon / B5 comic page canvas coordinates
const PAGE_W = 1000;
const PAGE_H = 1410;
const MARGIN_X = 32;
const TOP_HEADER = 56;
const BOTTOM_FOOTER = 48;
const ART_X = MARGIN_X;
const ART_Y = TOP_HEADER;
const ART_W = PAGE_W - MARGIN_X * 2; // 936
const ART_H = PAGE_H - TOP_HEADER - BOTTOM_FOOTER; // 1306
const GUTTER = 20;

function computePanelRects(layout: ComicPanelLayout, count: number): PanelRect[] {
  const halfW = (ART_W - GUTTER) / 2;
  const halfH = (ART_H - GUTTER) / 2;
  const thirdH = (ART_H - GUTTER * 2) / 3;

  if (count <= 1 || layout === 'splash') {
    return [{ x: ART_X, y: ART_Y, w: ART_W, h: ART_H }];
  }

  switch (layout) {
    case 'two_panel':
      return [
        { x: ART_X, y: ART_Y, w: ART_W, h: halfH },
        { x: ART_X, y: ART_Y + halfH + GUTTER, w: ART_W, h: halfH },
      ];

    case 'diagonal_split': {
      // Authentic dynamic slanted manga split!
      const skew = 42;
      const midY = ART_Y + ART_H / 2;
      return [
        {
          x: ART_X,
          y: ART_Y,
          w: ART_W,
          h: halfH + skew,
          clipPolygon: `${ART_X},${ART_Y} ${ART_X + ART_W},${ART_Y} ${ART_X + ART_W},${midY - skew} ${ART_X},${midY + skew}`,
        },
        {
          x: ART_X,
          y: midY - skew + GUTTER,
          w: ART_W,
          h: halfH + skew - GUTTER,
          clipPolygon: `${ART_X},${midY + skew + GUTTER} ${ART_X + ART_W},${midY - skew + GUTTER} ${ART_X + ART_W},${ART_Y + ART_H} ${ART_X},${ART_Y + ART_H}`,
        },
      ];
    }

    case 'three_panel_stack':
      return [
        { x: ART_X, y: ART_Y, w: ART_W, h: thirdH },
        { x: ART_X, y: ART_Y + thirdH + GUTTER, w: ART_W, h: thirdH },
        { x: ART_X, y: ART_Y + (thirdH + GUTTER) * 2, w: ART_W, h: thirdH },
      ];

    case 'three_panel_hero': {
      const topH = Math.round(ART_H * 0.56);
      const botH = ART_H - topH - GUTTER;
      return [
        { x: ART_X, y: ART_Y, w: ART_W, h: topH },
        { x: ART_X, y: ART_Y + topH + GUTTER, w: halfW, h: botH },
        { x: ART_X + halfW + GUTTER, y: ART_Y + topH + GUTTER, w: halfW, h: botH },
      ];
    }

    case 'manga_dynamic': {
      const leftW = Math.round(ART_W * 0.56);
      const rightW = ART_W - leftW - GUTTER;
      return [
        { x: ART_X, y: ART_Y, w: leftW, h: ART_H },
        { x: ART_X + leftW + GUTTER, y: ART_Y, w: rightW, h: halfH },
        { x: ART_X + leftW + GUTTER, y: ART_Y + halfH + GUTTER, w: rightW, h: halfH },
      ];
    }

    case 'four_grid':
      return [
        { x: ART_X, y: ART_Y, w: halfW, h: halfH },
        { x: ART_X + halfW + GUTTER, y: ART_Y, w: halfW, h: halfH },
        { x: ART_X, y: ART_Y + halfH + GUTTER, w: halfW, h: halfH },
        { x: ART_X + halfW + GUTTER, y: ART_Y + halfH + GUTTER, w: halfW, h: halfH },
      ];

    case 'five_action': {
      const topH = Math.round(thirdH * 1.12);
      const remH = (ART_H - topH - GUTTER * 2) / 2;
      return [
        { x: ART_X, y: ART_Y, w: ART_W, h: topH },
        { x: ART_X, y: ART_Y + topH + GUTTER, w: halfW, h: remH },
        { x: ART_X + halfW + GUTTER, y: ART_Y + topH + GUTTER, w: halfW, h: remH },
        { x: ART_X, y: ART_Y + topH + GUTTER * 2 + remH, w: halfW, h: remH },
        { x: ART_X + halfW + GUTTER, y: ART_Y + topH + GUTTER * 2 + remH, w: halfW, h: remH },
      ];
    }

    default:
      return Array.from({ length: count }, (_, i) => ({
        x: ART_X,
        y: ART_Y + i * ((ART_H - GUTTER * (count - 1)) / count + GUTTER),
        w: ART_W,
        h: (ART_H - GUTTER * (count - 1)) / count,
      }));
  }
}

function wrapTextLines(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= maxChars) cur += ' ' + w;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 4);
}

/**
 * Panel-safe SVG Speech Bubble with exact vector pointer tail.
 * Coordinates are clamped inside the ACTUAL visible PanelRect so NOTHING can ever clip!
 */
function SvgSpeechBubble({
  d,
  rect,
  style,
}: {
  d: ComicDialogue;
  rect: PanelRect;
  style: ComicArtStyle;
}) {
  const meta = getComicStyleMeta(style);
  const isShout = d.style === 'shout';
  const isThought = d.style === 'thought';
  const isWhisper = d.style === 'whisper';

  // Scale font cleanly to panel size (so wide strips & narrow columns both look print-balanced)
  const minDim = Math.min(rect.w, rect.h);
  const fs = Math.round(Math.max(17, Math.min(27, minDim * 0.044)));
  const maxAllowedW = Math.min(rect.w * 0.56, 400);
  const maxChars = Math.max(11, Math.floor((maxAllowedW - 44) / (fs * 0.62)));
  const content = isShout ? d.text.toUpperCase() : d.text;
  const lines = wrapTextLines(content, maxChars);
  const longest = Math.max(...lines.map(l => l.length), 6);
  const lineH = fs * 1.22;

  const bw = Math.min(maxAllowedW, Math.max(132, longest * fs * 0.62 + 44));
  const bh = Math.min(rect.h * 0.42, Math.max(60, lines.length * lineH + 34));
  const rx = bw / 2;
  const ry = bh / 2;

  // Map 0..1000 logical coordinates into actual panel safe interior!
  const padX = isShout ? rx * 1.18 + 14 : rx + 14;
  const padY = isShout ? ry * 1.18 + 14 : ry + 14;
  const rawCx = rect.x + (d.x / 1000) * rect.w;
  const rawCy = rect.y + (d.y / 1000) * rect.h;
  const cx = Math.max(rect.x + padX, Math.min(rect.x + rect.w - padX, rawCx));
  const cy = Math.max(rect.y + padY, Math.min(rect.y + rect.h - padY, rawCy));

  // Crisp high-contrast fills across ALL 6 art styles (never dark text on dark fill!)
  const border = style === 'noir_ink' ? '#0C0D11' : meta.bubbleBorder;
  const bg = meta.bubbleBg;
  const textCol = meta.bubbleText;

  // Tail aimed at mapped speaker position inside panel
  let tailEl: React.ReactNode = null;
  if (d.tailX !== undefined && d.tailY !== undefined && !isThought) {
    const tx = rect.x + (d.tailX / 1000) * rect.w;
    const ty = rect.y + Math.min(rect.h * 0.88, (d.tailY / 1000) * rect.h);
    const dx = tx - cx;
    const dy = ty - cy;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const baseDist = Math.min(rx, ry) * 0.55;
    const bx1 = cx + (dx / len) * baseDist + nx * 13;
    const by1 = cy + (dy / len) * baseDist + ny * 13;
    const bx2 = cx + (dx / len) * baseDist - nx * 13;
    const by2 = cy + (dy / len) * baseDist - ny * 13;
    const tipDist = Math.min(len * 0.72, Math.max(rx, ry) + Math.min(46, rect.h * 0.14));
    const tipX = Math.max(rect.x + 10, Math.min(rect.x + rect.w - 10, cx + (dx / len) * tipDist));
    const tipY = Math.max(rect.y + 10, Math.min(rect.y + rect.h - 10, cy + (dy / len) * tipDist));
    tailEl = (
      <polygon
        points={`${bx1.toFixed(0)},${by1.toFixed(0)} ${tipX.toFixed(0)},${tipY.toFixed(0)} ${bx2.toFixed(0)},${by2.toFixed(0)}`}
        fill={bg}
        stroke={border}
        strokeWidth={4}
        strokeLinejoin="round"
      />
    );
  }

  const shoutPoints = isShout
    ? Array.from({ length: 24 })
        .map((_, i) => {
          const a = (i / 24) * Math.PI * 2;
          const mult = i % 2 === 0 ? 1.15 : 0.9;
          return `${(cx + Math.cos(a) * rx * mult).toFixed(0)},${(cy + Math.sin(a) * ry * mult).toFixed(0)}`;
        })
        .join(' ')
    : '';

  return (
    <g>
      {!isThought && !isShout && (
        <ellipse cx={cx + 3} cy={cy + 4} rx={rx} ry={ry} fill="rgba(0,0,0,0.2)" />
      )}
      {isShout && (
        <polygon points={shoutPoints} fill="rgba(0,0,0,0.24)" transform="translate(3,4)" />
      )}

      {tailEl}

      {isShout ? (
        <polygon
          points={shoutPoints}
          fill={bg}
          stroke={border}
          strokeWidth={4}
          strokeLinejoin="miter"
        />
      ) : isThought ? (
        <g>
          {d.tailX !== undefined && d.tailY !== undefined && (
            <>
              <circle
                cx={cx + (rect.x + (d.tailX / 1000) * rect.w - cx) * 0.45}
                cy={cy + (rect.y + Math.min(rect.h * 0.72, (d.tailY / 1000) * rect.h) - cy) * 0.45}
                r={9}
                fill={bg}
                stroke={border}
                strokeWidth={3}
              />
              <circle
                cx={cx + (rect.x + (d.tailX / 1000) * rect.w - cx) * 0.62}
                cy={cy + (rect.y + Math.min(rect.h * 0.72, (d.tailY / 1000) * rect.h) - cy) * 0.62}
                r={5.5}
                fill={bg}
                stroke={border}
                strokeWidth={2.5}
              />
            </>
          )}
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={bg} stroke={border} strokeWidth={3.5} strokeDasharray="10 6" />
        </g>
      ) : (
        <ellipse
          cx={cx}
          cy={cy}
          rx={rx}
          ry={ry}
          fill={bg}
          stroke={border}
          strokeWidth={isWhisper ? 3 : 3.8}
          strokeDasharray={isWhisper ? '8 6' : undefined}
        />
      )}

      {!isThought && !isShout && (
        <ellipse cx={cx} cy={cy} rx={Math.max(rx - 2, 1)} ry={Math.max(ry - 2, 1)} fill={bg} />
      )}

      <text
        x={cx}
        y={cy - ((lines.length - 1) * lineH) / 2 + fs * 0.34}
        textAnchor="middle"
        fill={textCol}
        fontFamily="'Comic Neue', 'Inter', sans-serif"
        fontWeight="700"
        fontStyle={isShout || isWhisper ? 'italic' : 'normal'}
        fontSize={fs}
        letterSpacing={isShout ? '0.4' : '0.1'}
      >
        {lines.map((line, li) => (
          <tspan key={li} x={cx} dy={li === 0 ? 0 : lineH}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}

/**
 * Panel-safe editorial narration caption box with generous text-width measurement so nothing ever overflows.
 */
function SvgCaptionBox({
  text,
  pos = 'tl',
  rect,
  style,
}: {
  text: string;
  pos?: ComicPanel['captionPos'];
  rect: PanelRect;
  style: ComicArtStyle;
}) {
  const meta = getComicStyleMeta(style);
  const fs = Math.round(Math.max(14, Math.min(19, Math.min(rect.w, rect.h) * 0.032)));
  const maxBoxW = Math.min(rect.w - 36, 560);
  const charW = fs * 0.72; // Generous bold uppercase Inter glyph width
  const maxChars = Math.max(16, Math.floor((maxBoxW - 32) / charW));
  const lines = wrapTextLines(text.toUpperCase(), maxChars);
  const longest = Math.max(...lines.map(l => l.length), 6);
  const lineH = fs * 1.28;
  const bw = Math.min(maxBoxW, Math.max(120, longest * charW + 34));
  const bh = lines.length * lineH + 20;
  const pad = 16;

  const x = pos === 'tr' || pos === 'br' ? rect.x + rect.w - bw - pad : rect.x + pad;
  const y = pos === 'bl' || pos === 'br' ? rect.y + rect.h - bh - pad : rect.y + pad;

  return (
    <g>
      <rect x={x + 4} y={y + 4} width={bw} height={bh} fill="rgba(0,0,0,0.28)" />
      <rect
        x={x}
        y={y}
        width={bw}
        height={bh}
        fill={meta.captionBg}
        stroke={style === 'noir_ink' ? '#0C0D10' : meta.inkColor}
        strokeWidth={3.2}
      />
      <text
        x={x + 15}
        y={y + 10 + fs * 0.92}
        fill={meta.captionText}
        fontFamily="'Inter', sans-serif"
        fontWeight="700"
        fontSize={fs}
        letterSpacing="0.6"
      >
        {lines.map((line, i) => (
          <tspan key={i} x={x + 15} dy={i === 0 ? 0 : lineH}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}

/**
 * Panel-safe bold Bangers SFX lettering clamped inside the panel.
 */
function SvgSfx({
  sfx,
  rect,
  accent,
  ink,
  style,
}: {
  sfx: NonNullable<ComicPanel['sfx']>;
  rect: PanelRect;
  accent: string;
  ink: string;
  style: ComicArtStyle;
}) {
  const baseFs = Math.min(rect.w, rect.h) * 0.095 * (sfx.size ? Math.min(sfx.size / 1.7, 1.35) : 1);
  const fs = Math.round(Math.max(30, Math.min(82, baseFs)));
  const estHalfW = sfx.text.length * fs * 0.34;
  const padX = Math.min(rect.w * 0.44, estHalfW + 18);
  const padY = Math.min(rect.h * 0.4, fs * 0.72 + 14);
  const cx = Math.max(rect.x + padX, Math.min(rect.x + rect.w - padX, rect.x + (sfx.x / 1000) * rect.w));
  const cy = Math.max(rect.y + padY, Math.min(rect.y + rect.h - padY, rect.y + (sfx.y / 1000) * rect.h));

  const fill = style === 'anime' ? '#FFFFFF' : style === 'pencil' ? '#FAF6EC' : adaptColor(sfx.color || accent, style, accent);
  const stroke = style === 'noir_ink' ? '#08090C' : ink;
  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${sfx.rotation ?? -9}) skewX(-6)`}>
      <text
        x={4}
        y={5}
        textAnchor="middle"
        fontFamily="'Bangers', 'Anton', sans-serif"
        fontSize={fs}
        letterSpacing="3"
        fill={stroke}
        opacity={0.75}
      >
        {sfx.text.toUpperCase()}
      </text>
      <text
        x={0}
        y={0}
        textAnchor="middle"
        fontFamily="'Bangers', 'Anton', sans-serif"
        fontSize={fs}
        letterSpacing="3"
        fill={fill}
        stroke={stroke}
        strokeWidth={Math.max(6, Math.round(fs * 0.16))}
        strokeLinejoin="round"
        paintOrder="stroke fill"
      >
        {sfx.text.toUpperCase()}
      </text>
    </g>
  );
}

function renderCustomVectorLayer(
  layer: ComicCustomVectorLayer,
  style: ComicArtStyle,
  ink: string,
  accent: string,
  uid: string
) {
  const fill = layer.fill && layer.fill !== 'none' ? adaptColor(layer.fill, style, accent) : 'none';
  const stroke = layer.stroke && layer.stroke !== 'none' ? adaptColor(layer.stroke, style, ink) : 'none';
  const sw = layer.strokeWidth ?? 3;
  const op = layer.opacity ?? 1;
  const filter = layer.glow ? `url(#softglow-${uid})` : undefined;

  switch (layer.primitive || (layer.d ? 'path' : 'circle')) {
    case 'path':
      return layer.d ? (
        <path
          key={layer.id}
          d={layer.d}
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={op}
          filter={filter}
        />
      ) : null;
    case 'polygon':
      return layer.points ? (
        <polygon key={layer.id} points={layer.points} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" opacity={op} filter={filter} />
      ) : null;
    case 'circle':
      return (
        <circle key={layer.id} cx={layer.x ?? 500} cy={layer.y ?? 500} r={layer.radius ?? 60} fill={fill} stroke={stroke} strokeWidth={sw} opacity={op} filter={filter} />
      );
    case 'ellipse':
      return (
        <ellipse
          key={layer.id}
          cx={layer.x ?? 500}
          cy={layer.y ?? 500}
          rx={(layer.width ?? 140) / 2}
          ry={(layer.height ?? 80) / 2}
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          opacity={op}
          filter={filter}
        />
      );
    case 'rect': {
      const w = layer.width ?? 120;
      const h = layer.height ?? 100;
      return (
        <rect
          key={layer.id}
          x={(layer.x ?? 500) - w / 2}
          y={(layer.y ?? 500) - h / 2}
          width={w}
          height={h}
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          opacity={op}
          filter={filter}
        />
      );
    }
    case 'line':
      return (
        <line
          key={layer.id}
          x1={layer.x ?? 100}
          y1={layer.y ?? 100}
          x2={layer.x2 ?? 900}
          y2={layer.y2 ?? 900}
          stroke={stroke !== 'none' ? stroke : ink}
          strokeWidth={sw}
          strokeLinecap="round"
          opacity={op}
          filter={filter}
        />
      );
    default:
      return null;
  }
}

function renderReactionSymbol(
  sym: ComicReactionSymbol,
  idx: number,
  style: ComicArtStyle,
  ink: string
) {
  const sc = sym.scale ?? 1;
  const col = adaptColor(sym.color || (sym.type === 'anger_vein' ? '#E63946' : sym.type === 'sweat_drop' ? '#58C4FF' : '#FFD93D'), style, ink);
  return (
    <g key={idx} transform={`translate(${sym.x}, ${sym.y}) scale(${sc})`}>
      {sym.type === 'anger_vein' && (
        <g stroke={col} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M -28 -6 Q -8 -8 -6 -28" />
          <path d="M 28 -6 Q 8 -8 6 -28" />
          <path d="M -28 6 Q -8 8 -6 28" />
          <path d="M 28 6 Q 8 8 6 28" />
        </g>
      )}
      {sym.type === 'sweat_drop' && (
        <path d="M 0 -30 Q 22 4 16 18 A 17 17 0 1 1 -16 18 Q -22 4 0 -30 Z" fill={col} stroke={ink} strokeWidth={3.5} />
      )}
      {sym.type === 'spark_shock' && (
        <g stroke={ink} strokeWidth={5} strokeLinecap="round">
          <line x1={-32} y1={-12} x2={-54} y2={-24} />
          <line x1={-28} y1={4} x2={-56} y2={6} />
          <line x1={32} y1={-12} x2={54} y2={-24} />
          <line x1={28} y1={4} x2={56} y2={6} />
        </g>
      )}
      {sym.type === 'question_mark' && (
        <text x={0} y={24} textAnchor="middle" fontFamily="'Bangers', sans-serif" fontSize="82" fill={col} stroke={ink} strokeWidth={8} paintOrder="stroke fill">?</text>
      )}
      {sym.type === 'exclaim_burst' && (
        <text x={0} y={26} textAnchor="middle" fontFamily="'Bangers', sans-serif" fontSize="88" fill={col} stroke={ink} strokeWidth={8} paintOrder="stroke fill">!!</text>
      )}
      {sym.type === 'glowing_eye_trail' && (
        <path d="M -40 0 Q 0 -18 45 0 Q 0 12 -40 0 Z" fill={col} opacity={0.88} />
      )}
    </g>
  );
}

function renderPanelFx(
  fx: ComicPanel['fx'],
  accent: string,
  ink: string,
  uid: string,
  style: ComicArtStyle,
  focalX = 500,
  focalY = 500
) {
  const starFill = adaptColor('#FFFCEB', style, '#FFFFFF');
  const sparkCol = adaptColor('#FFD07A', style, accent);
  const boltCol = adaptColor('#FFF39C', style, '#FFFFFF');
  const boltGlow = adaptColor('#38C5FF', style, ink);
  const petalCol = adaptColor('#FFD4DC', style, '#F0EAE0');
  const rainCol = adaptColor('#E8F4FA', style, '#FFFFFF');

  switch (fx) {
    case 'speed_lines':
      // Authentic Shonen Jump tapered triangular action speedlines converging at focalX, focalY!
      return (
        <g opacity={style === 'anime' ? 0.72 : 0.56}>
          {Array.from({ length: 42 }).map((_, i) => {
            const angle = (i / 42) * Math.PI * 2 + (i % 2) * 0.03;
            const spread = i % 3 === 0 ? 0.032 : 0.015;
            const rIn = 235 + (i % 4) * 58;
            const rOut = 920;
            const xTip = focalX + Math.cos(angle) * rIn;
            const yTip = focalY + Math.sin(angle) * rIn;
            const x1 = focalX + Math.cos(angle - spread) * rOut;
            const y1 = focalY + Math.sin(angle - spread) * rOut;
            const x2 = focalX + Math.cos(angle + spread) * rOut;
            const y2 = focalY + Math.sin(angle + spread) * rOut;
            const col = style === 'colorful_anime' || style === '3d' ? '#FFFFFF' : ink;
            return <polygon key={i} points={`${xTip.toFixed(0)},${yTip.toFixed(0)} ${x1.toFixed(0)},${y1.toFixed(0)} ${x2.toFixed(0)},${y2.toFixed(0)}`} fill={col} />;
          })}
        </g>
      );

    case 'screen_crack':
      return (
        <g stroke={style === 'colorful_anime' || style === '3d' ? '#FFFFFF' : ink} fill="none" strokeLinecap="round" opacity={0.82}>
          <path d={`M ${focalX} ${focalY} L ${focalX - 180} ${focalY - 140} L ${focalX - 360} ${focalY - 290}`} strokeWidth={6} />
          <path d={`M ${focalX} ${focalY} L ${focalX + 210} ${focalY - 120} L ${focalX + 410} ${focalY - 220}`} strokeWidth={5} />
          <path d={`M ${focalX} ${focalY} L ${focalX + 160} ${focalY + 210} L ${focalX + 310} ${focalY + 390}`} strokeWidth={6} />
          <path d={`M ${focalX} ${focalY} L ${focalX - 220} ${focalY + 180} L ${focalX - 390} ${focalY + 290}`} strokeWidth={5} />
          <path d={`M ${focalX - 110} ${focalY - 88} L ${focalX + 80} ${focalY - 46} L ${focalX + 95} ${focalY + 120} L ${focalX - 130} ${focalY + 105} Z`} strokeWidth={3} />
        </g>
      );

    case 'crosshatch_shadow':
      return (
        <g opacity={0.45}>
          <rect x={0} y={0} width={1000} height={1000} fill={`url(#hatch-${uid.split('-')[0]})`} />
          <rect x={0} y={0} width={1000} height={1000} fill={`url(#hatch2-${uid.split('-')[0]})`} />
        </g>
      );

    case 'beta_flash':
      return (
        <g>
          {Array.from({ length: 32 }).map((_, i) => {
            const a1 = (i / 32) * Math.PI * 2;
            const a2 = a1 + 0.095;
            const rIn = i % 2 === 0 ? 310 : 370;
            const rOut = 840;
            return (
              <polygon
                key={i}
                points={`${500 + Math.cos(a1) * rOut},${500 + Math.sin(a1) * rOut} ${500 + Math.cos(a2) * rOut},${500 + Math.sin(a2) * rOut} ${500 + Math.cos((a1 + a2) / 2) * rIn},${500 + Math.sin((a1 + a2) / 2) * rIn}`}
                fill={i % 2 === 0 ? ink : '#FFFFFF'}
                opacity={i % 2 === 0 ? 0.36 : 0.5}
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
              const r = i % 2 === 0 ? 500 : 285;
              return `${(500 + Math.cos(a) * r).toFixed(0)},${(500 + Math.sin(a) * r).toFixed(0)}`;
            })
            .join(' ')}
          fill="none"
          stroke={style === 'pencil' ? ink : '#FFFFFF'}
          strokeWidth={7}
          opacity={0.72}
        />
      );

    case 'lightning_arcs':
      return (
        <g stroke={boltCol} strokeWidth={7} fill="none" strokeLinecap="round">
          <path d="M 140 120 L 200 260 L 150 340 L 245 480" />
          <path d="M 860 130 L 800 270 L 850 350 L 750 490" />
          <path d="M 140 120 L 200 260 L 150 340 L 245 480" stroke={boltGlow} strokeWidth={3} />
          <path d="M 860 130 L 800 270 L 850 350 L 750 490" stroke={boltGlow} strokeWidth={3} />
        </g>
      );

    case 'smoke_poof':
      // Low billowing smoke bank around feet so characters & clones remain clearly visible!
      return (
        <g opacity={0.78}>
          {[
            [110, 860, 85], [260, 835, 92], [740, 840, 92], [890, 865, 84],
            [500, 885, 88],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={adaptColor('#FFFFFF', style, '#F0EAE0')} stroke={ink} strokeWidth={3.5} />
          ))}
        </g>
      );

    case 'rain':
      return (
        <g opacity={0.55}>
          {Array.from({ length: 34 }).map((_, i) => {
            const rx = ((i * 73) % 1040) - 20;
            const ry = (i * 119) % 1000;
            return <line key={i} x1={rx} y1={ry} x2={rx - 44} y2={ry + 125} stroke={rainCol} strokeWidth={2.5} strokeLinecap="round" />;
          })}
        </g>
      );

    case 'petals':
      return (
        <g>
          {Array.from({ length: 16 }).map((_, i) => (
            <ellipse
              key={i}
              cx={(i * 97 + 40) % 980}
              cy={(i * 131 + 20) % 960}
              rx={12}
              ry={5.5}
              fill={i % 2 === 0 ? petalCol : '#FFFFFF'}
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
          {fx === 'lens_flare' && <circle cx={730} cy={220} r={200} fill={`url(#flare-${uid})`} opacity={0.55} />}
          {Array.from({ length: 12 }).map((_, i) => {
            const sx = ((i * 113 + 70) % 900) + 50;
            const sy = ((i * 89 + 50) % 860) + 50;
            const sz = 10 + (i % 3) * 8;
            return (
              <path
                key={i}
                d={`M ${sx} ${sy - sz} L ${sx + 3.5} ${sy - 3.5} L ${sx + sz} ${sy} L ${sx + 3.5} ${sy + 3.5} L ${sx} ${sy + sz} L ${sx - 3.5} ${sy + 3.5} L ${sx - sz} ${sy} L ${sx - 3.5} ${sy - 3.5} Z`}
                fill={starFill}
                opacity={style === 'pencil' ? 0.6 : 0.9}
              />
            );
          })}
        </g>
      );

    case 'embers':
      return (
        <g>
          {Array.from({ length: 20 }).map((_, i) => (
            <circle key={i} cx={(i * 83 + 30) % 980} cy={(i * 107 + 15) % 960} r={4.5 + (i % 4) * 2.2} fill={i % 2 === 0 ? sparkCol : accent} opacity={0.85} />
          ))}
        </g>
      );

    case 'snow':
      return (
        <g>
          {Array.from({ length: 28 }).map((_, i) => (
            <circle key={i} cx={(i * 67 + 20) % 990} cy={(i * 93 + 10) % 990} r={4.5 + (i % 3) * 2.5} fill="#FFFFFF" opacity={0.82} />
          ))}
        </g>
      );

    case 'halftone_heavy':
      return <rect x={0} y={0} width={1000} height={1000} fill={`url(#ht-${uid})`} opacity={0.45} />;

    default:
      return null;
  }
}

export default function ComicPageRenderer({
  page,
  characters,
  artStyle,
  bookTitle,
  compact = false,
  animateDraw = false,
}: ComicPageRendererProps) {
  const uid = useId().replace(/:/g, '');
  const meta = getComicStyleMeta(artStyle);
  const ink = artStyle === '3d' ? '#141822' : artStyle === 'noir_ink' ? '#0B0C0F' : meta.inkColor;
  const rects = computePanelRects(page.layout, page.panels.length);

  return (
    <motion.article
      className={`comic-page-sheet art-${artStyle} ${compact ? 'is-compact' : ''}`}
      initial={animateDraw ? { opacity: 0.4 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22 }}
      style={{
        background: meta.paperBg,
        color: meta.inkColor,
      }}
    >
      <svg
        className="comic-fullpage-svg"
        viewBox={`0 0 ${PAGE_W} ${PAGE_H}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`${bookTitle || 'Comic'} page ${page.pageNumber}: ${page.title}`}
      >
        <defs>
          <pattern id={`ht-${uid}`} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="2.2" fill={ink} opacity="0.28" />
            <circle cx="12" cy="12" r="1.8" fill={ink} opacity="0.2" />
          </pattern>
          <pattern id={`hatch-${uid}`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(36)">
            <line x1="0" y1="0" x2="0" y2="12" stroke="#302C26" strokeWidth="1.2" opacity="0.28" />
          </pattern>
          {page.panels.map((panel, i) => {
            const skyTop = adaptColor(panel.skyTop, artStyle, '#2B72B8');
            const skyBottom = adaptColor(panel.skyBottom, artStyle, '#A3D5F7');
            const accent = adaptColor(panel.accent, artStyle, meta.accent);
            const r = rects[i] || rects[0];
            return (
              <g key={panel.id}>
                <linearGradient id={`sky-${uid}-${i}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={skyTop} />
                  {panel.skyMid && <stop offset="52%" stopColor={adaptColor(panel.skyMid, artStyle, skyBottom)} />}
                  <stop offset="100%" stopColor={skyBottom} />
                </linearGradient>
                <radialGradient id={`flare-${uid}-${i}`}>
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
                  <stop offset="45%" stopColor={accent} stopOpacity="0.35" />
                  <stop offset="100%" stopColor={accent} stopOpacity="0" />
                </radialGradient>
                <clipPath id={`clip-${uid}-${i}`}>
                  {r.clipPolygon ? (
                    <polygon points={r.clipPolygon} />
                  ) : (
                    <rect x={r.x} y={r.y} width={r.w} height={r.h} />
                  )}
                </clipPath>
              </g>
            );
          })}
        </defs>

        {/* Paper Sheet Background */}
        <rect x={0} y={0} width={PAGE_W} height={PAGE_H} fill={meta.paperBg} />

        {/* Subtle Printed Header */}
        {!compact && (
          <g fontFamily="'JetBrains Mono', monospace" fontSize="14" fontWeight="600" letterSpacing="1.8" fill={meta.inkColor} opacity={0.68}>
            <text x={ART_X} y={36}>
              {(bookTitle || 'ISSUE #1').toUpperCase().slice(0, 38)}
            </text>
            <text x={ART_X + ART_W} y={36} textAnchor="end">
              {page.title.toUpperCase().slice(0, 30)}
            </text>
          </g>
        )}

        {/* Comic Panels */}
        {page.panels.map((panel, i) => {
          const r = rects[i] || rects[0];
          const skyTop = adaptColor(panel.skyTop, artStyle, '#2B72B8');
          const accent = adaptColor(panel.accent, artStyle, meta.accent);

          // COVER transform for edge-to-edge full-bleed sky & scenery
          const coverScale = Math.max(r.w / 1000, r.h / 1000);
          // FIT transform for foreground characters/props/clashes so NOTHING ever slices off!
          const fitScale = Math.min(r.w / 1000, r.h / 1000);
          const charScale = Math.min(coverScale * 0.88, fitScale * (r.w > r.h * 1.4 ? 1.18 : 1.05));
          const panelCenterX = r.x + r.w / 2;
          const panelCenterY = r.y + r.h / 2;

          return (
            <g key={panel.id}>
              <g clipPath={`url(#clip-${uid}-${i})`}>
                {/* 1. Full-bleed sky background */}
                <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={`url(#sky-${uid}-${i})`} />

                {/* 2. Paper / halftone / hatching texture */}
                {artStyle === 'anime' && <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={`url(#ht-${uid})`} opacity={0.44} />}
                {artStyle === 'pencil' && <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={`url(#hatch-${uid})`} opacity={0.55} />}
                {artStyle === 'watercolor' && (
                  <g opacity={0.25}>
                    <circle cx={r.x + r.w * 0.24} cy={r.y + r.h * 0.25} r={r.w * 0.4} fill={accent} />
                    <circle cx={r.x + r.w * 0.8} cy={r.y + r.h * 0.72} r={r.w * 0.42} fill={skyTop} />
                  </g>
                )}

                {panel.lighting === 'backlit' && (
                  <circle cx={panelCenterX} cy={panelCenterY} r={Math.min(r.w, r.h) * 0.48} fill="#FFFFFF" opacity={0.26} />
                )}

                {/* 3. Scenery, Custom BG Vector Art & Multi-Stacked FX */}
                <g transform={`translate(${panelCenterX + (panel.camera?.panX ?? 0)}, ${panelCenterY + (panel.camera?.panY ?? 0)}) rotate(${panel.camera?.dutchAngle ?? 0}) scale(${coverScale * (panel.camera?.zoom ?? 1)}) translate(-500, -500)`}>
                  {(panel.customLayers || [])
                    .filter(l => l.layer === 'bg')
                    .map(l => renderCustomVectorLayer(l, artStyle, ink, accent, uid))}
                  {panel.sceneElements.map((el, ei) => renderComicSceneElement(el, ei, artStyle, ink, accent))}
                  {renderPanelFx(panel.fx, accent, ink, `${uid}-${i}`, artStyle, panel.camera?.focalX, panel.camera?.focalY)}
                  {(panel.extraFx || []).map((efx, efi) => (
                    <g key={efi}>
                      {renderPanelFx(efx, accent, ink, `${uid}-${i}-e${efi}`, artStyle, panel.camera?.focalX, panel.camera?.focalY)}
                    </g>
                  ))}
                  {(panel.customLayers || [])
                    .filter(l => l.layer === 'mid')
                    .map(l => renderCustomVectorLayer(l, artStyle, ink, accent, uid))}
                </g>

                {/* 4. Characters + Manga Symbols + Custom FG Vector Ink — fit-scaled so NOTHING crops! */}
                <g transform={`translate(${panelCenterX}, ${r.y + r.h * 0.96}) scale(${charScale}) translate(-500, -940)`}>
                  {panel.characters.map((pc, ci) => {
                    const rig =
                      characters.find(c => c.id === pc.characterId || c.name.toLowerCase() === pc.characterId.toLowerCase()) ||
                      characters[ci % Math.max(characters.length, 1)];
                    if (!rig) return null;
                    return <ComicCharacterActor key={`${pc.characterId}-${ci}`} placement={pc} rig={rig} style={artStyle} ink={ink} />;
                  })}
                  {(panel.symbols || []).map((sym, si) => renderReactionSymbol(sym, si, artStyle, ink))}
                  {(panel.customLayers || [])
                    .filter(l => l.layer === 'fg')
                    .map(l => renderCustomVectorLayer(l, artStyle, ink, accent, uid))}
                </g>

                {/* Noir diagonal shadows */}
                {artStyle === 'noir_ink' && (
                  <g opacity={0.14}>
                    {[0.14, 0.36, 0.58, 0.8].map(f => (
                      <rect key={f} x={r.x - 40} y={r.y + r.h * f} width={r.w + 80} height={18} fill="#000000" transform={`skewY(-5)`} />
                    ))}
                  </g>
                )}

                {/* 5. Panel-Safe SVG Lettering (Captions, SFX, Speech Bubbles with tails) */}
                {!compact && panel.caption && (
                  <SvgCaptionBox text={panel.caption} pos={panel.captionPos} rect={r} style={artStyle} />
                )}
                {!compact && panel.sfx && (
                  <SvgSfx sfx={panel.sfx} rect={r} accent={accent} ink={ink} style={artStyle} />
                )}
                {!compact &&
                  panel.dialogues.map(d => (
                    <SvgSpeechBubble key={d.id} d={d} rect={r} style={artStyle} />
                  ))}
              </g>

              {/* Crisp Outer Ink Panel Border */}
              {(panel.clipPolygonPoints || r.clipPolygon) ? (
                <polygon
                  points={panel.clipPolygonPoints || r.clipPolygon}
                  fill="none"
                  stroke={artStyle === 'noir_ink' ? '#2B2E36' : artStyle === '3d' ? '#2F3847' : meta.inkColor}
                  strokeWidth={5.5}
                />
              ) : (
                <rect
                  x={r.x}
                  y={r.y}
                  width={r.w}
                  height={r.h}
                  fill="none"
                  stroke={artStyle === 'noir_ink' ? '#2B2E36' : artStyle === '3d' ? '#2F3847' : meta.inkColor}
                  strokeWidth={5.5}
                />
              )}
            </g>
          );
        })}

        {/* Subtle tactile archival paper tooth grain across the printed page */}
        <rect
          x={0}
          y={0}
          width={PAGE_W}
          height={PAGE_H}
          filter={`url(#paper-${uid})`}
          opacity={artStyle === 'pencil' ? 0.08 : artStyle === 'watercolor' ? 0.075 : 0.04}
          pointerEvents="none"
        />

        {/* Printed Page Folio */}
        <text
          x={PAGE_W / 2}
          y={PAGE_H - 18}
          textAnchor="middle"
          fontFamily="'JetBrains Mono', monospace"
          fontSize="16"
          fontWeight="700"
          letterSpacing="2"
          fill={meta.inkColor}
          opacity={0.62}
        >
          {String(page.pageNumber).padStart(2, '0')}
        </text>
      </svg>
    </motion.article>
  );
}
