import type {
  ComicArtStyle,
  ComicCharacterRig,
  ComicPanelCharacter,
  ComicPropType,
} from '../../lib/comicTypes';
import { adaptColor } from './scenes';

function renderProp(prop: ComicPropType | undefined, style: ComicArtStyle, ink: string) {
  if (!prop || prop === 'none') return null;
  switch (prop) {
    case 'bamboo_copter':
      return (
        <g transform="translate(0, -258)">
          <rect x={-5} y={-24} width={10} height={26} fill={adaptColor('#FFD147', style, '#DDD')} stroke={ink} strokeWidth={2.8} />
          <ellipse cx={0} cy={-24} rx={58} ry={8} fill={adaptColor('#FFF1A8', style, '#FFF')} stroke={ink} strokeWidth={2.8} opacity={0.85} />
          <circle cx={0} cy={-24} r={7} fill={adaptColor('#FFD147', style, '#CCC')} stroke={ink} strokeWidth={2.5} />
        </g>
      );
    case 'air_cannon':
      return (
        <g transform="translate(56, -78)">
          {/* Futuristic blue/silver Air Cannon barrel */}
          <path d="M -18 -24 L 64 -34 Q 82 0 64 34 L -18 24 Z" fill={adaptColor('#E3E9F0', style, '#DCDFE2')} stroke={ink} strokeWidth={3.5} />
          <ellipse cx={64} cy={0} rx={12} ry={34} fill={adaptColor('#32C5FF', style, '#B2B6BC')} stroke={ink} strokeWidth={3.2} />
          {/* Air pulse rings */}
          <ellipse cx={108} cy={0} rx={10} ry={46} fill="none" stroke={adaptColor('#6EE7FF', style, '#FFF')} strokeWidth={5} />
          <ellipse cx={142} cy={0} rx={12} ry={58} fill="none" stroke={adaptColor('#6EE7FF', style, '#FFF')} strokeWidth={3.5} opacity={0.75} />
        </g>
      );
    case 'rasengan':
      return (
        <g transform="translate(72, -108)">
          <circle cx={0} cy={0} r={66} fill={adaptColor('#2AD8FF', style, '#B8C0C8')} opacity={0.34} />
          <circle cx={0} cy={0} r={44} fill={adaptColor('#5EEBFF', style, '#FFFFFF')} stroke={ink} strokeWidth={3} />
          <ellipse cx={0} cy={0} rx={38} ry={14} fill="none" stroke="#FFFFFF" strokeWidth={4} transform="rotate(28)" />
          <ellipse cx={0} cy={0} rx={38} ry={14} fill="none" stroke="#FFFFFF" strokeWidth={4} transform="rotate(-32)" />
          <circle cx={0} cy={0} r={18} fill="#FFFFFF" />
        </g>
      );
    case 'big_light':
      return (
        <g transform="translate(46, -84)">
          <polygon points="36,-10 210,-85 210,85 36,10" fill={adaptColor('#FFF099', style, '#FFFFFF')} opacity={0.42} />
          <rect x={-10} y={-14} width={44} height={28} rx={6} fill={adaptColor('#E84D4D', style, '#666')} stroke={ink} strokeWidth={3} />
          <ellipse cx={36} cy={0} rx={8} ry={18} fill="#FFF7C4" stroke={ink} strokeWidth={2.5} />
        </g>
      );
    case 'kunai':
      return (
        <g transform="translate(60, -88) rotate(-18)">
          <polygon points="0,-11 64,0 0,11 -12,0" fill={adaptColor('#CBD5E1', style, '#D8DADE')} stroke={ink} strokeWidth={2.8} />
          <rect x={-36} y={-4} width={24} height={8} fill={ink} />
          <circle cx={-42} cy={0} r={7} fill="none" stroke={ink} strokeWidth={3} />
        </g>
      );
    case 'dorayaki':
      return (
        <g transform="translate(56, -78)">
          <ellipse cx={0} cy={8} rx={28} ry={12} fill={adaptColor('#C87D32', style, '#8A8070')} stroke={ink} strokeWidth={2.8} />
          <ellipse cx={0} cy={0} rx={24} ry={8} fill={adaptColor('#4A2B24', style, '#403B36')} />
          <ellipse cx={0} cy={-6} rx={28} ry={12} fill={adaptColor('#DE923E', style, '#A69882')} stroke={ink} strokeWidth={2.8} />
        </g>
      );
    case 'ramen_bowl':
      return (
        <g transform="translate(52, -74)">
          <path d="M -30 -4 L 30 -4 Q 24 26 0 26 Q -24 26 -30 -4 Z" fill={adaptColor('#E84D3D', style, '#555')} stroke={ink} strokeWidth={2.8} />
          <ellipse cx={0} cy={-4} rx={29} ry={9} fill={adaptColor('#F7D794', style, '#ECE6D8')} stroke={ink} strokeWidth={2.4} />
          <path d="M -10 -18 Q -6 -28 -10 -38 M 6 -16 Q 10 -26 6 -36" fill="none" stroke="#FFFFFF" strokeWidth={2.5} opacity={0.8} />
        </g>
      );
    case 'katana':
      return (
        <g transform="translate(64, -96) rotate(26)">
          <path d="M -4 20 L -2 -160 Q 2 -176 8 -158 L 6 20 Z" fill={adaptColor('#E8F1F8', style, '#EAEAEA')} stroke={ink} strokeWidth={2.8} />
          <line x1={1} y1={14} x2={1} y2={-152} stroke="#FFFFFF" strokeWidth={2} opacity={0.85} />
          <rect x={-16} y={18} width={32} height={8} rx={2} fill={adaptColor('#D8A96B', style, '#666')} stroke={ink} strokeWidth={2.5} />
          <rect x={-6} y={26} width={12} height={44} rx={3} fill={ink} />
        </g>
      );
    case 'energy_blade':
      return (
        <g transform="translate(66, -98) rotate(26)">
          <polygon points="-9,18 -4,-162 6,-180 12,-154 9,18" fill={adaptColor('#36D6FF', style, '#FFFFFF')} stroke={ink} strokeWidth={2.5} />
          <polygon points="-3,10 0,-144 4,-154 5,10" fill="#FFFFFF" opacity={0.85} />
          <rect x={-14} y={16} width={28} height={10} rx={3} fill="#1E2430" stroke={ink} strokeWidth={2.4} />
          <rect x={-5} y={26} width={10} height={38} rx={2} fill="#2A3140" stroke={ink} strokeWidth={2} />
        </g>
      );
    case 'staff':
      return (
        <g transform="translate(68, -94) rotate(12)">
          <rect x={-5} y={-145} width={10} height={240} rx={4} fill={adaptColor('#6E4B3A', style, '#444')} stroke={ink} strokeWidth={2.6} />
          <circle cx={0} cy={-162} r={20} fill={adaptColor('#5EEBFF', style, '#FFF')} stroke={ink} strokeWidth={3} />
          <circle cx={-5} cy={-168} r={6} fill="#FFFFFF" opacity={0.85} />
        </g>
      );
    case 'shield':
      return (
        <g transform="translate(-62, -88)">
          <path d="M 0 -52 L 38 -36 L 32 22 L 0 56 L -32 22 L -38 -36 Z" fill={adaptColor('#2F4C6E', style, '#555')} stroke={ink} strokeWidth={3.5} />
          <path d="M 0 -38 L 24 -26 L 20 14 L 0 38 L -20 14 L -24 -26 Z" fill={adaptColor('#D8A96B', style, '#AAA')} opacity={0.65} />
        </g>
      );
    case 'shuriken':
      return (
        <g transform="translate(62, -94) rotate(22)">
          <polygon points="0,-24 8,-8 24,0 8,8 0,24 -8,8 -24,0 -8,-8" fill={adaptColor('#CFD8DC', style, '#DDD')} stroke={ink} strokeWidth={2.6} />
          <circle cx={0} cy={0} r={5} fill="#FFFFFF" stroke={ink} strokeWidth={2} />
        </g>
      );
    case 'scroll':
      return (
        <g transform="translate(52, -78) rotate(-18)">
          <rect x={-26} y={-12} width={52} height={24} rx={4} fill={adaptColor('#F2E3C4', style, '#EAE4D8')} stroke={ink} strokeWidth={2.6} />
          <rect x={-30} y={-15} width={8} height={30} rx={2} fill={adaptColor('#B83344', style, '#333')} stroke={ink} strokeWidth={2.2} />
          <rect x={22} y={-15} width={8} height={30} rx={2} fill={adaptColor('#B83344', style, '#333')} stroke={ink} strokeWidth={2.2} />
        </g>
      );
    case 'book':
      return (
        <g transform="translate(54, -84) rotate(-8)">
          <rect x={-20} y={-28} width={40} height={54} rx={3} fill={adaptColor('#7A2E3A', style, '#444')} stroke={ink} strokeWidth={2.8} />
          <rect x={-12} y={-22} width={24} height={42} fill="none" stroke={adaptColor('#E8C87A', style, '#DDD')} strokeWidth={1.8} />
        </g>
      );
    default:
      return null;
  }
}

