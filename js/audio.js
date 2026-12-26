// 音樂與音效全部即時合成，不用下載任何音檔
let ctx, master, bus, muted = false, next = 0, step = 0; try { muted = localStorage.getItem('mzjt-mute') === '1'; } catch {}
export const isMuted = () => muted;
export function unlock() { if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ctx = new A(); master = ctx.createGain(); master.gain.value = muted ? 0 : .8; master.connect(ctx.destination); bus = ctx.createGain(); bus.gain.value = .3; bus.connect(master); next = ctx.currentTime + .1; setInterval(sched, 100); } if (ctx.state === 'suspended') ctx.resume().catch(() => {}); }
export function mute(v) { muted = v; try { localStorage.setItem('mzjt-mute', v ? '1' : '0'); } catch {} if (ctx) master.gain.value = v ? 0 : .8; }
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume().catch(() => {}); });
const hz = n => 440 * 2 ** ((n - 69) / 12);
function note(f, t, d, v, type, out) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02); return o; }
const CH = [[48, 64, 67, 72], [45, 60, 64, 69], [41, 60, 65, 69], [43, 59, 62, 67]], MEL = [76, 0, 79, 0, 81, 79, 0, 76, 72, 0, 74, 76, 0, 74, 0, 0, 72, 0, 76, 0, 79, 76, 0, 72, 74, 0, 72, 69, 0, 67, 0, 0];
function sched() { if (ctx.state !== 'running') { return; } if (next < ctx.currentTime - .5) next = ctx.currentTime + .05; while (next < ctx.currentTime + .25) { const bar = Math.floor(step / 8) % 4, s = step % 8, c = CH[bar]; if (s === 0 || s === 5) note(hz(c[0] - (s ? 0 : 0)), next, .45, .35, 'triangle', bus); if (s % 2) note(hz(c[1 + (s >> 1) % 3]), next, .22, .13, 'sine', bus); const m = MEL[step % 32]; if (m && (step >> 5) % 4 !== 3) { note(hz(m), next, .5, .26, 'sine', bus); note(hz(m) * 4, next, .08, .05, 'sine', bus); } next += .21; step++; } }
const P = [72, 74, 76, 79, 81, 84, 86, 88];
export function sfx(k, n = 0) { if (!ctx || ctx.state !== 'running') return; const t = ctx.currentTime, q = (m, d = 0, v = .22, l = .22, ty = 'triangle') => note(hz(m), t + d, l, v, ty, master);
  if (k === 'pick') q(P[n % 8], 0, .16, .14); else if (k === 'coin') q(84 + n % 5, 0, .1, .1, 'sine'); else if (k === 'fix') { q(P[Math.min(n, 5)] - 12, 0, .2, .1, 'square'); q(P[Math.min(n, 5)], .08); q(P[Math.min(n, 5) + 2], .16); }
  else if (k === 'pay') q(60 + n % 24, 0, .07, .06, 'sine'); else if (k === 'build') [60, 64, 67, 72, 76].forEach((m, i) => q(m, i * .07, .22, .4)); else if (k === 'done') [67, 72, 76, 79, 84, 79, 84].forEach((m, i) => q(m, i * .12, .24, .5));
  else if (k === 'warn') [70, 66, 70, 66].forEach((m, i) => q(m, i * .16, .14, .14, 'square')); else if (k === 'no') q(48, 0, .2, .2, 'square'); else if (k === 'ui') q(79, 0, .12, .08); }
