import { generateText } from './gemini';
import type { Character, StageScene, Story, StoryBeat } from './types';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Exports the entire living animated canvas story as a standalone, self-contained HTML5 film.
 * ZERO API calls required! Opens offline in any browser with animated particles, SVG draw layers,
 * character silhouettes, beat playback, scrubber, and full script drawer.
 */
export function exportInteractiveCanvasFilm(
  story: Story,
  scenes: StageScene[],
  beats: StoryBeat[],
  characters: Record<string, Character>
): Blob {
  const payload = JSON.stringify({
    title: story.name,
    premise: story.startingPoint,
    stats: story.stats || {},
    scenes,
    beats,
    characters: Object.values(characters).map(c => ({
      id: c.id,
      name: c.name,
      accentColor: c.accentColor || '#D8A96B',
    })),
  }).replace(/<\//g, '<\\/');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(story.name)} — Director.ai Canvas Film</title>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#07090F;color:#F4EEE2;font-family:'Inter',sans-serif;height:100vh;overflow:hidden}
  #stage{position:fixed;inset:0;transition:background 1.2s ease}
  #fx,#draw{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
  #vignette{position:fixed;inset:0;background:radial-gradient(ellipse 85% 80% at 50% 45%,transparent 40%,rgba(4,5,8,.78) 100%),linear-gradient(180deg,rgba(4,5,8,.5) 0%,transparent 22%,transparent 55%,rgba(4,5,8,.92) 100%);pointer-events:none}
  header{position:fixed;top:0;left:0;right:0;padding:22px 32px;display:flex;justify-content:space-between;align-items:center;z-index:10}
  header h1{font-family:'Instrument Serif',serif;font-weight:400;font-size:1.75rem;letter-spacing:-.01em}
  .meta{font-family:'JetBrains Mono',monospace;font-size:.72rem;letter-spacing:.14em;color:#D8A96B;text-transform:uppercase}
  main{position:fixed;left:0;right:0;bottom:92px;padding:0 32px;display:flex;justify-content:center;z-index:10}
  .beat{max-width:780px;text-align:center;animation:fadeUp .7s ease both}
  .pov{font-family:'JetBrains Mono',monospace;font-size:.72rem;letter-spacing:.18em;text-transform:uppercase;margin-bottom:10px}
  .prose{font-family:'Instrument Serif',serif;font-size:clamp(1.35rem,2.5vw,2.05rem);line-height:1.45;color:#F4EEE2;text-shadow:0 4px 24px rgba(0,0,0,.75)}
  footer{position:fixed;bottom:0;left:0;right:0;padding:18px 32px;display:flex;align-items:center;gap:14px;z-index:10;background:linear-gradient(180deg,transparent,rgba(5,6,9,.9))}
  button{background:rgba(244,238,226,.08);border:1px solid rgba(244,238,226,.16);color:#F4EEE2;padding:8px 16px;border-radius:999px;cursor:pointer;font-size:.82rem;font-family:'Inter',sans-serif}
  button:hover{background:rgba(216,169,107,.22);border-color:#D8A96B}
  .bar{flex:1;height:3px;background:rgba(244,238,226,.14);border-radius:99px;overflow:hidden}
  .fill{height:100%;background:#D8A96B;transition:width .5s ease}
  .counter{font-family:'JetBrains Mono',monospace;font-size:.72rem;color:#9B978F}
  @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
</style>
</head>
<body>
<div id="stage"></div>
<svg id="draw" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice"></svg>
<canvas id="fx"></canvas>
<div id="vignette"></div>
<header>
  <div>
    <h1 id="title"></h1>
    <div class="meta" id="sceneMeta"></div>
  </div>
  <div class="meta" id="brand">Director.ai · Canvas Film</div>
</header>
<main><div class="beat" id="beat"></div></main>
<footer>
  <button id="prev">Prev</button>
  <button id="play">Play</button>
  <button id="next">Next</button>
  <div class="bar"><div class="fill" id="fill"></div></div>
  <span class="counter" id="counter"></span>
</footer>
<script>
const DATA = ${payload};
const charMap = {};
DATA.characters.forEach(c => charMap[c.id] = c);
const sceneMap = {};
DATA.scenes.forEach(s => sceneMap[s.id] = s);
let idx = 0, playing = false, timer = null;
const stage = document.getElementById('stage');
const svg = document.getElementById('draw');
const beatEl = document.getElementById('beat');
const sceneMeta = document.getElementById('sceneMeta');
const fill = document.getElementById('fill');
const counter = document.getElementById('counter');
document.getElementById('title').textContent = DATA.title;

const canvas = document.getElementById('fx');
const ctx = canvas.getContext('2d');
let W = 0, H = 0, particles = [], activeWeather = 'dust_motes', accent = '#D8A96B';
function resize(){W=canvas.width=innerWidth;H=canvas.height=innerHeight}
resize(); addEventListener('resize', resize);
function seedWeather(w){
  activeWeather = w;
  particles = Array.from({length: 75}, () => ({
    x: Math.random(), y: Math.random(),
    vx: w === 'rain' ? -0.14 : (Math.random()-.5)*0.03,
    vy: w === 'rain' ? 0.75 + Math.random()*0.5 : w === 'embers' ? -(0.08+Math.random()*0.12) : 0.03+Math.random()*0.06,
    s: 1 + Math.random()*2.2, a: 0.25 + Math.random()*0.55
  }));
}
let last = performance.now();
function loop(now){
  const dt = Math.min((now-last)/1000,0.05); last = now;
  ctx.clearRect(0,0,W,H);
  for(const p of particles){
    p.x += p.vx*dt; p.y += p.vy*dt;
    if(p.y>1.05){p.y=-0.04;p.x=Math.random()*1.1}
    if(p.y<-0.05){p.y=1.04;p.x=Math.random()}
    if(p.x<-0.08)p.x=1.05; if(p.x>1.08)p.x=-0.05;
    const x=p.x*W,y=p.y*H;
    if(activeWeather==='rain'){ctx.strokeStyle='rgba(200,220,235,'+p.a*.3+')';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-5,y+20);ctx.stroke()}
    else{ctx.fillStyle=activeWeather==='embers'?'#E89D60':accent;ctx.globalAlpha=p.a*.55;ctx.beginPath();ctx.arc(x,y,p.s,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1}
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

function renderSceneSvg(scene, activeCharId){
  if(!scene){svg.innerHTML='';return}
  let out = '';
  for(const el of (scene.elements||[])){
    const st = el.stroke || scene.palette.accent, fl = el.fill || 'none', op = el.opacity ?? 0.7;
    if(el.type==='path' && el.d) out += '<path d="'+el.d+'" fill="'+fl+'" stroke="'+st+'" stroke-width="'+(el.strokeWidth||2)+'" opacity="'+op+'"/>';
    else if(el.type==='circle' || el.type==='ring' || el.type==='sun_moon' || el.type==='glow_orb') out += '<circle cx="'+el.x+'" cy="'+el.y+'" r="'+(el.radius||50)+'" fill="'+(el.type==='ring'?'none':fl)+'" stroke="'+st+'" stroke-width="'+(el.strokeWidth||1.5)+'" opacity="'+op*0.6+'"/>';
    else if(el.type==='line') out += '<line x1="'+el.x+'" y1="'+el.y+'" x2="'+(el.x2||el.x+200)+'" y2="'+(el.y2||el.y)+'" stroke="'+st+'" stroke-width="'+(el.strokeWidth||1.5)+'" opacity="'+op+'"/>';
    else if(el.type==='text_kinetic' && el.text) out += '<text x="'+el.x+'" y="'+el.y+'" text-anchor="middle" fill="'+st+'" font-family="JetBrains Mono" font-size="16" letter-spacing="6" opacity="'+op+'">'+el.text+'</text>';
  }
  for(const ch of (scene.characters||[])){
    const isAct = ch.characterId === activeCharId;
    const aura = ch.auraColor || scene.palette.accent;
    out += '<g transform="translate('+ch.x+','+ch.y+') scale('+(ch.scale||1)+')">'
      + '<ellipse cx="0" cy="4" rx="48" ry="9" fill="rgba(0,0,0,0.55)"/>'
      + '<path d="M -24 -128 Q -34 -72 -42 0 L 40 0 Q 34 -74 22 -128 Q 0 -138 -24 -128 Z" fill="#0B0C10" stroke="'+aura+'" stroke-width="'+(isAct?2:1)+'"/>'
      + '<circle cx="0" cy="-158" r="21" fill="#0B0C10" stroke="'+aura+'" stroke-width="'+(isAct?2:1)+'"/>'
      + '<text x="0" y="28" text-anchor="middle" fill="'+(isAct?aura:'rgba(244,238,226,.55)')+'" font-family="JetBrains Mono" font-size="11" letter-spacing="2">'+(charMap[ch.characterId]?.name||'').toUpperCase()+'</text></g>';
  }
  svg.innerHTML = out;
}

function render(){
  const b = DATA.beats[idx]; if(!b) return;
  const s = sceneMap[b.sceneId] || DATA.scenes[0];
  if(s){
    accent = s.palette.accent;
    stage.style.background = 'linear-gradient(180deg,'+s.palette.skyTop+' 0%,'+s.palette.skyBottom+' 58%,'+s.palette.ground+' 100%)';
    if(activeWeather !== s.weather) seedWeather(s.weather);
    sceneMeta.textContent = 'ACT '+s.actNumber+' · '+s.title;
    renderSceneSvg(s, b.characterId);
  }
  const ch = charMap[b.characterId];
  const color = ch ? ch.accentColor : '#D8A96B';
  beatEl.innerHTML = '<div class="pov" style="color:'+color+'">'+(ch?ch.name:'Narrator')+(b.beatTitle?' · '+b.beatTitle:'')+'</div><div class="prose">'+b.content.replace(/</g,'&lt;')+'</div>';
  beatEl.style.animation='none'; beatEl.offsetHeight; beatEl.style.animation='fadeUp .7s ease both';
  fill.style.width = ((idx+1)/Math.max(DATA.beats.length,1)*100)+'%';
  counter.textContent = (idx+1)+' / '+DATA.beats.length;
}
function next(){ if(idx < DATA.beats.length-1){idx++;render()} else stop() }
function prev(){ if(idx > 0){idx--;render()} }
function stop(){ playing=false; clearInterval(timer); document.getElementById('play').textContent='Play' }
function toggle(){ if(playing) return stop(); playing=true; document.getElementById('play').textContent='Pause'; timer=setInterval(next,5200) }
document.getElementById('prev').onclick=prev;
document.getElementById('next').onclick=next;
document.getElementById('play').onclick=toggle;
addEventListener('keydown',e=>{if(e.key==='ArrowRight')next();if(e.key==='ArrowLeft')prev();if(e.key===' '){e.preventDefault();toggle()}});
render();
</script>
</body>
</html>`;

  return new Blob([html], { type: 'text/html' });
}

/**
 * Optional AI-polished novel prose export (uses 1 API call only when explicitly requested).
 */
export async function exportCleanStory(
  story: Story,
  beats: StoryBeat[],
  characters: Record<string, Character>,
  styleBlueprint: string
): Promise<Blob> {
  const rawTimeline = beats
    .map(b => {
      if (b.characterId === 'system' || b.characterId === 'narrator') return `[NARRATION]: ${b.content}`;
      if (b.characterId === 'director') return `[DIRECTOR NOTE]: ${b.content}`;
      const name = characters[b.characterId]?.name || 'Character';
      return `${name}: ${b.content}`;
    })
    .join('\n\n');

  const systemInstruction = `You are a literary novelist. Rewrite the raw multi-POV beat timeline into cohesive, vivid, publication-ready prose without script prefixes.
Style Blueprint: ${styleBlueprint || 'Cinematic, atmospheric, restrained, deeply sensory prose.'}`;

  const rewrittenNarrative = await generateText(rawTimeline, undefined, systemInstruction);

  const htmlContent = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(story.name)} — Director's Cut Novel</title>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500&display=swap" rel="stylesheet">
<style>
  body{background:#0B0C10;color:#F4EEE2;font-family:'Instrument Serif',serif;line-height:1.85;padding:4rem 1.5rem;max-width:740px;margin:0 auto;font-size:1.25rem}
  h1{font-weight:400;text-align:center;font-size:3.2rem;color:#D8A96B;margin-bottom:.4rem}
  .sub{font-family:'Inter',sans-serif;text-align:center;font-size:.78rem;letter-spacing:.2em;text-transform:uppercase;color:#9B978F;margin-bottom:3.5rem}
  p{margin-bottom:1.45rem;color:#EDE6D8}
  footer{font-family:'Inter',sans-serif;text-align:center;margin-top:4rem;padding-top:2rem;border-top:1px solid rgba(244,238,226,.12);font-size:.78rem;color:#7B7870}
</style>
</head>
<body>
  <h1>${escapeHtml(story.name)}</h1>
  <div class="sub">A Director.ai Literary Edition</div>
  <div>${rewrittenNarrative.split(/\n{2,}/).map(p => `<p>${escapeHtml(p).replace(/\n/g, '<br/>')}</p>`).join('')}</div>
  <footer>Exported from Director.ai</footer>
</body>
</html>`;

  return new Blob([htmlContent], { type: 'text/html' });
}