function renderDoraemon(p: ComicPanelCharacter, style: ComicArtStyle, ink: string) {
  const blue = adaptColor('#009CE6', style, '#70757A');
  const blueShade = adaptColor('#0076B8', style, '#4A4E52');
  const red = adaptColor('#E62E2E', style, '#3A3A3D');
  const gold = adaptColor('#FFD43B', style, '#E5E5E5');
  const sw = style === 'pencil' ? 2.6 : 3.6;
  const isShock = p.expression === 'shocked' || p.expression === 'panic' || p.expression === 'scared';
  const isSmile = p.expression === 'smiling' || p.expression === 'grin' || p.expression === 'smirk';
  const isDet = p.expression === 'determined' || p.expression === 'angry' || p.expression === 'intense';

  return (
    <g>
      {p.aura && <ellipse cx={0} cy={-110} rx={125} ry={145} fill={adaptColor('#32C5FF', style, '#FFF')} opacity={0.28} />}
      {/* Ground shadow */}
      {p.pose !== 'closeup_face' && <ellipse cx={0} cy={6} rx={72} ry={14} fill={ink} opacity={0.25} />}

      {/* Stubby White Feet */}
      <ellipse cx={-34} cy={-8} rx={28} ry={15} fill="#FFFFFF" stroke={ink} strokeWidth={sw} />
      <ellipse cx={34} cy={-8} rx={28} ry={15} fill="#FFFFFF" stroke={ink} strokeWidth={sw} />

      {/* Round Blue Body */}
      <ellipse cx={0} cy={-74} rx={70} ry={66} fill={blue} stroke={ink} strokeWidth={sw} />
      <path d="M -68 -74 A 70 66 0 0 0 -10 -10 L -10 -138 Z" fill={blueShade} opacity={0.35} />
      {/* White Belly Circle */}
      <circle cx={0} cy={-72} r={50} fill="#FFFFFF" stroke={ink} strokeWidth={sw * 0.85} />
      {/* Iconic 4D Pocket */}
      <path d="M -36 -74 L 36 -74 A 36 34 0 0 1 -36 -74 Z" fill="#FFFFFF" stroke={ink} strokeWidth={sw * 0.85} />

      {/* Arms + Round White Hands */}
      <path d="M -60 -98 Q -98 -82 -90 -44" fill="none" stroke={blue} strokeWidth={24} strokeLinecap="round" />
      <path d="M -60 -98 Q -98 -82 -90 -44" fill="none" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
      <circle cx={-92} cy={-44} r={17} fill="#FFFFFF" stroke={ink} strokeWidth={sw} />
      <path d="M 60 -98 Q 92 -92 84 -78" fill="none" stroke={blue} strokeWidth={24} strokeLinecap="round" />
      <circle cx={82} cy={-78} r={17} fill="#FFFFFF" stroke={ink} strokeWidth={sw} />

      {/* Red Collar + Golden Bell */}
      <rect x={-56} y={-136} width={112} height={16} rx={8} fill={red} stroke={ink} strokeWidth={sw} />
      <circle cx={0} cy={-120} r={15} fill={gold} stroke={ink} strokeWidth={sw * 0.9} />
      <line x1={-13} y1={-122} x2={13} y2={-122} stroke={ink} strokeWidth={2.5} />
      <circle cx={0} cy={-115} r={3.5} fill={ink} />

      {/* Iconic Big Round Head */}
      <ellipse cx={0} cy={-194} rx={84} ry={74} fill={blue} stroke={ink} strokeWidth={sw} />
      <path d="M -78 -182 A 84 74 0 0 1 -15 -264 L -24 -128 Z" fill={blueShade} opacity={0.28} />
      {/* White Inner Face Oval */}
      <ellipse cx={0} cy={-182} rx={68} ry={58} fill="#FFFFFF" stroke={ink} strokeWidth={sw * 0.85} />

      {/* Big Oval Eyes */}
      <ellipse cx={-19} cy={-224} rx={19} ry={isShock ? 25 : 22} fill="#FFFFFF" stroke={ink} strokeWidth={sw * 0.85} />
      <ellipse cx={19} cy={-224} rx={19} ry={isShock ? 25 : 22} fill="#FFFFFF" stroke={ink} strokeWidth={sw * 0.85} />
      {isSmile ? (
        <>
          <path d="M -28 -220 Q -19 -236 -10 -220" fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />
          <path d="M 10 -220 Q 19 -236 28 -220" fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx={-13} cy={-220} r={isShock ? 5 : 6.5} fill={ink} />
          <circle cx={13} cy={-220} r={isShock ? 5 : 6.5} fill={ink} />
          <circle cx={-11} cy={-222} r={2.2} fill="#FFFFFF" />
          <circle cx={15} cy={-222} r={2.2} fill="#FFFFFF" />
        </>
      )}
      {isDet && (
        <>
          <path d="M -38 -244 L -6 -232" stroke={ink} strokeWidth={5} strokeLinecap="round" />
          <path d="M 38 -244 L 6 -232" stroke={ink} strokeWidth={5} strokeLinecap="round" />
        </>
      )}

      {/* Red Nose + Vertical Philtrum */}
      <line x1={0} y1={-192} x2={0} y2={-162} stroke={ink} strokeWidth={3} />
      <circle cx={0} cy={-198} r={11} fill={red} stroke={ink} strokeWidth={sw * 0.85} />
      <circle cx={-3} cy={-201} r={3.5} fill="#FFFFFF" />

      {/* 6 Crisp Whiskers */}
      {[-1, 1].map(side => (
        <g key={side} stroke={ink} strokeWidth={2.8} strokeLinecap="round">
          <line x1={side * 16} y1={-188} x2={side * 54} y2={-198} />
          <line x1={side * 18} y1={-178} x2={side * 56} y2={-178} />
          <line x1={side * 16} y1={-168} x2={side * 52} y2={-158} />
        </g>
      ))}

      {/* Expressive Mouth */}
      {isShock ? (
        <ellipse cx={0} cy={-148} rx={22} ry={18} fill={red} stroke={ink} strokeWidth={3} />
      ) : (
        <path d="M -40 -162 Q 0 -132 40 -162" fill="none" stroke={ink} strokeWidth={3.5} strokeLinecap="round" />
      )}

      {renderProp(p.prop, style, ink)}
    </g>
  );
}

