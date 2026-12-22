import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type {
  AnimationClip,
  CameraFocus,
  CanvasDrawElement,
  Character,
  CharacterOnStage,
  FxClipType,
  SketchPoint,
  SketchStroke,
  StageScene,
} from '../lib/types';

interface LiveCanvasProps {
  scene: StageScene | null;
  characters: Record<string, Character>;
  activeCharacterId?: string;
  cameraFocus?: CameraFocus;
  fxTrigger?: FxClipType;
  fxTriggerKey?: string;
  replayKey?: number;
  letterbox?: boolean;
  sketchMode?: boolean;
  brushColor?: string;
  brushWidth?: number;
  brushGlow?: boolean;
  sketches?: SketchStroke[];
  onAddStroke?: (stroke: SketchStroke) => void;
  minimal?: boolean;
  children?: React.ReactNode;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  rot: number;
  vrot: number;
  color: string;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  color: string;
}

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function buildCityPath(x: number, y: number, w: number, h: number, seed = 42): string {
  const rand = seededRandom(seed);
  const startX = x - w / 2;
  const endX = x + w / 2;
  const baseY = y + h * 0.35;
  let d = `M ${startX} ${baseY} `;
  let cx = startX;
  while (cx < endX) {
    const bw = 24 + rand() * 52;
    const bh = 25 + rand() * h * 0.92;
    const topY = baseY - bh;
    d += `L ${cx} ${topY} L ${Math.min(cx + bw, endX)} ${topY} `;
    if (rand() > 0.65 && bw > 34) {
      // Subtle spire
      const mid = cx + bw * 0.5;
      d += `L ${mid - 3} ${topY - 18} L ${mid + 3} ${topY - 18} L ${Math.min(cx + bw, endX)} ${topY} `;
    }
    const gap = rand() > 0.72 ? 6 + rand() * 14 : 0;
    d += `L ${Math.min(cx + bw, endX)} ${baseY - bh * (0.2 + rand() * 0.35)} `;
    cx += bw + gap;
  }
  d += `L ${endX} ${baseY + 280} L ${startX} ${baseY + 280} Z`;
  return d;
}

function buildMountainPath(x: number, y: number, w: number, h: number, seed = 17): string {
  const rand = seededRandom(seed);
  const startX = x - w / 2;
  const endX = x + w / 2;
  const baseY = y + h * 0.3;
  const steps = 12;
  let d = `M ${startX} ${baseY + 260} L ${startX} ${baseY - h * 0.25} `;
  for (let i = 1; i < steps; i++) {
    const px = startX + (w / steps) * i;
    const ridge = (i % 2 === 1 ? 0.55 + rand() * 0.45 : 0.18 + rand() * 0.32) * h;
    d += `L ${px.toFixed(1)} ${(baseY - ridge).toFixed(1)} `;
  }
  d += `L ${endX} ${baseY - h * 0.22} L ${endX} ${baseY + 260} Z`;
  return d;
}

function buildTreePath(x: number, y: number, w: number, h: number): string {
  const trunkTop = y - h * 0.48;
  return [
    `M ${x - w * 0.05} ${y}`,
    `Q ${x - w * 0.03} ${y - h * 0.3} ${x - w * 0.02} ${trunkTop}`,
    `Q ${x - w * 0.28} ${y - h * 0.56} ${x - w * 0.42} ${y - h * 0.48}`,
    `Q ${x - w * 0.18} ${y - h * 0.68} ${x - w * 0.04} ${y - h * 0.64}`,
    `Q ${x - w * 0.32} ${y - h * 0.85} ${x - w * 0.16} ${y - h * 0.88}`,
    `Q ${x} ${y - h * 1.02} ${x + w * 0.18} ${y - h * 0.88}`,
    `Q ${x + w * 0.44} ${y - h * 0.82} ${x + w * 0.14} ${y - h * 0.68}`,
    `Q ${x + w * 0.46} ${y - h * 0.58} ${x + w * 0.28} ${y - h * 0.44}`,
    `Q ${x + w * 0.12} ${y - h * 0.52} ${x + w * 0.04} ${trunkTop}`,
    `Q ${x + w * 0.05} ${y - h * 0.25} ${x + w * 0.07} ${y} Z`,
  ].join(' ');
}

function getAnimStyle(el: CanvasDrawElement): React.CSSProperties {
  const dur = `${el.animDuration || 3.5}s`;
  const delay = `${el.animDelay || 0}s`;
  const common: React.CSSProperties = {
    transformBox: 'fill-box',
    transformOrigin: 'center',
  };

  switch (el.animation) {
    case 'pulse':
      return { ...common, animation: `lc-pulse ${dur} ease-in-out ${delay} infinite` };
    case 'breathe':
      return { ...common, animation: `lc-breathe ${dur} ease-in-out ${delay} infinite` };
    case 'float':
      return { ...common, animation: `lc-float ${dur} ease-in-out ${delay} infinite` };
    case 'drift':
      return { ...common, animation: `lc-drift ${dur} ease-in-out ${delay} infinite` };
    case 'spin':
      return { ...common, animation: `lc-spin ${Math.max(el.animDuration || 16, 4)}s linear ${delay} infinite` };
    case 'sway':
      return { ...common, transformOrigin: 'bottom center', animation: `lc-sway ${dur} ease-in-out ${delay} infinite` };
    case 'flicker':
      return { ...common, animation: `lc-flicker ${dur} ease-in-out ${delay} infinite` };
    case 'orbit':
      return { ...common, animation: `lc-orbit ${dur} linear ${delay} infinite` };
    case 'wave':
      return { ...common, animation: `lc-wave ${dur} ease-in-out ${delay} infinite` };
    case 'shake':
      return { ...common, animation: `lc-shake ${Math.min(el.animDuration || 0.8, 1.5)}s ease-in-out ${delay} infinite` };
    case 'fade_in':
      return { ...common, animation: `lc-fade-in ${dur} ease-out ${delay} both` };
    default:
      return common;
  }
}

