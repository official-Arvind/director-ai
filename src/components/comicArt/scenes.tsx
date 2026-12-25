import type { ComicArtStyle, ComicSceneElement } from '../../lib/comicTypes';

export function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function toGray(hex: string, tint: 'cool' | 'warm' = 'warm'): string {
  const m = hex.replace('#', '');
  const full = m.length === 3 ? m.split('').map(c => c + c).join('') : m;
  const r = parseInt(full.slice(0, 2), 16) || 120;
  const g = parseInt(full.slice(2, 4), 16) || 120;
  const b = parseInt(full.slice(4, 6), 16) || 120;
  const lum = Math.round(r * 0.299 + g * 0.587 + b * 0.114);
  if (tint === 'cool') {
    const v = lum > 210 ? 250 : lum < 52 ? 16 : lum;
    return `rgb(${v},${v},${Math.min(255, v + 3)})`;
  }
  const v = Math.max(40, Math.min(244, Math.round(lum * 0.92 + 18)));
  return `rgb(${Math.min(252, v + 10)},${Math.min(248, v + 2)},${Math.max(26, v - 14)})`;
}

export function adaptColor(hex: string | undefined, style: ComicArtStyle, fallback: string): string {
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
    if (r > g + 35 && r > 140) return '#DF9B4A';
    if (b > r + 50 && b > 170) return '#EAE4D8';
    return lum > 175 ? '#EDE7DB' : lum > 95 ? '#353840' : '#0E0F12';
  }
  return c;
}