function renderNaruto(p: ComicPanelCharacter, style: ComicArtStyle, ink: string) {
  const orange = adaptColor('#FF731D', style, '#7C8086');
  const orangeShade = adaptColor('#D14D0E', style, '#52565C');
  const black = adaptColor('#1A1D24', style, '#222428');
  const yellow = adaptColor('#FFD93D', style, '#EAE6D8');
  const skin = adaptColor('#F5CEB0', style, '#F0EAE0');
  const blueEye = adaptColor('#2196F3', style, '#40454C');
  const metal = adaptColor('#CFD6DE', style, '#D4D6DA');
  const sw = style === 'pencil' ? 2.4 : 3.4;
  const isGrin = p.expression === 'grin' || p.expression === 'smiling' || p.expression === 'smirk';
  const isShock = p.expression === 'shocked' || p.expression === 'panic';
  const isDet = p.expression === 'determined' || p.expression === 'angry' || p.expression === 'intense' || p.expression === 'neutral';

  return (
    <g>
      {p.aura && (
        <>
          <ellipse cx={0} cy={-125} rx={120} ry={165} fill={adaptColor('#FFAE38', style, '#FFFFFF')} opacity={0.28} />
          <path d="M -85 0 Q -110 -150 -30 -280 Q 0 -315 34 -275 Q 112 -145 84 0" fill="none" stroke={adaptColor('#FFD452', style, '#FFF')} strokeWidth={7} opacity={0.75} />
        </>
      )}
      {p.pose !== 'closeup_face' && <ellipse cx={0} cy={6} rx={68} ry={13} fill={ink} opacity={0.26} />}

      {/* Legs + Ninja Sandals */}
      {p.pose !== 'closeup_face' && (
        <g>
          <path d="M -38 -52 L -48 0 L -14 0 L -6 -52 Z" fill={orange} stroke={ink} strokeWidth={sw} />
          <path d="M 6 -52 L 16 0 L 50 0 L 38 -52 Z" fill={orangeShade} stroke={ink} strokeWidth={sw} />
          <rect x={-52} y={-14} width={40} height={14} rx={5} fill={adaptColor('#1D3557', style, '#222')} stroke={ink} strokeWidth={2.5} />
          <rect x={14} y={-14} width={40} height={14} rx={5} fill={adaptColor('#1D3557', style, '#222')} stroke={ink} strokeWidth={2.5} />
        </g>
      )}

      {/* Orange & Black Tracksuit Torso */}
      <path d="M -48 -154 L 48 -154 L 44 -48 L -44 -48 Z" fill={orange} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      {/* Cel-shading shadow wedge & jacket fold creases */}
      <path d="M -48 -154 L -8 -154 L -12 -48 L -44 -48 Z" fill={orangeShade} opacity={0.45} />
      <path d="M -28 -84 L -12 -74 M 26 -92 L 10 -78" stroke={ink} strokeWidth={2.2} opacity={0.45} strokeLinecap="round" />
      {/* Black Upper Shoulders & Collar */}
      <path d="M -52 -156 L 52 -156 L 46 -112 L -46 -112 Z" fill={black} stroke={ink} strokeWidth={sw} />
      <rect x={-22} y={-172} width={44} height={24} rx={4} fill={black} stroke={ink} strokeWidth={sw} />
      {/* Center zipper line & glossy rim light */}
      <line x1={0} y1={-152} x2={0} y2={-48} stroke="#FFFFFF" strokeWidth={2.5} />
      <line x1={43} y1={-146} x2={39} y2={-56} stroke="#FFFFFF" strokeWidth={3.2} opacity={0.32} strokeLinecap="round" />

      {/* Arms */}
      <path d="M -46 -140 L -78 -86" stroke={black} strokeWidth={24} strokeLinecap="round" />
      <path d="M 46 -140 L 68 -106" stroke={black} strokeWidth={24} strokeLinecap="round" />
      <circle cx={-80} cy={-84} r={13} fill={skin} stroke={ink} strokeWidth={sw * 0.8} />
      <circle cx={70} cy={-104} r={13} fill={skin} stroke={ink} strokeWidth={sw * 0.8} />

      {/* Neck with cast chin shadow & Face */}
      <rect x={-13} y={-194} width={26} height={28} fill={skin} stroke={ink} strokeWidth={sw * 0.8} />
      <path d="M -13 -194 L 13 -194 L 13 -178 Q 0 -170 -13 -178 Z" fill="#000000" opacity={0.2} />
      <g transform="translate(0, -224)">
        <path d="M -36 -18 Q -38 18 0 42 Q 38 18 36 -18 Q 34 -46 0 -46 Q -34 -46 -36 -18 Z" fill={skin} stroke={ink} strokeWidth={sw} />
        <path d="M -36 -16 Q -36 16 0 40 L -6 40 Q -26 16 -24 -16 Z" fill="#000000" opacity={0.1} />
        <path d="M -3 8 L 0 13 L 3 8" fill="none" stroke={ink} strokeWidth={2} strokeLinecap="round" opacity={0.55} />

        {/* 3 Iconic Whisker Marks per Cheek */}
        {[-1, 1].map(side => (
          <g key={side} stroke={ink} strokeWidth={2.5} strokeLinecap="round">
            <line x1={side * 16} y1={10} x2={side * 30} y2={6} />
            <line x1={side * 17} y1={17} x2={side * 32} y2={17} />
            <line x1={side * 15} y1={24} x2={side * 28} y2={27} />
          </g>
        ))}

        {/* Expressive Sharp Anime Eyes */}
        {isShock ? (
          <>
            <circle cx={-15} cy={-2} r={8} fill="#FFFFFF" stroke={ink} strokeWidth={2.5} />
            <circle cx={15} cy={-2} r={8} fill="#FFFFFF" stroke={ink} strokeWidth={2.5} />
            <circle cx={-15} cy={-2} r={2.5} fill={ink} />
            <circle cx={15} cy={-2} r={2.5} fill={ink} />
          </>
        ) : (
          <>
            <polygon points="-26,-6 -6,-2 -8,7 -24,6" fill="#FFFFFF" stroke={ink} strokeWidth={2.2} />
            <polygon points="26,-6 6,-2 8,7 24,6" fill="#FFFFFF" stroke={ink} strokeWidth={2.2} />
            <circle cx={-15} cy={2} r={4.5} fill={blueEye} />
            <circle cx={15} cy={2} r={4.5} fill={blueEye} />
            <circle cx={-16} cy={0} r={1.8} fill="#FFFFFF" />
            <circle cx={14} cy={0} r={1.8} fill="#FFFFFF" />
            {isDet && (
              <>
                <path d="M -28 -12 L -5 -5" stroke={ink} strokeWidth={4} strokeLinecap="round" />
                <path d="M 28 -12 L 5 -5" stroke={ink} strokeWidth={4} strokeLinecap="round" />
              </>
            )}
          </>
        )}

        {/* Mouth */}
        {isGrin ? (
          <path d="M -14 20 Q 0 34 16 18 Z" fill="#FFFFFF" stroke={ink} strokeWidth={2.8} />
        ) : isShock ? (
          <ellipse cx={0} cy={24} rx={9} ry={11} fill={ink} />
        ) : (
          <line x1={-9} y1={24} x2={9} y2={24} stroke={ink} strokeWidth={3} strokeLinecap="round" />
        )}

        {/* Iconic Golden Spiky Hair */}
        <path
          d="M -42 -12 L -56 -26 L -38 -36 L -48 -62 L -22 -48 L -18 -78 L 2 -52 L 16 -80 L 24 -48 L 50 -64 L 40 -36 L 58 -24 L 40 -10 L 34 -28 L -34 -28 Z"
          fill={yellow}
          stroke={ink}
          strokeWidth={sw}
          strokeLinejoin="round"
        />

        {/* Ninja Forehead Protector Headband */}
        <rect x={-39} y={-32} width={78} height={20} rx={3} fill={adaptColor('#243045', style, '#222')} stroke={ink} strokeWidth={2.8} />
        <rect x={-22} y={-30} width={44} height={16} rx={3} fill={metal} stroke={ink} strokeWidth={2.2} />
        <path d="M -5 -22 C -5 -27 6 -27 6 -21 C 6 -16 -2 -16 -2 -20" fill="none" stroke={ink} strokeWidth={2} />
      </g>

      {renderProp(p.prop, style, ink)}
    </g>
  );
}