function DrawElementSvg({ el, accent }: { el: CanvasDrawElement; accent: string }) {
  const stroke = el.stroke || accent;
  const fill = el.fill ?? 'none';
  const sw = el.strokeWidth ?? 2;
  const opacity = el.opacity ?? 0.78;
  const style = getAnimStyle(el);
  const filter = el.glow && el.glow > 2 ? `url(#lc-glow-${el.glow > 20 ? 'lg' : 'sm'})` : undefined;
  const transform = el.rotation || (el.scale && el.scale !== 1)
    ? `translate(${el.x} ${el.y}) rotate(${el.rotation || 0}) scale(${el.scale || 1}) translate(${-el.x} ${-el.y})`
    : undefined;

  const isDrawIn = el.animation === 'draw_in';
  const drawProps = isDrawIn
    ? {
        initial: { pathLength: 0, opacity: 0 },
        animate: { pathLength: 1, opacity },
        transition: {
          pathLength: { duration: Math.min(el.animDuration || 2.8, 5), delay: el.animDelay || 0, ease: 'easeInOut' as const },
          opacity: { duration: 0.45, delay: el.animDelay || 0 },
        },
      }
    : {
        initial: { opacity: 0 },
        animate: { opacity },
        transition: { duration: 0.9, delay: Math.min(el.animDelay || 0, 1.5) },
      };

  switch (el.type) {
    case 'path':
      if (!el.d) return null;
      return (
        <g transform={transform} filter={filter} style={style}>
          <motion.path
            d={el.d}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinecap="round"
            strokeLinejoin="round"
            {...drawProps}
          />
        </g>
      );

    case 'circle':
      return (
        <g transform={transform} filter={filter} style={style}>
          <motion.circle
            cx={el.x}
            cy={el.y}
            r={el.radius || 55}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            {...drawProps}
          />
        </g>
      );

    case 'ring':
      return (
        <g transform={transform} filter={filter} style={style}>
          <motion.circle
            cx={el.x}
            cy={el.y}
            r={el.radius || 90}
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
            strokeDasharray="10 6"
            {...drawProps}
          />
          <motion.circle
            cx={el.x}
            cy={el.y}
            r={(el.radius || 90) * 0.78}
            fill="none"
            stroke={stroke}
            strokeWidth={Math.max(sw * 0.55, 0.8)}
            opacity={opacity * 0.55}
            {...drawProps}
          />
        </g>
      );

    case 'ellipse':
      return (
        <g transform={transform} filter={filter} style={style}>
          <motion.ellipse
            cx={el.x}
            cy={el.y}
            rx={(el.width || 160) / 2}
            ry={(el.height || 80) / 2}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            {...drawProps}
          />
        </g>
      );

    case 'rect': {
      const w = el.width || 140;
      const h = el.height || 100;
      return (
        <g transform={transform} filter={filter} style={style}>
          <motion.rect
            x={el.x - w / 2}
            y={el.y - h / 2}
            width={w}
            height={h}
            rx={6}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            {...drawProps}
          />
        </g>
      );
    }

    case 'polygon':
      if (!el.points) return null;
      return (
        <g transform={transform} filter={filter} style={style}>
          <motion.polygon
            points={el.points}
            fill={fill}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinejoin="round"
            {...drawProps}
          />
        </g>
      );

    case 'line':
      return (
        <g transform={transform} filter={filter} style={style}>
          <motion.line
            x1={el.x}
            y1={el.y}
            x2={el.x2 ?? el.x + 220}
            y2={el.y2 ?? el.y}
            stroke={stroke}
            strokeWidth={sw}
            strokeLinecap="round"
            {...drawProps}
          />
        </g>
      );

    case 'curve': {
      const d = `M ${el.x} ${el.y} Q ${el.cx ?? (el.x + (el.x2 ?? el.x + 240)) / 2} ${el.cy ?? el.y - 120} ${el.x2 ?? el.x + 240} ${el.y2 ?? el.y}`;
      return (
        <g transform={transform} filter={filter} style={style}>
          <motion.path d={d} fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" {...drawProps} />
        </g>
      );
    }

    case 'glow_orb':
    case 'sun_moon': {
      const r = el.radius || 58;
      const orbColor = fill !== 'none' ? fill : accent;
      const gradId = `lc-orb-${el.id}`;
      return (
        <g transform={transform} style={style}>
          <defs>
            <radialGradient id={gradId}>
              <stop offset="0%" stopColor={orbColor} stopOpacity={opacity} />
              <stop offset="45%" stopColor={orbColor} stopOpacity={opacity * 0.35} />
              <stop offset="100%" stopColor={orbColor} stopOpacity={0} />
            </radialGradient>
          </defs>
          <motion.circle
            cx={el.x}
            cy={el.y}
            r={r * 2.6}
            fill={`url(#${gradId})`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, delay: el.animDelay || 0 }}
          />
          {el.type === 'sun_moon' && (
            <motion.circle
              cx={el.x}
              cy={el.y}
              r={r}
              fill={orbColor}
              filter="url(#lc-glow-sm)"
              initial={{ opacity: 0 }}
              animate={{ opacity: Math.min(opacity + 0.1, 0.95) }}
              transition={{ duration: 1.2, delay: el.animDelay || 0 }}
            />
          )}
        </g>
      );
    }

    case 'spotlight': {
      const w = el.width || 240;
      const h = el.height || 560;
      const spotColor = fill !== 'none' ? fill : accent;
      const gradId = `lc-spot-${el.id}`;
      return (
        <g transform={transform} style={style}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={spotColor} stopOpacity={opacity * 1.1} />
              <stop offset="100%" stopColor={spotColor} stopOpacity={0} />
            </linearGradient>
          </defs>
          <motion.polygon
            points={`${el.x - 16},${el.y - 60} ${el.x + 16},${el.y - 60} ${el.x + w * 0.65},${el.y + h} ${el.x - w * 0.65},${el.y + h}`}
            fill={`url(#${gradId})`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5, delay: el.animDelay || 0 }}
          />
        </g>
      );
    }

    case 'silhouette_city': {
      const d = buildCityPath(el.x, el.y, el.width || 1040, el.height || 240, el.seed || 42);
      return (
        <motion.path
          d={d}
          fill={fill !== 'none' ? fill : '#0C1118'}
          stroke={el.stroke || 'none'}
          strokeWidth={el.strokeWidth || 1}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity, y: 0 }}
          transition={{ duration: 1.3, delay: el.animDelay || 0 }}
          style={style}
        />
      );
    }

    case 'silhouette_mountain': {
      const d = buildMountainPath(el.x, el.y, el.width || 1080, el.height || 240, el.seed || 17);
      return (
        <motion.path
          d={d}
          fill={fill !== 'none' ? fill : '#0C141E'}
          stroke={el.stroke || 'none'}
          strokeWidth={el.strokeWidth || 0.8}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity, y: 0 }}
          transition={{ duration: 1.4, delay: el.animDelay || 0 }}
          style={style}
        />
      );
    }

    case 'silhouette_tree': {
      const d = buildTreePath(el.x, el.y, el.width || 180, el.height || 280);
      return (
        <motion.path
          d={d}
          fill={fill !== 'none' ? fill : '#0A0D12'}
          stroke={el.stroke || 'none'}
          strokeWidth={0.8}
          initial={{ opacity: 0 }}
          animate={{ opacity }}
          transition={{ duration: 1.1, delay: el.animDelay || 0 }}
          style={style}
        />
      );
    }

    case 'water_reflection': {
      const w = el.width || 1040;
      const h = el.height || 240;
      const waterFill = fill !== 'none' ? fill : '#0F1824';
      return (
        <g style={style}>
          <rect x={el.x - w / 2} y={el.y - h / 3} width={w} height={h * 1.6} fill={waterFill} opacity={opacity * 0.72} />
          {[0, 1, 2, 3, 4, 5].map(i => (
            <line
              key={i}
              x1={el.x - w * 0.36 + (i % 2) * 45}
              y1={el.y - 12 + i * 26}
              x2={el.x + w * 0.34 - (i % 3) * 60}
              y2={el.y - 12 + i * 26}
              stroke={stroke}
              strokeWidth={1.2}
              strokeOpacity={opacity * (0.45 - i * 0.05)}
              strokeDasharray={`${40 + i * 18} ${24 + i * 10}`}
              style={{ animation: `lc-drift ${4 + i * 0.8}s ease-in-out infinite alternate` }}
            />
          ))}
        </g>
      );
    }

    case 'text_kinetic':
      if (!el.text) return null;
      return (
        <motion.text
          x={el.x}
          y={el.y}
          textAnchor="middle"
          fill={fill !== 'none' ? fill : accent}
          fontFamily="'JetBrains Mono', monospace"
          fontSize="16"
          letterSpacing="6"
          initial={{ opacity: 0, y: el.y + 8 }}
          animate={{ opacity, y: el.y }}
          transition={{ duration: 1.2, delay: el.animDelay || 0 }}
          style={{ textTransform: 'uppercase', ...style }}
        >
          {el.text}
        </motion.text>
      );

    default:
      return null;
  }
}

