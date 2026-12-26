// 用目前語言從頭玩到破關，回報文字有沒有超出畫面。先用遊戲選單「重新開始」重置（清 localStorage 沒用，離開頁面會自動存檔），進遊戲後在主控台：await import('/tools/tests/lang.js'); await runLang()
const q = i => document.getElementById(i), wait = ms => new Promise(r => setTimeout(r, ms));
export const over = () => [...document.querySelectorAll('#hud *,.card *,#toast *,#fin *,#title *')].filter(e => e.offsetParent && (e.getBoundingClientRect().right > innerWidth + 1 || e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline')).map(e => (e.id || e.tagName) + ':' + e.textContent.slice(0, 40));
export const adv = stop => { const g = __g; let n = 0; while (!stop() && n++ < 40000) { const [, o] = g.hint(), x = o ? (o.s ? o.s * 2.75 : o.x) - g.pos.x : 0, z = o ? o.z - g.pos.z : g.S.tut ? 0 : -1, d = Math.hypot(x, z); g.stick.set(d > .3 ? x / d : 0, d > .3 ? z / d : 0); g.step(1 / 30); if (n % 4 === 0) g.view(2 / 15); } g.stick.set(0, 0); };
// 玩到下一個視窗（溫度／區完成），回傳視窗內容
export async function next() { adv(() => __g.mode === 'modal'); await wait(120); const dial = !q('dial').hidden, r = { dial, text: dial ? q('ds').textContent : q('nh').textContent + ' / ' + q('np').textContent, over: over() }; return r; }
export function close() { if (!q('dial').hidden) { const r = q('dr'), ok = []; for (let v = +r.min; v <= +r.max && !q('dial').hidden; v++) { r.value = v; r.oninput(); q('dok').click(); if (q('dial').hidden) ok.push(v); } return ok; } q('nok').click(); }
export async function runLang() { const log = []; for (let i = 0; i < 12 && __g.S.seen < 5; i++) { const r = await next(); log.push(r); r.ok = close(); await wait(60); r.after = over(); } return log; }
Object.assign(window, { over, adv, next, closeCard: close, runLang });