function getJawPath(jawline: ComicCharacterRig['jawline'], w: number, h: number): string {
  switch (jawline) {
    case 'sharp':
      return `M ${-w} ${-h * 0.36} Q ${-w * 1.02} ${h * 0.32} 0 ${h * 0.98} Q ${w * 1.02} ${h * 0.32} ${w} ${-h * 0.36} Q ${w * 0.92} ${-h} 0 ${-h} Q ${-w * 0.92} ${-h} ${-w} ${-h * 0.36} Z`;
    case 'square':
      return `M ${-w} ${-h * 0.38} L ${-w * 0.94} ${h * 0.56} Q ${-w * 0.65} ${h * 0.88} 0 ${h * 0.9} Q ${w * 0.65} ${h * 0.88} ${w * 0.94} ${h * 0.56} L ${w} ${-h * 0.38} Q ${w * 0.92} ${-h} 0 ${-h} Q ${-w * 0.92} ${-h} ${-w} ${-h * 0.38} Z`;
    case 'heart':
      return `M ${-w * 1.04} ${-h * 0.3} Q ${-w * 0.96} ${h * 0.38} 0 ${h * 0.96} Q ${w * 0.96} ${h * 0.38} ${w * 1.04} ${-h * 0.3} Q ${w * 0.9} ${-h} 0 ${-h * 0.95} Q ${-w * 0.9} ${-h} ${-w * 1.04} ${-h * 0.3} Z`;
    case 'soft':
      return `M ${-w * 1.02} ${-h * 0.25} Q ${-w * 1.04} ${h * 0.72} 0 ${h * 0.88} Q ${w * 1.04} ${h * 0.72} ${w * 1.02} ${-h * 0.25} Q ${w * 0.95} ${-h} 0 ${-h} Q ${-w * 0.95} ${-h} ${-w * 1.02} ${-h * 0.25} Z`;
    default:
      return `M ${-w} ${-h * 0.35} Q ${-w * 1.02} ${h * 0.45} 0 ${h * 0.92} Q ${w * 1.02} ${h * 0.45} ${w} ${-h * 0.35} Q ${w * 0.94} ${-h} 0 ${-h} Q ${-w * 0.94} ${-h} ${-w} ${-h * 0.35} Z`;
  }
}