function CharacterActor({
  placement,
  character,
  isSpeaking,
  index,
}: {
  placement: CharacterOnStage;
  character?: Character;
  isSpeaking: boolean;
  index: number;
}) {
  const scale = placement.scale ?? 1;
  const facing = placement.facing === 'left' ? -1 : 1;
  const aura = placement.auraColor || character?.accentColor || '#D8A96B';
  const lean =
    placement.pose === 'leaning'
      ? 9
      : placement.pose === 'confronting'
      ? 4
      : placement.pose === 'kneeling'
      ? 14
      : placement.pose === 'walking'
      ? 6
      : 0;
  const kneelDrop = placement.pose === 'kneeling' ? 28 : 0;

  // Expressive silhouette torso + coat/cloak shape + head
  const coatPath = `M -24 -128 Q -34 -72 -42 0 L 40 0 Q 34 -74 22 -128 Q 0 -138 -24 -128 Z`;
  const shoulderGlow = `M -26 -126 Q 0 -140 26 -126`;
  const gradId = `actor-aura-${placement.characterId}`;

  return (
    <motion.g
      initial={{ opacity: 0, x: placement.x, y: placement.y + 18 }}
      animate={{
        opacity: placement.opacity ?? 1,
        x: placement.x,
        y: placement.y + kneelDrop,
      }}
      transition={{ type: 'spring', stiffness: 70, damping: 18, mass: 1.1 }}
      style={{ transformOrigin: 'center bottom' }}
    >
      <defs>
        <radialGradient id={gradId}>
          <stop offset="0%" stopColor={aura} stopOpacity={isSpeaking ? 0.42 : 0.16} />
          <stop offset="100%" stopColor={aura} stopOpacity={0} />
        </radialGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx={0} cy={4} rx={52 * scale} ry={10 * scale} fill="rgba(0,0,0,0.6)" />

      {/* Speaking / Emotion Aura Halo */}
      <circle
        cx={0}
        cy={-95 * scale}
        r={isSpeaking ? 115 * scale : 78 * scale}
        fill={`url(#${gradId})`}
        style={{ transition: 'r 0.6s ease' }}
      />

      {/* Pulsing voice ripples when speaking */}
      {isSpeaking && (
        <>
          <circle
            cx={0}
            cy={-110 * scale}
            r={58 * scale}
            fill="none"
            stroke={aura}
            strokeWidth={1.2}
            opacity={0.45}
            style={{
              transformBox: 'fill-box',
              transformOrigin: 'center',
              animation: 'lc-ripple-out 2.4s ease-out infinite',
            }}
          />
          <circle
            cx={0}
            cy={-110 * scale}
            r={58 * scale}
            fill="none"
            stroke={aura}
            strokeWidth={1}
            opacity={0.35}
            style={{
              transformBox: 'fill-box',
              transformOrigin: 'center',
              animation: 'lc-ripple-out 2.4s ease-out 1.1s infinite',
            }}
          />
        </>
      )}

      {/* Actor Silhouette with gentle breathing */}
      <g
        transform={`scale(${facing * scale}, ${scale}) rotate(${lean})`}
        style={{
          transformOrigin: 'bottom center',
          animation: `lc-breathe ${4.4 + index * 0.7}s ease-in-out infinite`,
        }}
      >
        <path
          d={coatPath}
          fill="#0B0C10"
          stroke={aura}
          strokeWidth={isSpeaking ? 2 : 1.1}
          strokeOpacity={isSpeaking ? 0.85 : 0.45}
        />
        <path d={shoulderGlow} fill="none" stroke={aura} strokeWidth={isSpeaking ? 3 : 1.6} opacity={0.7} />
        {/* Head */}
        <circle
          cx={2}
          cy={-158}
          r={21}
          fill="#0B0C10"
          stroke={aura}
          strokeWidth={isSpeaking ? 2 : 1.2}
          strokeOpacity={isSpeaking ? 0.9 : 0.5}
        />
        {/* Rim light crescent on facing side */}
        <path
          d="M 14 -175 A 20 20 0 0 1 18 -144"
          fill="none"
          stroke={aura}
          strokeWidth={2.2}
          strokeLinecap="round"
          opacity={isSpeaking ? 0.95 : 0.65}
        />
        {/* Scarf / cloak flutter tail */}
        <path
          d="M -18 -128 Q -42 -96 -52 -52 Q -36 -74 -20 -98"
          fill="#0E1016"
          stroke={aura}
          strokeWidth={0.8}
          strokeOpacity={0.35}
          style={{ animation: `lc-sway ${3.8 + index * 0.5}s ease-in-out infinite`, transformOrigin: '-18px -128px' }}
        />
      </g>

      {/* Diegetic name + mood marker under character */}
      <g transform={`translate(0, ${28})`}>
        <text
          x={0}
          y={0}
          textAnchor="middle"
          fill={isSpeaking ? aura : 'rgba(244,238,226,0.58)'}
          fontFamily="'JetBrains Mono', monospace"
          fontSize="11"
          letterSpacing="2.4"
          style={{ textTransform: 'uppercase', transition: 'fill 0.4s ease' }}
        >
          {character?.name || placement.label || 'Actor'}
        </text>
        {placement.emotion && (
          <text
            x={0}
            y={14}
            textAnchor="middle"
            fill="rgba(244,238,226,0.34)"
            fontFamily="'Inter', sans-serif"
            fontSize="9.5"
            letterSpacing="1.6"
            style={{ textTransform: 'uppercase' }}
          >
            {placement.emotion}
          </text>
        )}
      </g>
    </motion.g>
  );
}