export function renderComicSceneElement(
  el: ComicSceneElement,
  idx: number,
  style: ComicArtStyle,
  ink: string,
  accent: string
): React.ReactNode {
  const sw = style === 'pencil' ? 2.2 : style === 'noir_ink' ? 3.2 : style === 'watercolor' ? 1.5 : 2.8;
  const fill = el.fill ? adaptColor(el.fill, style, accent) : 'none';
  const stroke = el.stroke ? adaptColor(el.stroke, style, ink) : ink;
  const x = el.x ?? 500;
  const y = el.y ?? 500;
  const w = el.width ?? 420;
  const h = el.height ?? 300;
  const op = el.opacity ?? (style === 'watercolor' ? 0.78 : 1);

  switch (el.type) {
    case 'clouds_dramatic': {
      const cMain = adaptColor('#FFFFFF', style, '#F5F5F5');
      const cShade = adaptColor('#C7D9EC', style, '#C4C8D0');
      const cy = el.y ?? 260;
      return (
        <g key={idx} opacity={op}>
          <path
            d={`M -40 ${cy + 140} L -40 ${cy + 40} Q 40 ${cy - 30} 130 ${cy + 15} Q 210 ${cy - 85} 340 ${cy - 20} Q 430 ${cy - 105} 560 ${cy - 30} Q 680 ${cy - 95} 790 ${cy - 10} Q 910 ${cy - 65} 1040 ${cy + 20} L 1040 ${cy + 160} Z`}
            fill={cMain}
            stroke={style === 'pencil' || style === 'anime' ? ink : 'none'}
            strokeWidth={style === 'pencil' ? 1.6 : 1.2}
          />
          <path
            d={`M -40 ${cy + 140} L -40 ${cy + 85} Q 110 ${cy + 55} 230 ${cy + 82} Q 390 ${cy + 36} 530 ${cy + 78} Q 690 ${cy + 44} 840 ${cy + 82} Q 950 ${cy + 56} 1040 ${cy + 86} L 1040 ${cy + 160} Z`}
            fill={cShade}
            opacity={style === 'anime' ? 0.45 : 0.65}
          />
        </g>
      );
    }

    case 'tokyo_park': {
      // Classic Japanese suburban vacant lot with houses, power lines, wooden fence & 3 stacked concrete pipes!
      const grass = adaptColor('#7BB05B', style, '#8D9A82');
      const ground = adaptColor('#E5C996', style, '#CFC4AF');
      const wall = adaptColor('#F2ECE1', style, '#E5E0D5');
      const roof = adaptColor('#B95D49', style, '#686A70');
      const pipeOuter = adaptColor('#C9CFD4', style, '#BFC2C6');
      const pipeInner = adaptColor('#5C646D', style, '#44484E');
      const fence = adaptColor('#9E6F45', style, '#746B5F');
      const horizonY = el.y ?? 615;
      return (
        <g key={idx} opacity={op}>
          {/* Distant suburban houses */}
          {[
            { hx: 30, hw: 175, hh: 130, rf: roof },
            { hx: 230, hw: 210, hh: 155, rf: adaptColor('#4E6E8E', style, '#525862') },
            { hx: 485, hw: 185, hh: 125, rf: adaptColor('#9C5A52', style, '#605A56') },
            { hx: 710, hw: 230, hh: 165, rf: adaptColor('#536B5E', style, '#4A4E4C') },
            { hx: 910, hw: 140, hh: 130, rf: roof },
          ].map((b, bi) => (
            <g key={bi}>
              <rect x={b.hx} y={horizonY - b.hh} width={b.hw} height={b.hh + 10} fill={wall} stroke={ink} strokeWidth={2.5} />
              <polygon
                points={`${b.hx - 14},${horizonY - b.hh} ${b.hx + b.hw / 2},${horizonY - b.hh - 54} ${b.hx + b.hw + 14},${horizonY - b.hh}`}
                fill={b.rf}
                stroke={ink}
                strokeWidth={2.5}
                strokeLinejoin="round"
              />
              {/* Shuttered Japanese windows */}
              <rect x={b.hx + 24} y={horizonY - b.hh + 28} width={44} height={36} fill={adaptColor('#8EBCD8', style, '#B2B8BE')} stroke={ink} strokeWidth={2} />
              <rect x={b.hx + b.hw - 68} y={horizonY - b.hh + 28} width={44} height={36} fill={adaptColor('#8EBCD8', style, '#B2B8BE')} stroke={ink} strokeWidth={2} />
              <line x1={b.hx + 46} y1={horizonY - b.hh + 28} x2={b.hx + 46} y2={horizonY - b.hh + 64} stroke={ink} strokeWidth={1.6} />
            </g>
          ))}

          {/* Concrete utility pole + power lines */}
          <rect x={166} y={horizonY - 310} width={16} height={320} fill={adaptColor('#B4B9BE', style, '#9A9EA2')} stroke={ink} strokeWidth={2.4} />
          <line x1={128} y1={horizonY - 265} x2={220} y2={horizonY - 265} stroke={ink} strokeWidth={5} />
          <line x1={134} y1={horizonY - 230} x2={214} y2={horizonY - 230} stroke={ink} strokeWidth={4} />
          <path d={`M -20 ${horizonY - 245} Q 90 ${horizonY - 210} 174 ${horizonY - 262} Q 520 ${horizonY - 195} 1020 ${horizonY - 275}`} fill="none" stroke={ink} strokeWidth={1.8} opacity={0.75} />
          <path d={`M -20 ${horizonY - 215} Q 85 ${horizonY - 180} 174 ${horizonY - 228} Q 550 ${horizonY - 155} 1020 ${horizonY - 240}`} fill="none" stroke={ink} strokeWidth={1.5} opacity={0.65} />

          {/* Wooden picket fence across back of vacant lot */}
          <rect x={-10} y={horizonY - 18} width={1020} height={64} fill={fence} stroke={ink} strokeWidth={2.5} />
          {Array.from({ length: 24 }).map((_, i) => (
            <line key={i} x1={i * 44} y1={horizonY - 18} x2={i * 44} y2={horizonY + 46} stroke={ink} strokeWidth={1.8} opacity={0.45} />
          ))}

          {/* Grassy bank + warm dirt lot floor */}
          <rect x={-10} y={horizonY + 42} width={1020} height={42} fill={grass} stroke={ink} strokeWidth={2} />
          <rect x={-10} y={horizonY + 78} width={1020} height={460} fill={ground} />
          {/* Subtle comic ground hatch/pebbles */}
          <path d={`M 80 ${horizonY + 135} L 220 ${horizonY + 135} M 640 ${horizonY + 165} L 830 ${horizonY + 165} M 330 ${horizonY + 250} L 460 ${horizonY + 250}`} stroke={ink} strokeWidth={2} opacity={0.18} strokeLinecap="round" />

          {/* Iconic 3 stacked concrete pipes (shifted right or centered) */}
          <g transform={`translate(${el.x ?? 720}, ${horizonY + 104})`}>
            {/* Back/body shadow */}
            <ellipse cx={-28} cy={62} rx={178} ry={22} fill={ink} opacity={0.22} />
            {/* Bottom left pipe */}
            <rect x={-165} y={-28} width={160} height={96} rx={8} fill={pipeOuter} stroke={ink} strokeWidth={3.5} />
            <ellipse cx={-165} cy={20} rx={36} ry={48} fill={pipeOuter} stroke={ink} strokeWidth={3.5} />
            <ellipse cx={-165} cy={20} rx={24} ry={34} fill={pipeInner} stroke={ink} strokeWidth={2.5} />
            {/* Bottom right pipe */}
            <rect x={-5} y={-28} width={160} height={96} rx={8} fill={pipeOuter} stroke={ink} strokeWidth={3.5} />
            <ellipse cx={-5} cy={20} rx={36} ry={48} fill={pipeOuter} stroke={ink} strokeWidth={3.5} />
            <ellipse cx={-5} cy={20} rx={24} ry={34} fill={pipeInner} stroke={ink} strokeWidth={2.5} />
            {/* Top center pipe */}
            <rect x={-85} y={-110} width={160} height={96} rx={8} fill={pipeOuter} stroke={ink} strokeWidth={3.5} />
            <ellipse cx={-85} cy={-62} rx={36} ry={48} fill={pipeOuter} stroke={ink} strokeWidth={3.5} />
            <ellipse cx={-85} cy={-62} rx={24} ry={34} fill={pipeInner} stroke={ink} strokeWidth={2.5} />
          </g>
        </g>
      );
    }

    case 'anywhere_door': {
      const dx = el.x ?? 500;
      const dy = el.y ?? 580;
      const sc = (el.width ?? 230) / 230;
      const pink = adaptColor('#F27CA8', style, '#C4C0C4');
      const pinkDark = adaptColor('#D15284', style, '#888488');
      const portalGlow = adaptColor('#5ED4F5', style, '#EAEAEA');
      return (
        <g key={idx} transform={`translate(${dx}, ${dy}) scale(${sc})`} opacity={op}>
          {/* Energy spill */}
          <ellipse cx={0} cy={175} rx={170} ry={28} fill={portalGlow} opacity={0.3} />
          {/* Door Frame */}
          <rect x={-115} y={-205} width={230} height={385} rx={8} fill={pink} stroke={ink} strokeWidth={5} />
          {/* Inner glowing dimensional doorway */}
          <rect x={-92} y={-182} width={184} height={348} fill={adaptColor('#163B5C', style, '#30343B')} stroke={ink} strokeWidth={4} />
          {/* Swirling rift rings inside doorway */}
          <ellipse cx={0} cy={-8} rx={78} ry={130} fill={portalGlow} opacity={0.42} />
          <ellipse cx={0} cy={-8} rx={48} ry={88} fill="#FFFFFF" opacity={0.55} />
          {/* Silhouetted distant Konoha trees inside doorway */}
          <polygon points="-75,166 -48,40 -22,166" fill={adaptColor('#1F4E3D', style, '#222')} opacity={0.7} />
          <polygon points="18,166 52,25 86,166" fill={adaptColor('#1F4E3D', style, '#222')} opacity={0.7} />
          {/* Open pink door leaf swung right */}
          <polygon points="92,-182 178,-222 178,196 92,166" fill={pinkDark} stroke={ink} strokeWidth={4.5} strokeLinejoin="round" />
          <circle cx={152} cy={4} r={10} fill={adaptColor('#FFD460', style, '#DDD')} stroke={ink} strokeWidth={2.5} />
        </g>
      );
    }

    case 'konoha_trees': {
      const trunk = adaptColor('#5C4033', style, '#403B36');
      const leaf = adaptColor('#2B6644', style, '#353835');
      const leafLight = adaptColor('#4E9A61', style, '#686C66');
      const rand = seededRandom(el.seed ?? 31);
      return (
        <g key={idx} opacity={op}>
          {/* Volumetric forest light shafts */}
          {[220, 520, 790].map((sx, si) => (
            <polygon key={si} points={`${sx - 40},-10 ${sx + 55},-10 ${sx - 120},1020 ${sx - 230},1020`} fill="#FFF8DC" opacity={style === 'noir_ink' ? 0.14 : 0.18} />
          ))}
          {/* Giant ninja cedar trunks */}
          {Array.from({ length: 8 }).map((_, i) => {
            const tx = -20 + i * 148 + (rand() - 0.5) * 40;
            const tw = 62 + rand() * 38;
            return (
              <g key={i}>
                <rect x={tx} y={-20} width={tw} height={1040} fill={trunk} stroke={ink} strokeWidth={3} />
                <line x1={tx + tw * 0.28} y1={0} x2={tx + tw * 0.28} y2={1000} stroke={ink} strokeWidth={2} opacity={0.22} />
                <ellipse cx={tx + tw / 2} cy={90 + (i % 2) * 45} rx={155} ry={115} fill={i % 2 === 0 ? leaf : leafLight} stroke={ink} strokeWidth={2.8} />
              </g>
            );
          })}
          {/* Forest floor */}
          <rect x={-10} y={760} width={1020} height={260} fill={leaf} stroke={ink} strokeWidth={3} />
        </g>
      );
    }

    case 'torii_gate': {
      const red = adaptColor('#D14338', style, '#35353A');
      const gx = el.x ?? 500;
      const gy = el.y ?? 690;
      const sc = (el.width ?? 360) / 360;
      return (
        <g key={idx} transform={`translate(${gx}, ${gy}) scale(${sc})`} opacity={op}>
          <rect x={-125} y={-260} width={34} height={270} fill={red} stroke={ink} strokeWidth={4} />
          <rect x={91} y={-260} width={34} height={270} fill={red} stroke={ink} strokeWidth={4} />
          <rect x={-168} y={-222} width={336} height={28} fill={red} stroke={ink} strokeWidth={4} />
          <path d="M -215 -286 Q 0 -254 215 -286 L 200 -248 Q 0 -226 -200 -248 Z" fill={red} stroke={ink} strokeWidth={4.5} strokeLinejoin="round" />
          <rect x={-26} y={-258} width={52} height={46} fill={ink} stroke={accent} strokeWidth={2} />
        </g>
      );
    }

    case 'cracked_ground': {
      const gColor = adaptColor('#D8B580', style, '#A89F92');
      const gy = el.y ?? 730;
      return (
        <g key={idx} opacity={op}>
          <rect x={-20} y={gy} width={1040} height={1040 - gy} fill={gColor} stroke={ink} strokeWidth={3.5} />
          {/* Crater ellipse */}
          <ellipse cx={500} cy={gy + 95} rx={360} ry={78} fill={adaptColor('#8E6F4E', style, '#686259')} stroke={ink} strokeWidth={4} />
          {/* Radial comic crack lines */}
          {[-420, -290, -140, 10, 165, 310, 440].map((dx, i) => (
            <path
              key={i}
              d={`M ${500 + dx * 0.4} ${gy + 95} L ${500 + dx * 0.72} ${gy + 120 + (i % 2) * 35} L ${500 + dx} ${gy + 195}`}
              fill="none"
              stroke={ink}
              strokeWidth={4}
              strokeLinecap="round"
            />
          ))}
          {/* Flying debris chunks */}
          {[[180, gy - 80, 26], [310, gy - 140, 18], [720, gy - 120, 28], [840, gy - 55, 22]].map(([rx, ry, rs], i) => (
            <polygon key={i} points={`${rx},${ry - rs} ${rx + rs},${ry} ${rx + rs * 0.3},${ry + rs} ${rx - rs},${ry + rs * 0.3}`} fill={adaptColor('#9E8A72', style, '#706B62')} stroke={ink} strokeWidth={3} />
          ))}
        </g>
      );
    }

    case 'energy_clash': {
      const cx = el.x ?? 500;
      const cy = el.y ?? 490;
      const leftCol = adaptColor('#38B6F2', style, '#9BA0A8');
      const rightCol = adaptColor('#29E3FF', style, '#E8ECF0');
      const spark = adaptColor('#FFF4A3', style, '#FFFFFF');
      return (
        <g key={idx} opacity={op}>
          {/* Left Air Cannon shockwave rings */}
          <polygon points={`-20,${cy - 95} ${cx},${cy - 210} ${cx},${cy + 210} -20,${cy + 95}`} fill={leftCol} opacity={0.42} />
          <ellipse cx={cx - 190} cy={cy} rx={36} ry={135} fill="none" stroke={spark} strokeWidth={10} opacity={0.9} />
          <ellipse cx={cx - 95} cy={cy} rx={28} ry={175} fill="none" stroke={leftCol} strokeWidth={10} />
          {/* Right Rasengan burst */}
          <circle cx={cx + 55} cy={cy} r={240} fill={rightCol} opacity={0.35} />
          <circle cx={cx} cy={cy} r={190} fill={spark} opacity={0.85} stroke={ink} strokeWidth={5} />
          <circle cx={cx} cy={cy} r={120} fill="#FFFFFF" />
          {/* Jagged electric clash spikes */}
          <polygon
            points={Array.from({ length: 20 })
              .map((_, i) => {
                const a = (i / 20) * Math.PI * 2;
                const r = i % 2 === 0 ? 340 : 145;
                return `${(cx + Math.cos(a) * r).toFixed(0)},${(cy + Math.sin(a) * r).toFixed(0)}`;
              })
              .join(' ')}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={9}
          />
          <polygon
            points={Array.from({ length: 20 })
              .map((_, i) => {
                const a = (i / 20) * Math.PI * 2;
                const r = i % 2 === 0 ? 340 : 145;
                return `${(cx + Math.cos(a) * r).toFixed(0)},${(cy + Math.sin(a) * r).toFixed(0)}`;
              })
              .join(' ')}
            fill="none"
            stroke={ink}
            strokeWidth={3}
          />
        </g>
      );
    }

    case 'shadow_clones': {
      const orange = adaptColor('#FF7B24', style, '#7A7D82');
      const yellow = adaptColor('#FFD93D', style, '#D8DADE');
      const pos = [
        [220, 620, 0.56],
        [360, 560, 0.5],
        [680, 555, 0.5],
        [810, 625, 0.56],
      ];
      return (
        <g key={idx} opacity={op}>
          {pos.map(([cx, cy, s], i) => (
            <g key={i} transform={`translate(${cx}, ${cy}) scale(${s})`}>
              {/* Smoke puff beneath each clone */}
              <circle cx={0} cy={45} r={54} fill="#FFFFFF" stroke={ink} strokeWidth={3} opacity={0.85} />
              <circle cx={-38} cy={52} r={34} fill="#FFFFFF" stroke={ink} strokeWidth={3} opacity={0.85} />
              <circle cx={38} cy={52} r={34} fill="#FFFFFF" stroke={ink} strokeWidth={3} opacity={0.85} />
              {/* Mini Naruto ninja silhouette */}
              <path d="M -38 -120 L -46 25 L 46 25 L 38 -120 Z" fill={orange} stroke={ink} strokeWidth={4} />
              <circle cx={0} cy={-168} r={38} fill={adaptColor('#FAD6B8', style, '#EAE4D8')} stroke={ink} strokeWidth={4} />
              <path d="M -44 -176 L -50 -208 L -20 -206 L -8 -236 L 10 -208 L 42 -224 L 38 -190 L 52 -172 Z" fill={yellow} stroke={ink} strokeWidth={4} />
              <rect x={-38} y={-190} width={76} height={18} fill={adaptColor('#2A3548', style, '#222')} stroke={ink} strokeWidth={3} />
            </g>
          ))}
        </g>
      );
    }

    case 'kunai_volley': {
      return (
        <g key={idx} opacity={op}>
          {[
            [180, 260, 28],
            [360, 420, 24],
            [740, 240, 152],
            [820, 470, 156],
          ].map(([kx, ky, rot], i) => (
            <g key={i} transform={`translate(${kx}, ${ky}) rotate(${rot})`}>
              {/* White streak motion trail */}
              <line x1={-160} y1={0} x2={-20} y2={0} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.75} />
              {/* Kunai blade */}
              <polygon points="0,-14 78,0 0,14 -14,0" fill={adaptColor('#CFD8DC', style, '#D8DADE')} stroke={ink} strokeWidth={3} />
              <line x1={-14} y1={0} x2={-52} y2={0} stroke={ink} strokeWidth={8} />
              <circle cx={-60} cy={0} r={9} fill="none" stroke={ink} strokeWidth={4} />
            </g>
          ))}
        </g>
      );
    }

    case 'smoke_bank': {
      const puffCol = adaptColor('#F5F2EB', style, '#EAE6DC');
      return (
        <g key={idx} opacity={op}>
          {[
            [110, y, 115], [270, y - 35, 130], [450, y - 15, 145],
            [640, y - 40, 135], [820, y - 10, 125], [960, y + 10, 105],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={puffCol} stroke={ink} strokeWidth={3.5} />
          ))}
        </g>
      );
    }

    case 'moon_sun': {
      const r = el.radius ?? 95;
      const orbColor = style === 'noir_ink' ? '#DF9B4A' : fill !== 'none' ? fill : '#FFE599';
      return (
        <g key={idx} opacity={op}>
          <circle cx={x} cy={y} r={r * 1.9} fill={orbColor} opacity={0.2} />
          <circle cx={x} cy={y} r={r * 1.38} fill={orbColor} opacity={0.3} />
          <circle cx={x} cy={y} r={r} fill={orbColor} stroke={style === 'pencil' || style === 'anime' ? ink : 'none'} strokeWidth={2.5} />
        </g>
      );
    }

    case 'portal': {
      const r = el.radius ?? 190;
      const pColor = adaptColor(el.fill || accent, style, accent);
      return (
        <g key={idx} opacity={op}>
          <circle cx={x} cy={y} r={r * 1.45} fill={pColor} opacity={0.24} />
          <circle cx={x} cy={y} r={r} fill="#0F1322" stroke={pColor} strokeWidth={12} />
          <circle cx={x} cy={y} r={r * 0.78} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeDasharray="28 16" opacity={0.8} />
          <circle cx={x} cy={y} r={r * 0.52} fill={pColor} opacity={0.55} />
          <circle cx={x} cy={y} r={r * 0.25} fill="#FFFFFF" opacity={0.88} />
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
      const bFill = el.fill ? adaptColor(el.fill, style, '#1F2A3E') : adaptColor('#1F2A3E', style, ink);
      while (cx < x + w / 2) {
        const bw = 46 + rand() * 88;
        const bh = 80 + rand() * h * 0.92;
        const ty = baseY - bh;
        buildings.push(
          <g key={bi}>
            <rect x={cx} y={ty} width={bw} height={bh + 240} fill={bFill} stroke={ink} strokeWidth={2.5} />
            {Array.from({ length: Math.min(4, Math.floor(bh / 56)) }).map((_, wi) =>
              rand() > 0.38 ? (
                <rect key={wi} x={cx + 10 + (wi % 2) * (bw * 0.42)} y={ty + 22 + wi * 38} width={Math.max(8, bw * 0.22)} height={16} fill={style === 'anime' ? '#FFFFFF' : accent} opacity={0.65} />
              ) : null
            )}
          </g>
        );
        cx += bw + (rand() > 0.72 ? 10 : -3);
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
        const peakH = (i % 2 === 1 ? 0.72 + rand() * 0.35 : 0.26 + rand() * 0.2) * h;
        const py = baseY - peakH;
        d += ` L ${px.toFixed(0)} ${py.toFixed(0)}`;
        if (i % 2 === 1) shade += ` M ${px.toFixed(0)} ${py.toFixed(0)} L ${(px + 48).toFixed(0)} ${(baseY + 40).toFixed(0)} L ${(px - 18).toFixed(0)} ${(baseY + 40).toFixed(0)} Z`;
      }
      d += ` L ${x + w / 2} ${baseY + 260} Z`;
      return (
        <g key={idx} opacity={op}>
          <path d={d} fill={el.fill ? adaptColor(el.fill, style, '#3A4F6B') : adaptColor('#3A4F6B', style, '#404040')} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
          <path d={shade} fill={ink} opacity={0.22} />
        </g>
      );
    }

    case 'bridge':
      return (
        <g key={idx} opacity={op}>
          <path d={`M ${x - w / 2} ${y} Q ${x} ${y - h * 0.62} ${x + w / 2} ${y}`} fill="none" stroke={ink} strokeWidth={7} />
          <path d={`M ${x - w / 2} ${y} Q ${x} ${y - h * 0.62} ${x + w / 2} ${y}`} fill="none" stroke={accent} strokeWidth={3} />
          <rect x={x - w / 2} y={y} width={w} height={26} fill={adaptColor(el.fill || '#3A4556', style, ink)} stroke={ink} strokeWidth={3.5} />
        </g>
      );

    case 'rooftop':
      return (
        <g key={idx} opacity={op}>
          <rect x={-40} y={y} width={1080} height={1080 - y} fill={adaptColor(el.fill || '#2A3140', style, '#303030')} stroke={ink} strokeWidth={4} />
          <line x1={-20} y1={y - 72} x2={1020} y2={y - 72} stroke={ink} strokeWidth={5} />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1={i * 92} y1={y - 72} x2={i * 92} y2={y} stroke={ink} strokeWidth={4} />
          ))}
        </g>
      );

    case 'forest': {
      const rand = seededRandom(el.seed ?? 99 + idx);
      const tFill = adaptColor(el.fill || '#1F3B2E', style, ink);
      return (
        <g key={idx} opacity={op}>
          {Array.from({ length: 9 }).map((_, i) => {
            const tx = x - w / 2 + (w / 8) * i + (rand() - 0.5) * 38;
            const th = h * (0.65 + rand() * 0.55);
            return (
              <g key={i}>
                <rect x={tx - 10} y={y - th} width={20} height={th + 200} fill={tFill} stroke={ink} strokeWidth={2.5} />
                <polygon points={`${tx},${y - th - 110} ${tx - 78},${y - th + 60} ${tx + 78},${y - th + 60}`} fill={tFill} stroke={ink} strokeWidth={2.5} />
              </g>
            );
          })}
        </g>
      );
    }

    case 'interior_window':
      return (
        <g key={idx} opacity={op}>
          <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill={adaptColor(el.fill || '#7AA6CE', style, '#9BAAB8')} stroke={ink} strokeWidth={8} />
          <line x1={x} y1={y - h / 2} x2={x} y2={y + h / 2} stroke={ink} strokeWidth={6} />
          <line x1={x - w / 2} y1={y} x2={x + w / 2} y2={y} stroke={ink} strokeWidth={6} />
        </g>
      );

    case 'train':
      return (
        <g key={idx} opacity={op}>
          <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={18} fill={adaptColor(el.fill || '#D96B52', style, '#505560')} stroke={ink} strokeWidth={4} />
          <rect x={x - w / 2 + 12} y={y - h / 2 + 28} width={w - 24} height={h * 0.32} fill="#1E2D3D" stroke={ink} strokeWidth={2.5} />
        </g>
      );

    case 'streetlamp':
      return (
        <g key={idx} opacity={op}>
          <line x1={x} y1={y} x2={x} y2={y - h} stroke={ink} strokeWidth={8} />
          <path d={`M ${x} ${y - h} Q ${x + 38} ${y - h - 22} ${x + 68} ${y - h}`} fill="none" stroke={ink} strokeWidth={6} />
          <circle cx={x + 68} cy={y - h + 8} r={76} fill={accent} opacity={0.25} />
          <circle cx={x + 68} cy={y - h + 8} r={18} fill="#FFF3CC" stroke={ink} strokeWidth={2.5} />
        </g>
      );

    case 'path':
      return el.d ? <path key={idx} d={el.d} fill={fill} stroke={stroke} strokeWidth={el.strokeWidth ?? sw} strokeLinecap="round" strokeLinejoin="round" opacity={op} /> : null;
    case 'rect':
      return <rect key={idx} x={x - w / 2} y={y - h / 2} width={w} height={h} fill={fill} stroke={stroke} strokeWidth={el.strokeWidth ?? sw} opacity={op} />;
    case 'circle':
      return <circle key={idx} cx={x} cy={y} r={el.radius ?? 70} fill={fill} stroke={stroke} strokeWidth={el.strokeWidth ?? sw} opacity={op} />;
    case 'ellipse':
      return <ellipse key={idx} cx={x} cy={y} rx={w / 2} ry={h / 2} fill={fill} stroke={stroke} strokeWidth={el.strokeWidth ?? sw} opacity={op} />;
    case 'polygon':
      return el.points ? <polygon key={idx} points={el.points} fill={fill} stroke={stroke} strokeWidth={el.strokeWidth ?? sw} opacity={op} /> : null;
    case 'line':
      return <line key={idx} x1={x} y1={y} x2={el.x2 ?? x + 220} y2={el.y2 ?? y} stroke={stroke} strokeWidth={el.strokeWidth ?? sw} opacity={op} />;
    default:
      return null;
  }
}
