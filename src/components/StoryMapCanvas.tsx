import { useMemo, useRef, useState } from 'react';
import { Minus, Plus, RotateCcw, Sparkles } from 'lucide-react';
import type { Character, StageScene, StoryBeat } from '../lib/types';

interface StoryMapCanvasProps {
  beats: StoryBeat[];
  scenes: StageScene[];
  characters: Record<string, Character>;
  activeBeatIndex: number;
  onSelectBeat: (index: number) => void;
  onMoveBeat: (beatId: string, x: number, y: number) => void;
}

const NODE_W = 264;
const NODE_H = 148;

export default function StoryMapCanvas({
  beats,
  scenes,
  characters,
  activeBeatIndex,
  onSelectBeat,
  onMoveBeat,
}: StoryMapCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pan, setPan] = useState({ x: 96, y: 84 });
  const [zoom, setZoom] = useState(0.76);
  const dragState = useRef<{
    type: 'pan' | 'node';
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    beatId?: string;
  } | null>(null);

  const sceneMap = useMemo(() => {
    const m: Record<string, StageScene> = {};
    scenes.forEach(s => {
      m[s.id] = s;
    });
    return m;
  }, [scenes]);

  const edges = useMemo(() => {
    const out: { id: string; d: string; color: string; isActive: boolean }[] = [];
    for (let i = 0; i < beats.length - 1; i++) {
      const a = beats[i];
      const b = beats[i + 1];
      const x1 = a.nodeX + NODE_W;
      const y1 = a.nodeY + NODE_H / 2;
      const x2 = b.nodeX;
      const y2 = b.nodeY + NODE_H / 2;
      const dx = Math.max(Math.abs(x2 - x1) * 0.48, 70);
      const d =
        x2 >= x1 - 40
          ? `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`
          : `M ${a.nodeX + NODE_W / 2} ${a.nodeY + NODE_H} C ${a.nodeX + NODE_W / 2} ${a.nodeY + NODE_H + 85}, ${b.nodeX + NODE_W / 2} ${b.nodeY - 85}, ${b.nodeX + NODE_W / 2} ${b.nodeY}`;
      const scene = sceneMap[b.sceneId];
      out.push({
        id: `${a.id}-${b.id}`,
        d,
        color: scene?.palette?.accent || '#D8A96B',
        isActive: i === activeBeatIndex || i + 1 === activeBeatIndex,
      });
    }
    return out;
  }, [beats, sceneMap, activeBeatIndex]);

  const handleBgPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('.map-node')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = {
      type: 'pan',
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
  };

  const handleNodePointerDown = (e: React.PointerEvent<HTMLDivElement>, beat: StoryBeat) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = {
      type: 'node',
      startX: e.clientX,
      startY: e.clientY,
      originX: beat.nodeX,
      originY: beat.nodeY,
      beatId: beat.id,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragState.current;
    if (!st) return;
    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    if (st.type === 'pan') {
      setPan({ x: st.originX + dx, y: st.originY + dy });
    } else if (st.type === 'node' && st.beatId) {
      onMoveBeat(st.beatId, Math.round(st.originX + dx / zoom), Math.round(st.originY + dy / zoom));
    }
  };

  const handlePointerUp = () => {
    dragState.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.08 : 0.92;
    setZoom(z => Math.max(0.45, Math.min(1.65, Number((z * factor).toFixed(2)))));
  };

  const resetView = () => {
    setPan({ x: 148, y: 74 });
    setZoom(0.64);
  };

  return (
    <div
      ref={containerRef}
      className="story-map-viewport"
      onPointerDown={handleBgPointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onWheel={handleWheel}
    >
      {/* Subtle film-table dot surface */}
      <div
        className="story-map-transform"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: '0 0',
        }}
      >
        <svg className="story-map-edges" width="4000" height="3000" viewBox="0 0 4000 3000">
          <defs>
            <marker id="map-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M 0 0 L 8 4 L 0 8 z" fill="rgba(216,169,107,0.65)" />
            </marker>
          </defs>
          {edges.map(edge => (
            <path
              key={edge.id}
              d={edge.d}
              fill="none"
              stroke={edge.isActive ? edge.color : 'rgba(244,238,226,0.16)'}
              strokeWidth={edge.isActive ? 2.4 : 1.5}
              strokeDasharray={edge.isActive ? undefined : '5 5'}
              markerEnd="url(#map-arrow)"
              style={{ transition: 'stroke 0.3s ease, stroke-width 0.3s ease' }}
            />
          ))}
        </svg>

        {beats.map((beat, idx) => {
          const scene = sceneMap[beat.sceneId];
          const ch = characters[beat.characterId];
          const accent = ch?.accentColor || scene?.palette?.accent || '#D8A96B';
          const isActive = idx === activeBeatIndex;
          return (
            <div
              key={beat.id}
              className={`map-node ${isActive ? 'is-active' : ''}`}
              style={{
                left: beat.nodeX,
                top: beat.nodeY,
                width: NODE_W,
                height: NODE_H,
                ['--node-accent' as string]: accent,
              }}
              onPointerDown={e => handleNodePointerDown(e, beat)}
              onClick={e => {
                e.stopPropagation();
                onSelectBeat(idx);
              }}
            >
              {/* Miniature scene palette preview strip */}
              <div
                className="map-node-swatch"
                style={{
                  background: scene
                    ? `linear-gradient(90deg, ${scene.palette.skyTop}, ${scene.palette.skyBottom}, ${scene.palette.accent})`
                    : '#1A1C22',
                }}
              />
              <div className="map-node-body">
                <div className="map-node-meta">
                  <span className="mono-label" style={{ color: accent }}>
                    {String(idx + 1).padStart(2, '0')} · {ch ? ch.name : 'Narrator'}
                  </span>
                  <span className="map-act-tag">ACT {beat.actNumber}</span>
                </div>
                {beat.beatTitle && <div className="map-node-title">{beat.beatTitle}</div>}
                <p className="map-node-excerpt">{beat.content}</p>
                <div className="map-node-foot">
                  <span>{scene?.weather || 'calm'}</span>
                  {beat.stagePatch?.fxTrigger && (
                    <span className="map-fx-chip">
                      <Sparkles size={10} /> {beat.stagePatch.fxTrigger.replace(/_/g, ' ')}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {beats.length === 0 && (
          <div className="map-empty-hint">
            <p className="font-serif" style={{ fontSize: '1.8rem', color: 'var(--ivory)' }}>
              Your story canvas is waiting for Action.
            </p>
            <p style={{ color: 'var(--muted)' }}>
              Use the Director Bar below to generate an entire act or complete story in 1 single API call.
            </p>
          </div>
        )}
      </div>

      {/* Map zoom controls */}
      <div className="map-controls">
        <button className="studio-icon-btn" onClick={() => setZoom(z => Math.max(0.45, Number((z - 0.12).toFixed(2))))} title="Zoom out">
          <Minus size={15} />
        </button>
        <span className="mono-label" style={{ minWidth: 44, textAlign: 'center' }}>
          {Math.round(zoom * 100)}%
        </span>
        <button className="studio-icon-btn" onClick={() => setZoom(z => Math.min(1.65, Number((z + 0.12).toFixed(2))))} title="Zoom in">
          <Plus size={15} />
        </button>
        <button className="studio-icon-btn" onClick={resetView} title="Reset view">
          <RotateCcw size={14} />
        </button>
      </div>
    </div>
  );
}