function renderCustomPathSnippet(d: string | undefined, stroke: string, fill: string, sw: number) {
  if (!d || typeof d !== 'string') return null;
  const trimmed = d.trim();
  if (!trimmed || !/^[MLHVCSQTAZmlhvcsqtaz0-9\s.,-]+$/.test(trimmed)) return null;
  return (
    <path
      d={trimmed}
      fill={fill}
      stroke={stroke}
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

function renderFriend(
  archetype: ComicCharacterRig['archetype'],
  p: ComicPanelCharacter,
  rig: ComicCharacterRig,
  style: ComicArtStyle,
  ink: string
) {
  const sw = style === 'pencil' ? 2.3 : style === 'noir_ink' ? 3.4 : 3;
  const isGian = archetype === 'big_bully';
  const isNobita = archetype === 'school_boy';
  const isShizuka = archetype === 'school_girl';
  const isSuneo = archetype === 'rich_kid';
  const isCustom = archetype === 'generic';

  const skin = adaptColor(
    isCustom ? (rig.skinTone || '#E8C5A8') : '#F3D3B8',
    style,
    '#EFE8DA'
  );
  const skinShade = adaptColor(rig.skinShadowTone || '#C69A7B', style, '#D0C4B2');
  const shirt = adaptColor(
    isGian ? '#F58220' : isNobita ? '#F5D142' : isShizuka ? '#F27C9D' : isSuneo ? '#4EB5B0' : (rig.outfitColor || '#2B3A4D'),
    style,
    '#666A70'
  );
  const secondary = adaptColor(rig.secondaryColor || '#1D2430', style, '#35383D');
  const accent = adaptColor(p.highlightColor || rig.accentColor || '#D8A96B', style, '#9A9EA4');
  const pants = adaptColor(isNobita || isShizuka ? '#1E3557' : secondary, style, '#35383D');
  const hair = adaptColor(
    isShizuka ? '#3D2B24' : (isNobita || isGian || isSuneo) ? '#1E2026' : (rig.hairColor || '#1F2330'),
    style,
    '#222428'
  );
  const hairSheen = adaptColor(rig.hairHighlightColor || '#FFFFFF', style, '#FFFFFF');
  const eyeCol = adaptColor(rig.eyeColor || accent, style, ink);

  // Anatomical build scaling
  const buildMap: Record<NonNullable<ComicCharacterRig['build']>, number> = {
    petite: 36,
    slim: 40,
    athletic: 46,
    broad: 58,
    stocky: 62,
    towering: 54,
  };
  const wBody = isGian ? 64 : (isCustom && rig.build ? buildMap[rig.build] : 42);
  const hTorso = rig.build === 'towering' ? 168 : 152;
  const isShock = p.expression === 'shocked' || p.expression === 'panic' || p.expression === 'scared';
  const isAngry = p.expression === 'angry' || p.expression === 'determined' || p.expression === 'intense';
  const isSmile = p.expression === 'smiling' || p.expression === 'grin' || p.expression === 'smirk';
  const headW = isGian ? 46 : rig.jawline === 'square' ? 40 : 36;
  const headH = isGian ? 46 : 44;
  const jawPath = getJawPath(isGian ? 'square' : rig.jawline, headW, headH);
  const hairStyle = isShizuka ? 'twin_tails' : isSuneo ? 'undercut' : (isNobita || isGian) ? 'short_messy' : rig.hairStyle;
  const outfitStyle = isCustom ? (rig.outfitStyle || 'tactical_jacket') : 'casual_tee';
  const capeStyle = rig.capeOrScarf && rig.capeOrScarf !== 'none'
    ? rig.capeOrScarf
    : rig.accessory === 'cape'
    ? 'cape'
    : rig.accessory === 'scarf'
    ? 'scarf'
    : 'none';
  const isGlossy = style === 'colorful_anime' || style === '3d';

  return (
    <g>
      {/* Optional Aura / Custom Aura Vector */}
      {p.aura && (
        <g>
          <ellipse cx={0} cy={-120} rx={wBody * 2.2} ry={175} fill={accent} opacity={0.22} />
          <path d={`M ${-wBody * 1.4} 0 Q ${-wBody * 1.8} -150 ${-wBody * 0.5} -285 Q 0 -318 ${wBody * 0.5} -280 Q ${wBody * 1.8} -145 ${wBody * 1.4} 0`} fill="none" stroke={accent} strokeWidth={5.5} opacity={0.78} />
        </g>
      )}
      {renderCustomPathSnippet(rig.customAuraSvg, accent, 'none', 4)}

      {p.pose !== 'closeup_face' && <ellipse cx={0} cy={6} rx={wBody * 1.25} ry={12} fill={ink} opacity={0.24} />}

      {/* Flowing Cape / Scarf / Mantle behind body */}
      {capeStyle === 'cape' && (
        <path d={`M ${-wBody * 0.9} ${-hTorso + 4} Q ${-wBody * 2.2} -80 ${-wBody * 2.5} 12 L ${wBody * 0.9} 0 L ${wBody * 0.9} ${-hTorso + 4} Z`} fill={accent} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      )}
      {capeStyle === 'shoulder_mantle' && (
        <path d={`M ${-wBody * 1.25} ${-hTorso + 16} Q 0 ${-hTorso - 26} ${wBody * 1.25} ${-hTorso + 16} L ${wBody * 1.05} ${-hTorso + 56} L ${-wBody * 1.05} ${-hTorso + 56} Z`} fill={secondary} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      )}
      {(capeStyle === 'scarf' || capeStyle === 'muffler') && (
        <path d={`M ${-wBody * 0.55} ${-hTorso + 4} Q ${-wBody * 1.9} ${-hTorso + 22} ${-wBody * 2.6} ${-hTorso + 54} Q ${-wBody * 1.8} ${-hTorso + 68} ${-wBody * 1.15} ${-hTorso + 44} Z`} fill={accent} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      )}

      {/* Legs & Boots */}
      {p.pose !== 'closeup_face' && (
        <g>
          <path d={`M ${-wBody * 0.65} -58 L ${-wBody * 0.72} 0 L ${-wBody * 0.14} 0 L ${-wBody * 0.1} -58 Z`} fill={pants} stroke={ink} strokeWidth={sw} />
          <path d={`M ${wBody * 0.1} -58 L ${wBody * 0.14} 0 L ${wBody * 0.72} 0 L ${wBody * 0.65} -58 Z`} fill={pants} stroke={ink} strokeWidth={sw} />
          <rect x={-wBody * 0.76} y={-16} width={wBody * 0.66} height={16} rx={4} fill={secondary} stroke={ink} strokeWidth={2.5} />
          <rect x={wBody * 0.12} y={-16} width={wBody * 0.66} height={16} rx={4} fill={secondary} stroke={ink} strokeWidth={2.5} />
        </g>
      )}

      {/* Wardrobe Silhouettes (10 distinct real comic/fashion cuts) */}
      <g>
        {outfitStyle === 'trench_coat' ? (
          <>
            <path d={`M ${-wBody} ${-hTorso} L ${wBody} ${-hTorso} L ${wBody * 1.38} -8 L ${-wBody * 1.38} -8 Z`} fill={shirt} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
            <line x1={0} y1={-hTorso} x2={0} y2={-8} stroke={ink} strokeWidth={2.8} />
            <path d={`M ${-wBody * 0.45} ${-hTorso} L 0 ${-hTorso + 48} L ${wBody * 0.45} ${-hTorso}`} fill={secondary} stroke={ink} strokeWidth={2.5} />
            <rect x={-wBody * 0.92} y={-88} width={wBody * 1.84} height={12} fill={secondary} stroke={ink} strokeWidth={2} />
          </>
        ) : outfitStyle === 'kimono_robe' ? (
          <>
            <path d={`M ${-wBody} ${-hTorso} L ${wBody} ${-hTorso} L ${wBody * 1.18} -24 L ${-wBody * 1.18} -24 Z`} fill={shirt} stroke={ink} strokeWidth={sw} />
            <path d={`M ${-wBody * 0.35} ${-hTorso} L ${wBody * 0.55} -76`} stroke={accent} strokeWidth={9} />
            <rect x={-wBody * 0.96} y={-84} width={wBody * 1.92} height={22} fill={accent} stroke={ink} strokeWidth={2.5} />
          </>
        ) : outfitStyle === 'armor_plate' ? (
          <>
            <path d={`M ${-wBody} ${-hTorso} L ${wBody} ${-hTorso} L ${wBody * 0.85} -54 L ${-wBody * 0.85} -54 Z`} fill={shirt} stroke={ink} strokeWidth={sw} />
            {/* Shoulder pauldrons */}
            <path d={`M ${-wBody * 1.32} ${-hTorso + 22} Q ${-wBody} ${-hTorso - 20} ${-wBody * 0.4} ${-hTorso + 8} Z`} fill={secondary} stroke={ink} strokeWidth={sw} />
            <path d={`M ${wBody * 1.32} ${-hTorso + 22} Q ${wBody} ${-hTorso - 20} ${wBody * 0.4} ${-hTorso + 8} Z`} fill={secondary} stroke={ink} strokeWidth={sw} />
            <path d={`M ${-wBody * 0.55} ${-hTorso + 26} L 0 ${-hTorso + 64} L ${wBody * 0.55} ${-hTorso + 26}`} fill="none" stroke={accent} strokeWidth={4} />
          </>
        ) : outfitStyle === 'suit_tie' ? (
          <>
            <path d={`M ${-wBody} ${-hTorso} L ${wBody} ${-hTorso} L ${wBody * 0.9} -54 L ${-wBody * 0.9} -54 Z`} fill={shirt} stroke={ink} strokeWidth={sw} />
            <polygon points={`-18,${-hTorso} 18,${-hTorso} 0,${-hTorso + 62}`} fill="#FFFFFF" stroke={ink} strokeWidth={2} />
            <polygon points={`-5,${-hTorso + 8} 5,${-hTorso + 8} 9,${-hTorso + 56} 0,${-hTorso + 70} -9,${-hTorso + 56}`} fill={accent} stroke={ink} strokeWidth={1.6} />
          </>
        ) : (
          <>
            <path d={`M ${-wBody} ${-hTorso} L ${wBody} ${-hTorso} L ${wBody * 0.9} -54 L ${-wBody * 0.9} -54 Z`} fill={shirt} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
            {(outfitStyle === 'tactical_jacket' || outfitStyle === 'street_hoodie' || outfitStyle === 'tracksuit') && (
              <>
                <line x1={0} y1={-hTorso} x2={0} y2={-54} stroke={ink} strokeWidth={2.5} />
                <path d={`M ${-wBody * 0.5} ${-hTorso} L 0 ${-hTorso + 28} L ${wBody * 0.5} ${-hTorso}`} fill="none" stroke={accent} strokeWidth={6} strokeLinecap="round" />
              </>
            )}
            {outfitStyle === 'school_uniform' && (
              <path d={`M ${-wBody * 0.5} ${-hTorso} L 0 ${-hTorso + 38} L ${wBody * 0.5} ${-hTorso}`} fill="#FFFFFF" stroke={ink} strokeWidth={2.4} />
            )}
            {outfitStyle === 'bodysuit' && (
              <>
                <path d={`M ${-wBody * 0.72} ${-hTorso + 14} Q 0 ${-hTorso + 52} ${wBody * 0.72} ${-hTorso + 14}`} fill="none" stroke={accent} strokeWidth={3.2} />
                <line x1={0} y1={-hTorso + 34} x2={0} y2={-54} stroke={secondary} strokeWidth={3} />
                <path d={`M ${-wBody * 0.52} -92 L ${-wBody * 0.25} -56 M ${wBody * 0.52} -92 L ${wBody * 0.25} -56`} fill="none" stroke={accent} strokeWidth={2.2} opacity={0.8} />
              </>
            )}
          </>
        )}

        {/* Cel-shading shadow wedge, fabric creases & rim highlight */}
        <path d={`M ${-wBody} ${-hTorso} L ${-wBody * 0.16} ${-hTorso} L ${-wBody * 0.24} -54 L ${-wBody * 0.9} -54 Z`} fill="#000000" opacity={style === '3d' ? 0.26 : 0.14} />
        <path d={`M ${-wBody * 0.55} -94 L ${-wBody * 0.2} -82 M ${wBody * 0.5} -100 L ${wBody * 0.2} -84`} stroke={ink} strokeWidth={2} opacity={0.32} strokeLinecap="round" />
        {isGlossy && (
          <line x1={wBody * 0.86} y1={-hTorso + 8} x2={wBody * 0.78} y2={-62} stroke="#FFFFFF" strokeWidth={3} opacity={0.34} strokeLinecap="round" />
        )}
        {/* Gian signature black zigzag stripe */}
        {isGian && <path d="M -52 -106 L -30 -92 L -10 -106 L 10 -92 L 30 -106 L 52 -92" fill="none" stroke={ink} strokeWidth={9} />}
      </g>

      {/* Custom Freehand AI Outfit Vector Art */}
      {renderCustomPathSnippet(rig.customOutfitSvg, ink, accent, 2.8)}

      {/* Arms & Hands */}
      <line x1={-wBody} y1={-hTorso + 16} x2={-wBody - 22} y2={-78} stroke={shirt} strokeWidth={isGian ? 28 : 19} strokeLinecap="round" />
      <line x1={wBody} y1={-hTorso + 16} x2={wBody + 22} y2={-82} stroke={shirt} strokeWidth={isGian ? 28 : 19} strokeLinecap="round" />
      <circle cx={-wBody - 22} cy={-78} r={isGian ? 16 : 11.5} fill={skin} stroke={ink} strokeWidth={sw * 0.8} />
      <circle cx={wBody + 22} cy={-82} r={isGian ? 16 : 11.5} fill={skin} stroke={ink} strokeWidth={sw * 0.8} />

      {/* Scarf wrap around collar */}
      {(capeStyle === 'scarf' || capeStyle === 'muffler') && (
        <rect x={-wBody * 0.62} y={-hTorso - 10} width={wBody * 1.24} height={22} rx={9} fill={accent} stroke={ink} strokeWidth={sw * 0.9} />
      )}

      {/* Neck with cast chin shadow */}
      <rect x={-12} y={-hTorso - 28} width={24} height={32} fill={skin} stroke={ink} strokeWidth={sw * 0.8} />
      <path d={`M -12 ${-hTorso - 28} L 12 ${-hTorso - 28} L 12 ${-hTorso - 12} Q 0 ${-hTorso - 4} -12 ${-hTorso - 12} Z`} fill="#000000" opacity={0.22} />

      {/* Head Group */}
      <g transform={`translate(0, ${-hTorso - 56})`}>
        {/* Ears */}
        <ellipse cx={-headW - 2} cy={2} rx={7} ry={11} fill={skin} stroke={ink} strokeWidth={sw * 0.75} />
        <ellipse cx={headW + 2} cy={2} rx={7} ry={11} fill={skin} stroke={ink} strokeWidth={sw * 0.75} />

        {/* Back hair volume for long hairstyles */}
        {hairStyle === 'long_flowing' && (
          <path d={`M ${-headW - 6} -6 Q ${-headW - 18} 56 ${-headW - 12} 96 L ${headW + 12} 96 Q ${headW + 18} 56 ${headW + 6} -6 Z`} fill={hair} stroke={ink} strokeWidth={sw} />
        )}
        {hairStyle === 'twin_tails' && (
          <>
            <ellipse cx={-headW - 12} cy={-10} rx={15} ry={34} fill={hair} stroke={ink} strokeWidth={sw} transform={`rotate(16 ${-headW - 12} -10)`} />
            <ellipse cx={headW + 12} cy={-10} rx={15} ry={34} fill={hair} stroke={ink} strokeWidth={sw} transform={`rotate(-16 ${headW + 12} -10)`} />
          </>
        )}
        {hairStyle === 'ponytail' && (
          <path d="M 28 -36 Q 68 -48 76 18 Q 52 2 34 -18 Z" fill={hair} stroke={ink} strokeWidth={sw} />
        )}

        {/* Anatomically shaped face jawline */}
        <path d={jawPath} fill={skin} stroke={ink} strokeWidth={sw} />
        <path d={`M ${-headW + 2} -12 Q ${-headW + 2} 22 -4 38 Q ${-headW + 14} 20 ${-headW + 14} -12 Z`} fill={skinShade} opacity={0.28} />
        {/* Crisp nose mark */}
        <path d="M -2.5 9 L 0 14 L 3 10" fill="none" stroke={ink} strokeWidth={1.9} strokeLinecap="round" opacity={0.6} />

        {/* Facial Marks (Scars, whiskers, freckles, blush, stubble, goatee, war paint, forehead mark) */}
        {rig.faceMarks === 'eye_scar' && (
          <path d="M 14 -24 L 18 14" stroke={adaptColor('#9E3B3B', style, ink)} strokeWidth={3.2} strokeLinecap="round" />
        )}
        {rig.faceMarks === 'cheek_scar' && (
          <path d="M -26 10 L -10 18" stroke={adaptColor('#9E3B3B', style, ink)} strokeWidth={2.8} strokeLinecap="round" />
        )}
        {rig.faceMarks === 'whiskers' &&
          [-1, 1].map(side => (
            <g key={side} stroke={ink} strokeWidth={2} strokeLinecap="round">
              <line x1={side * 14} y1={10} x2={side * 28} y2={7} />
              <line x1={side * 15} y1={16} x2={side * 29} y2={16} />
              <line x1={side * 14} y1={22} x2={side * 26} y2={25} />
            </g>
          ))}
        {rig.faceMarks === 'freckles' && (
          <g fill={skinShade} opacity={0.75}>
            <circle cx={-16} cy={12} r={1.8} /><circle cx={-21} cy={15} r={1.6} /><circle cx={-12} cy={16} r={1.5} />
            <circle cx={16} cy={12} r={1.8} /><circle cx={21} cy={15} r={1.6} /><circle cx={12} cy={16} r={1.5} />
          </g>
        )}
        {rig.faceMarks === 'blush' && (
          <g fill={adaptColor('#F28B9C', style, '#AAA')} opacity={0.42}>
            <ellipse cx={-18} cy={11} rx={9} ry={4.5} /><ellipse cx={18} cy={11} rx={9} ry={4.5} />
          </g>
        )}
        {rig.faceMarks === 'war_paint' && (
          <g stroke={accent} strokeWidth={3.5} strokeLinecap="round">
            <line x1={-26} y1={12} x2={-10} y2={15} /><line x1={26} y1={12} x2={10} y2={15} />
          </g>
        )}
        {rig.faceMarks === 'forehead_mark' && (
          <polygon points="0,-29 -5,-19 0,-12 5,-19" fill={accent} stroke={ink} strokeWidth={1.4} />
        )}
        {rig.faceMarks === 'goatee' && (
          <path d="M -8 29 Q 0 42 8 29 Z" fill={hair} />
        )}
        {rig.faceMarks === 'stubble' && (
          <path d="M -22 18 Q 0 42 22 18 Q 0 32 -22 18 Z" fill={hair} opacity={0.2} />
        )}

        {/* Multi-layered Expressive Eyes */}
        {isNobita ? (
          <g>
            <circle cx={-15} cy={-4} r={13} fill="#FFFFFF" stroke={ink} strokeWidth={3} />
            <circle cx={15} cy={-4} r={13} fill="#FFFFFF" stroke={ink} strokeWidth={3} />
            <line x1={-2} y1={-4} x2={2} y2={-4} stroke={ink} strokeWidth={3} />
            <circle cx={-15} cy={-4} r={isShock ? 2.8 : 4.2} fill={ink} />
            <circle cx={15} cy={-4} r={isShock ? 2.8 : 4.2} fill={ink} />
          </g>
        ) : isShock ? (
          <g>
            <circle cx={-14} cy={-4} r={7.5} fill="#FFFFFF" stroke={ink} strokeWidth={2.5} />
            <circle cx={14} cy={-4} r={7.5} fill="#FFFFFF" stroke={ink} strokeWidth={2.5} />
            <circle cx={-14} cy={-4} r={2.5} fill={ink} />
            <circle cx={14} cy={-4} r={2.5} fill={ink} />
          </g>
        ) : (
          <g>
            {/* Sclera & lash */}
            {rig.eyeShape === 'sharp_shonen' || rig.eyeShape === 'narrow_cool' ? (
              <>
                <polygon points="-25,-7 -6,-2 -8,6 -23,5" fill="#FFFFFF" stroke={ink} strokeWidth={2.2} />
                <polygon points="25,-7 6,-2 8,6 23,5" fill="#FFFFFF" stroke={ink} strokeWidth={2.2} />
                <line x1={-26} y1={-7} x2={-6} y2={-2} stroke={ink} strokeWidth={3.6} strokeLinecap="round" />
                <line x1={26} y1={-7} x2={6} y2={-2} stroke={ink} strokeWidth={3.6} strokeLinecap="round" />
              </>
            ) : rig.eyeShape === 'almond' ? (
              <>
                <path d="M -25 -3 Q -14 -12 -5 -3 Q -14 6 -25 -3 Z" fill="#FFFFFF" stroke={ink} strokeWidth={2.1} />
                <path d="M 25 -3 Q 14 -12 5 -3 Q 14 6 25 -3 Z" fill="#FFFFFF" stroke={ink} strokeWidth={2.1} />
                <path d="M -25 -4 Q -14 -13 -5 -4" fill="none" stroke={ink} strokeWidth={3.1} strokeLinecap="round" />
                <path d="M 25 -4 Q 14 -13 5 -4" fill="none" stroke={ink} strokeWidth={3.1} strokeLinecap="round" />
              </>
            ) : (
              <>
                <ellipse cx={-14} cy={-4} rx={8} ry={rig.eyeShape === 'wide_expressive' ? 7.5 : 6} fill="#FFFFFF" stroke={ink} strokeWidth={2} />
                <ellipse cx={14} cy={-4} rx={8} ry={rig.eyeShape === 'wide_expressive' ? 7.5 : 6} fill="#FFFFFF" stroke={ink} strokeWidth={2} />
                <path d="M -22 -8 Q -14 -13 -6 -7" fill="none" stroke={ink} strokeWidth={3.2} strokeLinecap="round" />
                <path d="M 22 -8 Q 14 -13 6 -7" fill="none" stroke={ink} strokeWidth={3.2} strokeLinecap="round" />
              </>
            )}
            {/* Iris + Pupil + Lower Bounce + Twin Catchlights */}
            <circle cx={-14} cy={-3.5} r={4.4} fill={eyeCol} />
            <circle cx={14} cy={-3.5} r={4.4} fill={eyeCol} />
            <circle cx={-14} cy={-3.5} r={2} fill={ink} />
            <circle cx={14} cy={-3.5} r={2} fill={ink} />
            <circle cx={-15.8} cy={-5.2} r={1.8} fill="#FFFFFF" />
            <circle cx={12.2} cy={-5.2} r={1.8} fill="#FFFFFF" />
            <circle cx={-12.6} cy={-1.5} r={0.9} fill="#FFFFFF" opacity={0.85} />
            <circle cx={15.4} cy={-1.5} r={0.9} fill="#FFFFFF" opacity={0.85} />
          </g>
        )}

        {/* Eyebrows */}
        {(isGian || isAngry || rig.eyebrowStyle === 'fierce' || rig.eyebrowStyle === 'bold') && (
          <g stroke={ink} strokeWidth={isGian || rig.eyebrowStyle === 'bold' ? 4.8 : 3.2} strokeLinecap="round">
            <path d={isAngry ? 'M -25 -15 L -6 -9' : 'M -24 -14 L -8 -12'} />
            <path d={isAngry ? 'M 25 -15 L 6 -9' : 'M 24 -14 L 8 -12'} />
          </g>
        )}
        {!isGian && !isAngry && rig.eyebrowStyle === 'thin' && (
          <g stroke={ink} strokeWidth={1.8} strokeLinecap="round" opacity={0.85}>
            <line x1={-23} y1={-13} x2={-7} y2={-13} />
            <line x1={23} y1={-13} x2={7} y2={-13} />
          </g>
        )}
        {!isGian && !isAngry && rig.eyebrowStyle === 'arched' && (
          <g fill="none" stroke={ink} strokeWidth={2.4} strokeLinecap="round">
            <path d="M -24 -12 Q -15 -20 -6 -13" />
            <path d="M 24 -12 Q 15 -20 6 -13" />
          </g>
        )}
        {rig.eyebrowStyle === 'scarred' && (
          <g stroke={ink} strokeWidth={3.4} strokeLinecap="round">
            <path d="M -24 -14 L -7 -11" />
            <path d="M 7 -11 L 13 -12" />
            <path d="M 18 -13 L 24 -14" />
          </g>
        )}

        {/* Mouth */}
        {isShock || p.expression === 'angry' ? (
          <ellipse cx={0} cy={22} rx={9} ry={isShock ? 11 : 6.5} fill={ink} />
        ) : isSmile ? (
          <path d={p.expression === 'smirk' ? 'M -8 22 Q 4 24 12 16' : 'M -12 19 Q 0 30 12 19'} fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" />
        ) : p.expression === 'sad' ? (
          <path d="M -9 24 Q 0 16 9 24" fill="none" stroke={ink} strokeWidth={2.6} strokeLinecap="round" />
        ) : (
          <line x1={-8} y1={21} x2={8} y2={21} stroke={ink} strokeWidth={2.6} strokeLinecap="round" />
        )}

        {/* 13 Hairstyles with glossy anime sheen */}
        {hairStyle !== 'bald' && (
          <g>
            {hairStyle === 'spiky' && (
              <path d="M -42 -6 L -54 -28 L -34 -34 L -32 -60 L -8 -42 L 8 -66 L 24 -38 L 46 -50 L 38 -24 L 54 -8 L 36 2 L 24 -22 L 0 -18 L -22 -24 Z" fill={hair} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
            )}
            {hairStyle === 'undercut' && (
              <path d="M -38 -8 L -42 -36 L -12 -52 L 32 -64 L 66 -42 L 38 -20 L 38 -6 Q 0 -22 -38 -8 Z" fill={hair} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
            )}
            {hairStyle === 'bob' && (
              <path d="M -42 -6 Q -44 -50 0 -52 Q 44 -50 42 -6 L 46 28 L 28 24 L 30 -18 Q 0 -28 -30 -18 L -28 24 L -46 28 Z" fill={hair} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
            )}
            {hairStyle === 'wavy_layered' && (
              <path d="M -42 -6 Q -48 -54 0 -56 Q 48 -54 44 -6 Q 52 16 38 28 L 28 -16 Q 10 -26 -8 -16 Q -22 -24 -32 -14 L -40 28 Q -52 16 -42 -6 Z" fill={hair} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
            )}
            {hairStyle === 'dreads' && (
              <path d="M -44 -4 L -50 38 L -36 38 L -34 -12 L -20 -18 L -14 26 L -4 26 L 0 -20 L 12 -18 L 16 26 L 26 26 L 34 -12 L 38 38 L 50 38 L 44 -4 Q 44 -54 0 -56 Q -44 -54 -44 -4 Z" fill={hair} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
            )}
            {hairStyle === 'afro' && (
              <path d="M -40 -6 A 46 42 0 1 1 40 -6 Q 0 -22 -40 -6 Z" fill={hair} stroke={ink} strokeWidth={sw} />
            )}
            {hairStyle === 'hooded' && (
              <path d="M -52 18 Q -58 -58 0 -64 Q 58 -58 52 18 L 36 22 Q 40 -34 0 -38 Q -40 -34 -36 22 Z" fill={hair} stroke={ink} strokeWidth={sw} />
            )}
            {(hairStyle === 'short_messy' || hairStyle === 'sleek' || hairStyle === 'twin_tails' || hairStyle === 'ponytail' || hairStyle === 'long_flowing') && (
              <path d={`M ${-headW - 2} -8 Q ${-headW - 4} -48 0 -50 Q ${headW + 4} -48 ${headW + 2} -8 Q 10 -26 ${-headW - 2} -8 Z`} fill={hair} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
            )}
            {isGlossy && (
              <path d="M -22 -30 Q 0 -41 22 -28" fill="none" stroke={hairSheen} strokeWidth={4.5} strokeLinecap="round" opacity={0.38} />
            )}
          </g>
        )}

        {/* Accessories: Glasses, Visor, Hat */}
        {(rig.accessory === 'glasses' || rig.faceMarks === 'glasses_wire') && !isNobita && (
          <g stroke={ink} strokeWidth={2.6} fill="rgba(255,255,255,0.24)">
            <rect x={-26} y={-11} width={20} height={13} rx={3} />
            <rect x={6} y={-11} width={20} height={13} rx={3} />
            <line x1={-6} y1={-5} x2={6} y2={-5} />
          </g>
        )}
        {rig.accessory === 'visor' && (
          <path d="M -36 -12 Q 0 -20 36 -12 L 31 2 Q 0 8 -31 2 Z" fill={accent} stroke={ink} strokeWidth={2.4} opacity={0.88} />
        )}
        {rig.accessory === 'hat' && (
          <g>
            <ellipse cx={0} cy={-38} rx={58} ry={12} fill={secondary} stroke={ink} strokeWidth={sw} />
            <path d="M -34 -40 L -26 -72 L 26 -72 L 34 -40 Z" fill={secondary} stroke={ink} strokeWidth={sw} />
          </g>
        )}

        {/* Custom Freehand AI Head Vector Art (horns, crowns, halos, bionic eyes, masks!) */}
        {renderCustomPathSnippet(rig.customHeadSvg, ink, accent, 2.8)}
      </g>

      {renderProp(p.prop || rig.defaultProp, style, ink)}
    </g>
  );
}

export function ComicCharacterActor({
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
  const facing = placement.facing === 'left' ? -1 : 1;
  const scale = (placement.scale ?? 1) * (rig.heightRatio ?? 1);
  const lean =
    placement.pose === 'running' || placement.pose === 'charging'
      ? 14
      : placement.pose === 'action_leap' || placement.pose === 'flying'
      ? 18
      : placement.pose === 'clashing'
      ? 10
      : 0;
  const isCloseup = placement.pose === 'closeup_face';
  const finalScale = isCloseup ? scale * 1.58 : scale;
  const actorY = isCloseup ? Math.max(placement.y, 945) : placement.y;

  const archetype = rig.archetype || (
    rig.id.includes('dora') ? 'robot_cat'
    : rig.id.includes('naru') ? 'ninja_boy'
    : rig.id.includes('nobi') ? 'school_boy'
    : rig.id.includes('shizu') ? 'school_girl'
    : rig.id.includes('gian') ? 'big_bully'
    : rig.id.includes('suneo') ? 'rich_kid'
    : 'generic'
  );

  return (
    <g transform={`translate(${placement.x}, ${actorY}) scale(${facing * finalScale}, ${finalScale}) rotate(${placement.rotation ?? lean})`}>
      {archetype === 'robot_cat'
        ? renderDoraemon(placement, style, ink)
        : archetype === 'ninja_boy'
        ? renderNaruto(placement, style, ink)
        : archetype === 'shadow_ninja'
        ? (
          <g>
            <ellipse cx={0} cy={-120} rx={110} ry={175} fill={adaptColor('#B83344', style, '#DF9B4A')} opacity={0.28} />
            <path d="M -52 -150 Q 0 -178 52 -150 L 74 0 L -74 0 Z" fill="#0C0D12" stroke={adaptColor('#E86A4A', style, '#DF9B4A')} strokeWidth={3} />
            <circle cx={0} cy={-205} r={38} fill="#0C0D12" stroke={adaptColor('#E86A4A', style, '#DF9B4A')} strokeWidth={2.5} />
            <polygon points="-18,-208 -5,-204 -14,-198" fill="#FF4444" />
            <polygon points="18,-208 5,-204 14,-198" fill="#FF4444" />
          </g>
        )
        : renderFriend(archetype, placement, rig, style, ink)}
    </g>
  );
}