export default function LiveCanvas({
  scene,
  characters,
  activeCharacterId,
  cameraFocus = 'wide',
  fxTrigger,
  fxTriggerKey,
  replayKey = 0,
  letterbox = false,
  sketchMode = false,
  brushColor = '#D8A96B',
  brushWidth = 3,
  brushGlow = true,
  sketches = [],
  onAddStroke,
  minimal = false,
  children,
}: LiveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const transientFxRef = useRef<{ type: FxClipType; startedAt: number; color: string; x: number; y: number }[]>([]);
  const [drawingPoints, setDrawingPoints] = useState<SketchPoint[] | null>(null);
  const drawingRef = useRef(false);

  const palette = scene?.palette || {
    skyTop: '#07090F',
    skyBottom: '#151B26',
    ambient: '#233142',
    accent: '#D8A96B',
    ground: '#0A0B0F',
    text: '#F4EEE2',
  };

  // Trigger one-shot beat FX cues
  useEffect(() => {
    if (!fxTrigger) return;
    transientFxRef.current.push({
      type: fxTrigger,
      startedAt: performance.now(),
      color: palette.accent,
      x: 0.5,
      y: 0.45,
    });
    if (transientFxRef.current.length > 6) {
      transientFxRef.current.shift();
    }
  }, [fxTrigger, fxTriggerKey, palette.accent]);

  // 60fps Atmospheric Weather & Procedural FX Canvas2D Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const weather = scene?.weather || 'dust_motes';
    const intensity = scene?.weatherIntensity ?? 0.65;
    const accent = palette.accent;
    const fxClips: AnimationClip[] = scene?.fxClips || [];

    // Seed particles for weather
    const count = Math.round(
      weather === 'rain' ? 115 * intensity
        : weather === 'snow' ? 85 * intensity
        : weather === 'starlight' ? 110 * intensity
        : weather === 'embers' ? 68 * intensity
        : weather === 'petals' ? 40 * intensity
        : weather === 'fireflies' ? 38 * intensity
        : weather === 'dust_motes' ? 55 * intensity
        : weather === 'lightning' ? 95 * intensity
        : 28 * intensity
    );

    particlesRef.current = Array.from({ length: Math.max(10, count) }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: weather === 'rain' || weather === 'lightning' ? -0.14 : (Math.random() - 0.5) * 0.04,
      vy:
        weather === 'rain' || weather === 'lightning'
          ? 0.65 + Math.random() * 0.5
          : weather === 'embers'
          ? -(0.08 + Math.random() * 0.14)
          : weather === 'snow' || weather === 'petals'
          ? 0.04 + Math.random() * 0.08
          : (Math.random() - 0.5) * 0.015,
      size:
        weather === 'starlight'
          ? 0.6 + Math.random() * 1.9
          : weather === 'petals'
          ? 4 + Math.random() * 6
          : weather === 'snow'
          ? 1.2 + Math.random() * 2.8
          : weather === 'embers'
          ? 1.2 + Math.random() * 2.4
          : weather === 'fireflies'
          ? 1.8 + Math.random() * 2.5
          : 1 + Math.random() * 2.1,
      alpha: 0.2 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 1.8,
      color: accent,
    }));

    // Lantern positions for lantern_rise clip
    const lanterns = Array.from({ length: 18 }, (_, i) => ({
      x: 0.08 + ((i * 0.173) % 0.84),
      y: Math.random(),
      speed: 0.025 + Math.random() * 0.032,
      size: 6 + Math.random() * 11,
      phase: Math.random() * Math.PI * 2,
    }));

    // Meteors for meteor_shower clip
    const meteors = Array.from({ length: 5 }, (_, i) => ({
      tOffset: i * 1.9,
      startX: 0.15 + Math.random() * 0.75,
      startY: 0.04 + Math.random() * 0.22,
      len: 75 + Math.random() * 90,
    }));

    let lastTime = performance.now();
    let lightningFlash = 0;

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, width, height);

      // Subtle aurora ribbons
      if (weather === 'aurora') {
        for (let b = 0; b < 3; b++) {
          const grad = ctx.createLinearGradient(0, height * 0.08, width, height * 0.48);
          grad.addColorStop(0, 'transparent');
          grad.addColorStop(0.5, b === 1 ? 'rgba(126,196,207,0.14)' : 'rgba(216,169,107,0.08)');
          grad.addColorStop(1, 'transparent');
          ctx.fillStyle = grad;
          ctx.beginPath();
          const baseY = height * (0.22 + b * 0.07);
          ctx.moveTo(0, baseY);
          for (let x = 0; x <= width; x += 48) {
            const wy = baseY + Math.sin(x * 0.004 + t * (0.35 + b * 0.12) + b * 2) * 34;
            ctx.lineTo(x, wy);
          }
          ctx.lineTo(width, baseY + 110);
          ctx.lineTo(0, baseY + 110);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Layered drifting fog
      if (weather === 'fog') {
        for (let i = 0; i < 4; i++) {
          const fx = ((t * (14 + i * 5) + i * 320) % (width + 500)) - 250;
          const fy = height * (0.58 + i * 0.09);
          const rg = ctx.createRadialGradient(fx, fy, 10, fx, fy, 260);
          rg.addColorStop(0, 'rgba(212,218,224,0.085)');
          rg.addColorStop(1, 'transparent');
          ctx.fillStyle = rg;
          ctx.fillRect(0, 0, width, height);
        }
      }

      // Neon pulse ambient wash
      if (weather === 'neon_pulse') {
        const pulse = 0.05 + Math.sin(t * 1.4) * 0.035;
        const rg = ctx.createRadialGradient(width * 0.5, height * 0.45, 20, width * 0.5, height * 0.45, width * 0.65);
        rg.addColorStop(0, accent);
        rg.addColorStop(1, 'transparent');
        ctx.save();
        ctx.globalAlpha = pulse;
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      // Weather Particles
      for (const p of particlesRef.current) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;

        if (weather === 'snow' || weather === 'petals' || weather === 'embers') {
          p.x += Math.sin(t * 1.2 + p.phase) * 0.015 * dt;
        }
        if (weather === 'fireflies') {
          p.x += Math.cos(t * 0.8 + p.phase) * 0.028 * dt;
          p.y += Math.sin(t * 1.1 + p.phase * 1.4) * 0.022 * dt;
        }

        if (p.y > 1.06) {
          if (weather === 'rain' || weather === 'lightning') {
            if (Math.random() < 0.09) {
              ripplesRef.current.push({
                x: p.x * width,
                y: height * (0.72 + Math.random() * 0.2),
                r: 1,
                maxR: 12 + Math.random() * 18,
                alpha: 0.35,
                color: '#BBD6E0',
              });
            }
          }
          p.y = -0.04;
          p.x = Math.random() * 1.15;
        }
        if (p.y < -0.06) {
          p.y = 1.04;
          p.x = Math.random();
        }
        if (p.x < -0.08) p.x = 1.06;
        if (p.x > 1.08) p.x = -0.06;

        const px = p.x * width;
        const py = p.y * height;

        if (weather === 'rain' || weather === 'lightning') {
          ctx.strokeStyle = `rgba(195, 218, 232, ${p.alpha * 0.32})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - 6, py + 24 * p.size * 0.65);
          ctx.stroke();
        } else if (weather === 'starlight') {
          const twinkle = 0.35 + Math.sin(t * 2.2 + p.phase) * 0.55;
          ctx.fillStyle = `rgba(238, 245, 248, ${Math.max(0.08, p.alpha * twinkle)})`;
          ctx.beginPath();
          ctx.arc(px, py * 0.72, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (weather === 'embers') {
          const flick = 0.6 + Math.sin(t * 5 + p.phase) * 0.4;
          ctx.fillStyle = `rgba(235, 148, 86, ${p.alpha * flick})`;
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#E69054';
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        } else if (weather === 'petals') {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(p.rot);
          ctx.fillStyle = `rgba(232, 200, 180, ${p.alpha * 0.62})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (weather === 'fireflies') {
          const glow = 0.25 + Math.sin(t * 2.8 + p.phase) * 0.7;
          ctx.fillStyle = accent;
          ctx.globalAlpha = Math.max(0, glow * p.alpha);
          ctx.shadowBlur = 14;
          ctx.shadowColor = accent;
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.globalAlpha = 1;
        } else if (weather === 'snow') {
          ctx.fillStyle = `rgba(236, 242, 247, ${p.alpha * 0.58})`;
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (weather === 'dust_motes') {
          const driftAlpha = (0.2 + Math.sin(t * 1.4 + p.phase) * 0.16) * p.alpha;
          ctx.fillStyle = accent;
          ctx.globalAlpha = Math.max(0.05, driftAlpha);
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      // Lightning bolt + subtle flash
      if (weather === 'lightning') {
        if (Math.random() < 0.0045) lightningFlash = 0.5;
        if (lightningFlash > 0.01) {
          ctx.fillStyle = `rgba(220,235,255,${lightningFlash * 0.3})`;
          ctx.fillRect(0, 0, width, height);
          if (lightningFlash > 0.38) {
            ctx.strokeStyle = `rgba(240,248,255,${lightningFlash})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            let lx = width * (0.25 + Math.random() * 0.5);
            let ly = 0;
            ctx.moveTo(lx, ly);
            while (ly < height * 0.58) {
              lx += (Math.random() - 0.5) * 44;
              ly += 24 + Math.random() * 28;
              ctx.lineTo(lx, ly);
            }
            ctx.stroke();
          }
          lightningFlash *= 0.88;
        }
      }

      // Persistent Rain Ripples
      for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
        const rp = ripplesRef.current[i];
        rp.r += 24 * dt;
        rp.alpha -= 0.32 * dt;
        if (rp.alpha <= 0 || rp.r > rp.maxR) {
          ripplesRef.current.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = rp.color;
        ctx.globalAlpha = rp.alpha;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.r * 1.9, rp.r * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Active Scene FX Clips (looping) + Transient Beat FX Cues
      const allFx: { type: FxClipType; color: string; x: number; y: number; progress: number; alpha: number }[] = [];

      for (const clip of fxClips) {
        const dur = (clip.durationMs || 5000) / 1000;
        const progress = (t % dur) / dur;
        allFx.push({
          type: clip.type,
          color: clip.color || accent,
          x: (clip.x ?? 500) / 1000,
          y: (clip.y ?? 450) / 1000,
          progress,
          alpha: 0.9,
        });
      }

      for (let i = transientFxRef.current.length - 1; i >= 0; i--) {
        const tfx = transientFxRef.current[i];
        const age = (now - tfx.startedAt) / 2600;
        if (age >= 1) {
          transientFxRef.current.splice(i, 1);
          continue;
        }
        allFx.push({
          type: tfx.type,
          color: tfx.color,
          x: tfx.x,
          y: tfx.y,
          progress: age,
          alpha: 1 - age,
        });
      }

      for (const fx of allFx) {
        const cx = fx.x * width;
        const cy = fx.y * height;

        switch (fx.type) {
          case 'lantern_rise':
            for (const lt of lanterns) {
              lt.y -= lt.speed * dt * 0.35;
              if (lt.y < -0.08) lt.y = 1.06;
              const lx = (lt.x + Math.sin(t * 0.6 + lt.phase) * 0.02) * width;
              const ly = lt.y * height;
              const rg = ctx.createRadialGradient(lx, ly, 1, lx, ly, lt.size * 2.2);
              rg.addColorStop(0, '#FFE4B3');
              rg.addColorStop(0.45, fx.color);
              rg.addColorStop(1, 'transparent');
              ctx.fillStyle = rg;
              ctx.globalAlpha = 0.62;
              ctx.beginPath();
              ctx.arc(lx, ly, lt.size * 2.2, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#FFF0D4';
              ctx.fillRect(lx - lt.size * 0.35, ly - lt.size * 0.45, lt.size * 0.7, lt.size * 0.9);
            }
            ctx.globalAlpha = 1;
            break;

          case 'meteor_shower':
            for (const m of meteors) {
              const mp = ((t + m.tOffset) % 6) / 6;
              if (mp > 0.24) continue;
              const k = mp / 0.24;
              const mx = (m.startX + k * 0.32) * width;
              const my = (m.startY + k * 0.22) * height;
              const g = ctx.createLinearGradient(mx, my, mx - m.len, my - m.len * 0.65);
              g.addColorStop(0, fx.color);
              g.addColorStop(1, 'transparent');
              ctx.strokeStyle = g;
              ctx.globalAlpha = (1 - k) * 0.85;
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(mx, my);
              ctx.lineTo(mx - m.len, my - m.len * 0.65);
              ctx.stroke();
            }
            ctx.globalAlpha = 1;
            break;

          case 'shockwave':
          case 'ripple_pond': {
            const maxR = Math.min(width, height) * (fx.type === 'shockwave' ? 0.55 : 0.34);
            const r = fx.progress * maxR;
            ctx.strokeStyle = fx.color;
            ctx.globalAlpha = (1 - fx.progress) * 0.55 * fx.alpha;
            ctx.lineWidth = fx.type === 'shockwave' ? 2.5 : 1.4;
            ctx.beginPath();
            if (fx.type === 'ripple_pond') ctx.ellipse(cx, cy, r * 1.9, r * 0.5, 0, 0, Math.PI * 2);
            else ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1;
            break;
          }

          case 'rain_ripples': {
            for (let r = 0; r < 3; r++) {
              const rp = (fx.progress + r * 0.33) % 1;
              ctx.strokeStyle = fx.color;
              ctx.globalAlpha = (1 - rp) * 0.32;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.ellipse(width * (0.3 + r * 0.2), cy, rp * 95, rp * 20, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.globalAlpha = 1;
            break;
          }

          case 'heartbeat_pulse': {
            const beat = Math.pow(Math.max(0, Math.sin(fx.progress * Math.PI * 4)), 6);
            const rg = ctx.createRadialGradient(width / 2, height / 2, width * 0.15, width / 2, height / 2, width * 0.72);
            rg.addColorStop(0, 'transparent');
            rg.addColorStop(1, fx.color);
            ctx.fillStyle = rg;
            ctx.globalAlpha = beat * 0.22;
            ctx.fillRect(0, 0, width, height);
            ctx.globalAlpha = 1;
            break;
          }

          case 'spotlight_sweep': {
            const angle = Math.sin(t * 0.55) * 0.38;
            ctx.save();
            ctx.translate(cx, -40);
            ctx.rotate(angle);
            const sg = ctx.createLinearGradient(0, 0, 0, height * 1.2);
            sg.addColorStop(0, fx.color);
            sg.addColorStop(1, 'transparent');
            ctx.fillStyle = sg;
            ctx.globalAlpha = 0.11;
            ctx.beginPath();
            ctx.moveTo(-25, 0);
            ctx.lineTo(25, 0);
            ctx.lineTo(190, height * 1.2);
            ctx.lineTo(-190, height * 1.2);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
            ctx.globalAlpha = 1;
            break;
          }

          case 'eclipse': {
            const er = Math.min(width, height) * 0.18;
            ctx.strokeStyle = fx.color;
            ctx.globalAlpha = 0.28 + Math.sin(t * 1.1) * 0.1;
            ctx.lineWidth = 3;
            ctx.shadowBlur = 24;
            ctx.shadowColor = fx.color;
            ctx.beginPath();
            ctx.arc(cx, cy, er, 0, Math.PI * 2);
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.fillStyle = 'rgba(8,6,10,0.55)';
            ctx.beginPath();
            ctx.arc(cx + Math.sin(t * 0.4) * 18, cy, er * 0.94, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
            break;
          }

          case 'slash_arc': {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(-0.45);
            ctx.strokeStyle = fx.color;
            ctx.globalAlpha = (1 - fx.progress) * 0.78;
            ctx.lineWidth = (1 - fx.progress) * 5;
            ctx.beginPath();
            ctx.arc(0, 0, 170, Math.PI * 0.15, Math.PI * (0.15 + fx.progress * 0.8));
            ctx.stroke();
            ctx.restore();
            ctx.globalAlpha = 1;
            break;
          }

          case 'ink_bloom': {
            const r = fx.progress * Math.min(width, height) * 0.42;
            const rg = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r);
            rg.addColorStop(0, fx.color);
            rg.addColorStop(1, 'transparent');
            ctx.fillStyle = rg;
            ctx.globalAlpha = (1 - fx.progress) * 0.28;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
            break;
          }

          case 'film_flash':
          case 'shatter':
            ctx.fillStyle = fx.color;
            ctx.globalAlpha = Math.max(0, (1 - fx.progress * 3.5) * 0.25);
            ctx.fillRect(0, 0, width, height);
            ctx.globalAlpha = 1;
            break;
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [scene?.id, scene?.weather, scene?.weatherIntensity, scene?.fxClips, palette.accent]);

  // Camera framing transform combining scene cameraMotion & beat cameraFocus
  const cameraTransform = useMemo(() => {
    switch (cameraFocus) {
      case 'left':
        return { scale: 1.07, x: '3.2%', y: '1%' };
      case 'right':
        return { scale: 1.07, x: '-3.2%', y: '1%' };
      case 'closeup':
        return { scale: 1.12, x: '0%', y: '2.5%' };
      case 'center':
        return { scale: 1.04, x: '0%', y: '0.5%' };
      default:
        return { scale: 1, x: '0%', y: '0%' };
    }
  }, [cameraFocus]);

  const cameraAnimClass = scene?.cameraMotion ? `lc-cam-${scene.cameraMotion}` : '';

  const bgElements = useMemo(
    () => (scene?.elements || []).filter(e => e.layer === 'bg'),
    [scene?.elements]
  );
  const midElements = useMemo(
    () => (scene?.elements || []).filter(e => e.layer === 'mid'),
    [scene?.elements]
  );
  const fgElements = useMemo(
    () => (scene?.elements || []).filter(e => e.layer === 'fg'),
    [scene?.elements]
  );

  // User freehand drawing handlers (normalized 0..1000)
  const getNormalizedPoint = (e: React.PointerEvent<SVGSVGElement>): SketchPoint => {
    const svg = svgRef.current;
    if (!svg) return { x: 500, y: 500 };
    const rect = svg.getBoundingClientRect();
    return {
      x: Math.round(((e.clientX - rect.left) / rect.width) * 1000),
      y: Math.round(((e.clientY - rect.top) / rect.height) * 1000),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!sketchMode || !onAddStroke || !scene) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    setDrawingPoints([getNormalizedPoint(e)]);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!sketchMode || !drawingRef.current) return;
    const pt = getNormalizedPoint(e);
    setDrawingPoints(prev => (prev ? [...prev, pt] : [pt]));
  };

  const handlePointerUp = () => {
    if (!sketchMode || !drawingRef.current || !drawingPoints || !scene || !onAddStroke) return;
    drawingRef.current = false;
    if (drawingPoints.length > 1) {
      onAddStroke({
        id: `stroke-${crypto.randomUUID().slice(0, 8)}`,
        sceneId: scene.id,
        color: brushColor,
        width: brushWidth,
        glow: brushGlow,
        points: drawingPoints,
      });
    }
    setDrawingPoints(null);
  };

  const sceneSketches = useMemo(
    () => sketches.filter(s => !scene || s.sceneId === scene.id),
    [sketches, scene]
  );

  const toPolyline = (pts: SketchPoint[]) => pts.map(p => `${p.x},${p.y}`).join(' ');

  return (
    <div
      className="live-canvas-root"
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        background: `linear-gradient(180deg, ${palette.skyTop} 0%, ${palette.skyBottom} 58%, ${palette.ground} 100%)`,
        transition: 'background 1.2s ease',
      }}
    >
      {/* Ambient horizon radial glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 68% 45% at 50% 62%, ${palette.ambient}66 0%, transparent 72%)`,
          transition: 'background 1.2s ease',
          pointerEvents: 'none',
        }}
      />

      {/* Camera-choreographed SVG stage layer */}
      <motion.div
        animate={cameraTransform}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        className={cameraAnimClass}
        style={{ position: 'absolute', inset: 0, pointerEvents: sketchMode ? 'auto' : 'none' }}
      >
        {/* Layered SVG Stage (AI Drawn Elements + Animated Characters + User Sketches) */}
        <svg
          ref={svgRef}
          key={`${scene?.id || 'empty'}-${replayKey}`}
          viewBox="0 0 1000 1000"
          preserveAspectRatio="xMidYMid slice"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            cursor: sketchMode ? 'crosshair' : 'default',
            touchAction: sketchMode ? 'none' : 'auto',
          }}
        >
          <defs>
            <filter id="lc-glow-sm" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="lc-glow-lg" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="12" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="lc-ground-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.ground} stopOpacity="0.15" />
              <stop offset="100%" stopColor={palette.ground} stopOpacity="0.96" />
            </linearGradient>
          </defs>

          {/* Background AI-drawn layers */}
          <g className="lc-layer-bg">
            {bgElements.map(el => (
              <DrawElementSvg key={el.id} el={el} accent={palette.accent} />
            ))}
          </g>

          {/* Midground AI-drawn layers */}
          <g className="lc-layer-mid">
            {midElements.map(el => (
              <DrawElementSvg key={el.id} el={el} accent={palette.accent} />
            ))}
          </g>

          {/* Subtle stage ground plane */}
          <rect x="-100" y="720" width="1200" height="380" fill="url(#lc-ground-grad)" />
          <line
            x1="-100"
            y1="726"
            x2="1100"
            y2="726"
            stroke={palette.accent}
            strokeOpacity="0.14"
            strokeWidth="1"
          />

          {/* Expressive Animated Character Silhouettes */}
          {!minimal &&
            (scene?.characters || []).map((placement, idx) => (
              <CharacterActor
                key={placement.characterId}
                placement={placement}
                character={characters[placement.characterId]}
                isSpeaking={activeCharacterId === placement.characterId}
                index={idx}
              />
            ))}

          {/* Foreground AI-drawn layers */}
          <g className="lc-layer-fg">
            {fgElements.map(el => (
              <DrawElementSvg key={el.id} el={el} accent={palette.accent} />
            ))}
          </g>

          {/* User Freehand Sketch Strokes */}
          <g className="lc-layer-sketch">
            {sceneSketches.map(s => (
              <polyline
                key={s.id}
                points={toPolyline(s.points)}
                fill="none"
                stroke={s.color}
                strokeWidth={s.width}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.86}
                filter={s.glow ? 'url(#lc-glow-sm)' : undefined}
              />
            ))}
            {drawingPoints && drawingPoints.length > 1 && (
              <polyline
                points={toPolyline(drawingPoints)}
                fill="none"
                stroke={brushColor}
                strokeWidth={brushWidth}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.92}
                filter={brushGlow ? 'url(#lc-glow-sm)' : undefined}
              />
            )}
          </g>
        </svg>
      </motion.div>

      {/* 60fps Canvas2D Weather, Particles & FX Clips */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />

      {/* Cinematic Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 85% 80% at 50% 45%, transparent 38%, rgba(5,6,9,0.72) 100%), linear-gradient(180deg, rgba(6,7,10,0.48) 0%, transparent 18%, transparent 58%, rgba(6,7,10,0.88) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Optional Anamorphic Letterbox Bars */}
      {letterbox && (
        <>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '6.5%', background: '#040406', zIndex: 4, pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '6.5%', background: '#040406', zIndex: 4, pointerEvents: 'none' }} />
        </>
      )}

      {/* Optional Overlaid Editorial Story Content */}
      {children && (
        <div style={{ position: 'relative', zIndex: 5, width: '100%', height: '100%', pointerEvents: sketchMode ? 'none' : 'auto' }}>
          {children}
        </div>
      )}
    </div>
  );
}
