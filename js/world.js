// 園區場景：五區由南往北（-z）排，中間步道，左右是展區
import * as THREE from 'three'; import { Kit, faded, vivid, canvasTex, FONT } from './kit.js?v=11'; import { BUILD } from './animals.js?v=11'; import { ZONES, ZLEN } from './data.js?v=11'; import { t as T } from './i18n.js?v=11';
let seed = 7; const rnd = (a = 0, b = 1) => a + (seed = (seed * 16807) % 2147483647) / 2147483647 * (b - a);
export const zoneZ = i => -i * ZLEN;
const LEAF = ['#4f9d4a', '#6db24f', '#3f8a4c', '#86c158'];
function tree(k, x, z, s = 1, kind = 0) {
  if (kind === 1) { k.cyl('#8a5f3c', x, s * 1.1, z, .1 * s, .16 * s, 2.2 * s); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; k.ball(LEAF[i % 3], x + Math.cos(a) * .6 * s, 2.2 * s, z + Math.sin(a) * .6 * s, .75 * s, .07 * s, .2 * s, 0, -a, -.35); } return; } // 蒲葵
  if (kind === 2) { k.cyl('#a97c50', x, s * 1.2, z, .1 * s, .16 * s, 2.4 * s).ball('#8fae4a', x, 2.6 * s, z, 1.35 * s, .28 * s, 1.1 * s).ball('#a3c05a', x + .3, 2.85 * s, z, .9 * s, .22 * s, .8 * s); return; } // 相思樹
  k.cyl('#7b5437', x, s * .6, z, .13 * s, .19 * s, 1.2 * s); const c = LEAF[Math.floor(rnd(0, 4))]; k.ball(c, x, 1.75 * s, z, .85 * s, .8 * s, .85 * s).ball(c, x - .5 * s, 1.4 * s, z + .2 * s, .55 * s).ball(LEAF[1], x + .45 * s, 1.55 * s, z + .3 * s, .55 * s);
}
const bush = (k, x, z, s = 1) => k.ball(LEAF[Math.floor(rnd(0, 4))], x, .3 * s, z, .55 * s, .45 * s, .5 * s).ball('#7cbc55', x + .35 * s, .22 * s, z + .15 * s, .35 * s);
const rock = (k, x, z, s = 1, c = '#a9a698') => k.ball(c, x, .2 * s, z, .55 * s, .4 * s, .45 * s, 0, rnd(0, 3)).ball('#bdb9aa', x + .4 * s, .12 * s, z + .2 * s, .3 * s, .22 * s, .28 * s);
function fence(k, x0, x1, z0, z1, side) { // 木圍欄
  const post = (x, z) => k.cyl('#a87545', x, .42, z, .09, .1, .84, 0, 0, 0, 8).ball('#c08a55', x, .86, z, .11, .07, .11), n = 6;
  const xin = side < 0 ? x1 : x0, L = z1 - z0; for (let i = 0; i <= n; i++) post(xin, z0 + L * i / n); for (const y of [.35, .66]) k.box('#c08a55', xin, y, (z0 + z1) / 2, .08, .1, L, .03);
  for (const z of [z0, z1]) { for (let i = 1; i <= 3; i++) post(xin + side * i * 1.75, z); for (const y of [.35, .66]) k.box('#c08a55', xin + side * 2.7, y, z, 5.4, .1, .08, .03); }
}
function sign(text, w, h, bg, fg) { const { t } = canvasTex(512, Math.round(512 * h / w), (x) => { const H = 512 * h / w; x.fillStyle = bg; x.roundRect(4, 4, 504, H - 8, 28); x.fill(); x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = H * .62; do { x.font = `${s}px ${FONT}`; s -= 3; } while (x.measureText(text).width > 455); x.fillText(text, 256, H / 2 + 3); }); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .8 })); }
function house(k, x, z, wall, floor) { // 開放式展館，看得到裡面
  k.box(floor, x, .06, z, 5.6, .12, 8, .05).box(wall, x, 1.5, z - 4, 5.8, 3, .3).box(wall, x + Math.sign(x) * 2.8, 1.5, z, .3, 3, 8.2).box('#fff', x, 3.05, z - 3.2, 6, .22, 2.2, .08); for (const zz of [z - 2, z + 4]) k.box('#f4f1e6', x - Math.sign(x) * 2.75, 1.2, zz, .16, 2.4, .16);
}
const speckle = (base, dots, n, sz) => canvasTex(256, 256, x => { x.fillStyle = base; x.fillRect(0, 0, 256, 256); for (let i = 0; i < n; i++) { x.fillStyle = dots[i % dots.length]; x.globalAlpha = .5; x.beginPath(); x.ellipse(rnd(0, 256), rnd(0, 256), rnd(1, sz), rnd(1, sz) * .5, rnd(0, 3), 0, 7); x.fill(); } x.globalAlpha = 1; }).t;
const wrap = (t, a, b) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); return t; };
export function buildWorld(scene) {
  const zones = [], animals = {}, waters = []; const grassT = speckle('#8ccb62', ['#7dbd55', '#9ad672', '#74b44e'], 900, 5);
  const pave = canvasTex(256, 256, x => { x.fillStyle = '#d9b98f'; x.fillRect(0, 0, 256, 256); for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { x.fillStyle = ['#ecd2ab', '#e6c99f', '#f0d9b5', '#e9cda6'][Math.floor(rnd(0, 4))]; x.beginPath(); x.roundRect(c * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28, 5); x.fill(); } }).t;
  const waterM = new THREE.MeshStandardMaterial({ color: '#4fc3e0', roughness: .12, metalness: .05 }), glassM = new THREE.MeshStandardMaterial({ color: '#c8f2ff', transparent: true, opacity: .2, roughness: .05, depthWrite: false });
  ZONES.forEach((Z, i) => {
    const u = { value: .8 }, g = new THREE.Group(), z0 = zoneZ(i); g.position.z = z0; scene.add(g); const mat = faded({ vertexColors: true }, u), k = new Kit();
    const plane = (w, d, map, x, y, z, rx, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), faded({ map: wrap(map.clone(), rx, ry) }, u)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };
    plane(70, ZLEN, grassT, 0, 0, -ZLEN / 2, 18, 5); plane(7.6, ZLEN, pave, 0, .02, -ZLEN / 2, 3, 8);
    for (const s of [-1, 1]) k.box('#fff3dc', s * 3.86, .07, -ZLEN / 2, .2, .16, ZLEN, .05);
    const add = (name, x, z, s = 1, ry = 0, y = .05, grp = g) => { const a = BUILD[name](); a.root.position.set(x, y, z); a.root.scale.multiplyScalar(s); a.root.rotation.y = ry; a.home = [x, z]; a.name = name; a.base = y; a.ry = ry; a.root.userData = { animal: `${i + 1}區 ${name}`, head: a.head }; grp.add(a.root); (animals[i] ??= []).push(a); return a; };
    const water = (x, z, rx, rz, y = .07) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 36), waterM); m.rotation.x = -Math.PI / 2; m.scale.set(rx, rz, 1); m.position.set(x, y, z); m.receiveShadow = true; g.add(m); waters.push(m); for (let a = 0; a < 6.28; a += .5) k.ball(a % 1 ? '#c9c2ad' : '#b3ad9b', x + Math.cos(a) * rx * 1.03, .08, z + Math.sin(a) * rz * 1.03, .3, .16, .26); };
    const ground = (c, x, z, rx, rz) => k.ball(c, x, 0, z, rx, .05, rz);
    const put = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
    // 外圍樹林
    for (const s of [-1, 1]) for (let j = 0; j < 7; j++) tree(k, s * rnd(10.8, 13), -1.5 - j * 2.8 + rnd(-.6, .6), rnd(1.1, 1.7), i === 3 ? 2 : j % 4 === 3 ? 1 : 0);
    for (const s of [-1, 1]) { bush(k, s * 4.6, -.6, .8); bush(k, s * 5.6, -.5); bush(k, s * 4.8, -18.9, .9); bush(k, s * 6.4, -19, 1.1); }
    if (i === 0) {
      k.box('#fff4dc', -7, 1.3, -7, 4.6, 2.6, 4.4, .15).box('#e2683c', -7, 2.85, -7, 5.4, .5, 5.2, .2).box('#6d4a34', -6.9, .8, -4.75, 1, 1.6, .12).box('#8fd3ea', -8.4, 1.4, -4.76, 1.1, .8, .1).box('#8fd3ea', -5.5, 1.4, -4.76, 1, .8, .1).box('#fff', -4.65, 1.3, -7, .1, .9, 2.4); put(sign(T('服務中心', 'Visitor Center'), 2.8, .7, '#2f7d4f', '#fff'), -7, 2.35, -4.7);
      ground('#d9a05f', 7, -9, 2.6, 5); for (let a = 0; a < 3; a++) for (let q = 0; q < 14; q++) { const t = q / 14 * 6.28, r = .7 + a * .7; k.ball(['#ff6b6b', '#ffd23f', '#ff9ecb'][a], 7 + Math.cos(t) * r, .3, -7 + Math.sin(t) * r, .2).ball('#5aa84c', 7 + Math.cos(t) * r, .12, -7 + Math.sin(t) * r, .22, .14, .22); }
      tree(k, 7, -7, 1.1, 1); tree(k, 7.4, -13.5, 1.3); rock(k, 5.6, -11.5); bush(k, 6, -14.5); tree(k, -7.6, -14, 1.2); bush(k, -5.6, -12.6);
    }
    if (i === 1) {
      fence(k, 4.4, 4.4, -15, -3, 1); fence(k, -4.4, -4.4, -15, -3, -1); ground('#a9d27c', -7.1, -9, 2.6, 5.6); ground('#b7c77a', 7.1, -9, 2.6, 5.6); water(-7.6, -12.4, 1.6, 1.2);
      add('bear', -5.9, -7.6, 1.1, .35); rock(k, -8.8, -8, 1.5); k.cyl('#8a5f3c', -5.8, .3, -10, .3, .3, 2, 0, .5, Math.PI / 2); tree(k, -8.8, -5, 1.1);
      add('cat', 5.6, -6.4, 1, -.5); add('cat', 6.7, -10.4, .72, -.2, .75); k.cyl('#8a5f3c', 6.7, .4, -10.4, .7, .8, .8); rock(k, 8.6, -7, 1.3); bush(k, 8.4, -12); bush(k, 5.6, -13.2, .8); tree(k, 8.8, -4.4);
    }
    if (i === 2) {
      house(k, -7.1, -9, '#cfe3d1', '#e8dcc0'); house(k, 7.1, -9, '#d7e4c0', '#dcd6b4'); put(sign(T('無尾熊館', 'Koala House'), 3.4, .8, '#5f7d8c', '#fff'), -7.1, 2.3, -12.8); put(sign(T('大貓熊館', 'Giant Panda House'), 3.4, .8, '#4a7d3a', '#fff'), 7.1, 2.3, -12.8);
      for (const [x, z] of [[-5.6, -7.4], [-7.3, -10.2]]) { k.cyl('#c7ab8b', x, 1.3, z - .5, .13, .18, 2.6).ball('#8fb996', x, 2.7, z - .5, .8, .45, .7).ball('#a5c9a3', x + .5, 2.4, z - .3, .45, .3, .4).box('#a87545', x, .82, z - .1, 1.1, .12, .8, .05); } add('koala', -5.6, -7.2, 1, .35, .88); add('koala', -7.3, -10, .8, .4, .88);
      add('panda', 5.9, -8, 1.1, -.35); for (let j = 0; j < 9; j++) { const x = 5.2 + rnd(0, 3.8), z = -12.2 + rnd(0, 1.4); k.cyl('#7cb342', x, 1.1, z, .05, .06, 2.2, 0, 0, rnd(-.1, .1), 7).ball('#8bc34a', x + .15, 2, z, .3, .06, .1, 0, 0, .5).ball('#9ccc65', x - .15, 1.6, z, .3, .06, .1, 0, 0, -.5); } rock(k, 8.6, -6.4);
      for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), glassM); m.position.set(s * 4.35, .85, -8); m.rotation.y = Math.PI / 2; g.add(m); k.box('#fff', s * 4.35, .08, -8, .14, .16, 6).box('#fff', s * 4.35, 1.62, -8, .1, .08, 6, .03); }
    }
    if (i === 3) {
      fence(k, 4.4, 4.4, -15, -3, 1); fence(k, -4.4, -4.4, -15, -3, -1); ground('#e3bd7c', -7.2, -9, 2.8, 5.8); ground('#e6c988', 7.2, -9, 2.8, 5.8); add('elephant', -6.3, -7.2, 1, .4); water(-7.6, -12.7, 1.7, 1.2); rock(k, -9.3, -10, 1.4, '#c4a77b');
      add('giraffe', 5.7, -6.8, 1, -.35); add('giraffe', 7.2, -10, .72, -.6); tree(k, 8.6, -12.6, 1.4, 2); rock(k, 5.7, -13, 1, '#c4a77b');
    }
    if (i === 4) {
      house(k, -7.1, -9, '#a9d6ea', '#f3fbff'); put(sign(T('企鵝館', 'Penguin House'), 3, .85, '#2a6f97', '#fff'), -7.1, 2.3, -12.8); water(-7.8, -7.3, 1.5, 1.9, .15); for (const [x, z, s] of [[-8.6, -11.6, 1.8], [-5.4, -12, 1.3], [-9, -9.6, 1.2]]) k.ball('#ffffff', x, .1, z, s * .7, s * .8, s * .6).ball('#dff3fb', x + .5, .05, z + .4, s * .5, s * .4, s * .5);
      add('king', -5.9, -10.6, 1, .3); add('king', -7, -10.7, .9, .2); add('jackass', -5.5, -9.5, 1, .4); add('jackass', -5.2, -6, .9, .6); add('jackass', -6.3, -4.9, .85, .2);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.5), glassM); m.position.set(-4.35, .85, -8.4); m.rotation.y = Math.PI / 2; g.add(m); k.box('#fff', -4.35, 1.62, -8.4, .1, .08, 7, .03).box('#fff', -4.35, .08, -8.4, .14, .16, 7);
      fence(k, 4.4, 4.4, -15, -3, 1); ground('#a9d27c', 7.2, -9, 2.8, 5.8); water(7.1, -8.6, 2.2, 3.3); add('bird', 6.2, -7.2, 1, -.6, 0); add('bird', 7.8, -9.4, .9, .5, 0); add('bird', 6.6, -12.6, 1, -.3); tree(k, 9, -4.6); tree(k, 8.8, -13, 1.2); for (let j = 0; j < 8; j++) k.cyl('#7da453', 8.6 + rnd(0, .6), .6, -6 - rnd(0, 5), .03, .04, 1.2, 0, 0, rnd(-.2, .2), 5);
      k.box('#7b5437', 0, .5, -19.8, 9, 1, .5, .1); for (let j = -4; j <= 4; j++) bush(k, j * 1.05, -19.7, 1.3);
    }
    const st = k.mesh(mat); g.add(st);
    // 通往下一區的柵門
    let gate = null; if (i < ZONES.length - 1) {
      gate = new THREE.Group(); gate.position.z = -ZLEN; const q = new Kit(); for (const s of [-1, 1]) q.box('#a87545', s * 3.8, .8, 0, .35, 1.6, .35); const posts = q.mesh(mat); g.add(posts); posts.position.z = -ZLEN;
      for (const s of [-1, 1]) { const d = new Kit(); for (const y of [.4, .8, 1.15]) d.box('#d9a05f', -s * 1.75, y, 0, 3.4, .16, .12); d.box('#c08a55', -s * .3, .75, 0, .16, 1.1, .16).box('#c08a55', -s * 3.2, .75, 0, .16, 1.1, .16); const m = d.mesh(mat); m.position.x = s * 3.6; m.userData.s = s; gate.add(m); }
      const sg = sign(T('下一區：', 'Next: ') + ZONES[i + 1].name, 4.2, .8, '#fff8e6', '#5a3b28'); sg.position.set(0, 1.55, .16); sg.rotation.x = -.45; gate.add(sg); gate.userData.sign = sg; g.add(gate);
    }
    zones.push({ g, u, mat, gate, grey: .8, open: 0 });
  });
  // 南側（門外）：廣場、丘陵、貓空纜車
  const u = zones[0].u, k = new Kit(), out = new THREE.Mesh(new THREE.PlaneGeometry(70, 40), faded({ map: wrap(grassT.clone(), 18, 10) }, u)); out.rotation.x = -Math.PI / 2; out.position.set(0, 0, 20); out.receiveShadow = true; scene.add(out);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(12, 24), faded({ map: wrap(pave.clone(), 5, 10) }, u)); pl.rotation.x = -Math.PI / 2; pl.position.set(0, .03, 12); pl.receiveShadow = true; scene.add(pl);
  for (const s of [-1, 1]) for (let j = 0; j < 5; j++) { tree(k, s * (7.5 + rnd(0, 2)), 2 + j * 2.6, rnd(1.1, 1.6), j % 3 === 1 ? 1 : 0); bush(k, s * 6.5, 3 + j * 2.4); }
  scene.add(k.mesh(faded({ vertexColors: true }, u)));
  const far = new THREE.Group(), h = new Kit(); for (let j = 0; j < 13; j++) h.ball(['#6aa870', '#5c9a68', '#7bb67a'][j % 3], -48 + j * 8, -3, -42 - (j % 3) * 8, 11, 11 + (j * 5 % 7) * 1.6, 7); const hm = h.mesh(vivid, false); far.add(hm);
  // 大門只在封面出現，遊戲中會擋到主角
  const q = new Kit(); for (const s of [-1, 1]) q.box('#8a5a3a', s * 4.6, 2.4, .6, .9, 4.8, .9, .15).box('#a9714a', s * 4.6, .3, .6, 1.2, .6, 1.2, .1).ball('#4f9d4a', s * 4.6, 5, .6, .9, .5, .8).ball('#6db24f', s * 5.2, 4.7, .7, .6, .5, .6);
  q.box('#2f7d4f', 0, 4.9, .6, 9.4, 1.5, .5, .2); far.add(q.mesh()); const gs = sign(T('臺北市立動物園', 'Taipei Zoo'), 7.4, 1.25, '#2f7d4f', '#ffe27a'); gs.position.set(0, 4.9, .87); far.add(gs);
  const cabs = []; for (let j = 0; j < 4; j++) { const c = new Kit(); c.box(['#ff7043', '#ffd23f', '#4fc3e0', '#ff8fb1'][j], 0, 0, 0, 1.5, 1.3, 1.1, .35).box('#e8f8ff', 0, .12, .5, 1.05, .55, .16, .06).cyl('#555', 0, 1.05, 0, .04, .04, .9); const m = c.mesh(vivid, false); far.add(m); cabs.push(m); }
  const cable = new Kit().cyl('#5a6a66', 0, 14.5, -30, .035, .035, 70, 0, 0, Math.PI / 2 - .1); far.add(cable.mesh(vivid, false)); scene.add(far);
  return { zones, animals, waters, waterM, far, cabs };
}
// ---------- 改造完成後出現的東西（zone 座標） ----------
export const BUILT = {
  led(g) { const k = new Kit(); for (const [x, z] of [[-4.3, -5], [4.3, -11]]) k.cyl('#e8eef0', x, 1.5, z, .06, .09, 3).box('#fff', x - Math.sign(x) * .4, 3, z, 1, .1, .3).box('#fff6b0', x - Math.sign(x) * .5, 2.93, z, .7, .06, .22, .02); g.add(k.mesh()); },
  bike(g) { const k = new Kit(); for (let i = 0; i < 3; i++) { const x = 5, z = -3 - i * .7; for (const s of [-.45, .45]) k.tor('#333', x + s, .36, z, .32, .045); k.cap('#ffd23f', x, .6, z, .05, .6, 0, 0, 1.2).cap('#ffd23f', x + .35, .65, z, .04, .4).box('#5a3b28', x - .25, .92, z, .3, .08, .16); } k.box('#2f7d4f', 5, .06, -3.7, 1.5, .1, 2.6); g.add(k.mesh()); },
  cup(g) { const k = new Kit(); k.box('#2fa39a', -4.9, .6, -12.4, 1, 1.2, 2, .1).box('#fff', -4.9, 2, -12.4, 1.4, .14, 2.4).cyl('#fff', -4.4, 1.5, -11.5, .04, .04, 1).cyl('#fff', -4.4, 1.5, -13.3, .04, .04, 1); for (let i = 0; i < 5; i++) k.cyl(['#ff7043', '#ffd23f', '#4fc3e0'][i % 3], -4.75, 1.35, -11.8 - i * .3, .11, .08, .28); g.add(k.mesh()); },
  rain(g) { const k = new Kit(); for (const z of [-15.8, -16.9]) k.cyl('#3a8fc4', -5.4, .75, z, .48, .48, 1.4, 0, 0, 0, 20).tor('#2a6f97', -5.4, .4, z, .48, .04, 1.57).tor('#2a6f97', -5.4, 1.1, z, .48, .04, 1.57).cyl('#bfe9f7', -5.4, 1.47, z, .42, .42, .04); k.box('#dff3fb', -5.4, 2.3, -16.3, 1.8, .08, 2.8, .03, 0, 0, .2).cyl('#ddd', -6.2, 1.2, -16.3, .05, .05, 2.2); g.add(k.mesh()); },
  tree(g) { const k = new Kit(); for (const [x, z, s] of [[9, -7.6, 1.2], [-5.9, -14.7, 1.1], [5.7, -16.8, 1.2], [7.8, -16.9, 1.3], [-8, -9.8, 1.4]]) tree(k, x, z, s); g.add(k.mesh()); },
  bag(g) { const k = new Kit(); k.box('#ffd23f', 5, .5, -17.6, .7, 1, .5, .15).box('#2f7d4f', 5, .7, -17.32, .4, .4, .1); g.add(k.mesh()); },
  roof(g) { const k = new Kit(); for (const s of [-1, 1]) { k.box('#7a5a3c', s * 7.1, 3.3, -12.2, 6, .3, 2.2); for (let i = 0; i < 12; i++) bush(k, s * (4.6 + i % 6), -11.6 - Math.floor(i / 6) * 1, .9); } const m = k.mesh(), p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 1.5) p.setY(i, p.getY(i) + 3.35); g.add(m); },
  curtain(g) { const k = new Kit(); for (const s of [-1, 1]) { k.box('#fff', s * 4.35, 2.3, -11.8, .5, .3, 1.8, .1).box('#2fa39a', s * 4.35, 2.14, -11.8, .3, .06, 1.5, .02); for (let i = 0; i < 7; i++) k.box('#c9f3ff', s * 4.35, 1.2, -11.1 - i * .23, .03, 1.8, .06, .01); } g.add(k.mesh()); },
  inv(g) { const k = new Kit(); for (const s of [-1, 1]) k.box('#f7f7f2', s * 5.4, .65, -15.2, 1.5, 1.2, .7, .1).cyl('#5b6770', s * 5.2, .65, -14.84, .42, .42, .05, Math.PI / 2, 0, 0, 22).cyl('#9fb0b8', s * 5.2, .65, -14.8, .1, .1, .05, Math.PI / 2).box('#7cc95b', s * 6, 1, -14.84, .16, .1, .04, .02); g.add(k.mesh()); },
  solar(g) { const k = new Kit(); for (const z of [-15.8, -18.2]) { for (const x of [5, 8.4]) k.cyl('#e8eef0', x, 1.2, z, .07, .07, 2.4); } k.box('#f4f7f8', 6.7, 2.5, -17, 4.3, .1, 3.2, .04, .3); for (let a = 0; a < 4; a++) for (let b = 0; b < 3; b++) k.box('#1d4e89', 5.2 + a, 2.58 - (b - 1) * -.29, -17 + (b - 1) * .94, .92, .06, .9, .03, .3); g.add(k.mesh()); },
  ebus(g) { const k = new Kit(); k.box('#f4f7f8', -5, .7, -16.8, .6, 1.4, .5, .12).box('#7cc95b', -5, 1, -16.53, .36, .3, .05).cap('#333', -4.65, .7, -16.7, .04, .5); g.add(k.mesh()); },
  compost(g) { const k = new Kit(); k.box('#a87545', -8, .4, -16.8, 2.4, .8, 1.6, .06).ball('#5a3b28', -8, .75, -16.8, 1, .4, .6); for (let i = 0; i < 5; i++) k.ball('#8bc34a', -8.7 + i * .35, 1.15, -16.8 + (i % 2) * .3, .08, .2, .05, 0, 0, i % 2 ? .5 : -.5); g.add(k.mesh()); },
  pipe(g) { const k = new Kit(); k.cyl('#2fa39a', 1.1, .07, -13.4, .1, .1, 11, 0, 0, Math.PI / 2).ball('#2fa39a', 6.6, .1, -13.4, .16).cyl('#2fa39a', 6.6, .12, -12.5, .1, .1, 1.9, Math.PI / 2).ball('#bdf0fa', 6.6, .08, -11.4, .35, .08, .45).cyl('#2fa39a', -4.4, .5, -13.4, .1, .1, 1).ball('#2fa39a', -4.4, .1, -13.4, .16); g.add(k.mesh()); },
  chill(g) { const k = new Kit(); k.box('#f7f7f2', -6.6, .9, -15.6, 3, 1.7, 1.3, .12).cyl('#4fc3e0', -7.3, .95, -14.9, .55, .55, .08, Math.PI / 2, 0, 0, 24).cyl('#4fc3e0', -5.9, .95, -14.9, .55, .55, .08, Math.PI / 2, 0, 0, 24).cyl('#fff', -7.3, .95, -14.84, .14, .14, .08, Math.PI / 2).cyl('#fff', -5.9, .95, -14.84, .14, .14, .08, Math.PI / 2); g.add(k.mesh()); },
  batt(g) { const k = new Kit(); for (let i = 0; i < 3; i++) { k.box('#e9f3ea', 5.2 + i * 1.1, .85, -16.8, .95, 1.7, .9, .1); for (let j = 0; j < 4; j++) k.box('#7cc95b', 5.2 + i * 1.1, .45 + j * .27, -16.33, .5, .17, .05, .03); } g.add(k.mesh()); },
};
// ---------- 浪費點的道具（on＝正在浪費） ----------
export const PROP = {
  lamp(s) { const g = new THREE.Group(), k = new Kit(); k.cyl('#4b5a52', 0, 1.35, 0, .06, .1, 2.7).cyl('#4b5a52', 0, .1, 0, .2, .24, .2).cyl('#4b5a52', 0, 2.95, 0, .05, .3, .16); g.add(k.mesh()); const m = new THREE.Mesh(new THREE.SphereGeometry(.23, 16, 12), new THREE.MeshStandardMaterial({ color: '#dfe5e0', emissive: '#ffb300', emissiveIntensity: 0 })); m.position.y = 2.72; g.add(m); const c = new THREE.Mesh(new THREE.ConeGeometry(1.25, 2.6, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: .28, side: 2, depthWrite: false })); c.position.y = 1.35; g.add(c); return { g, h: 3.5, set(v) { m.material.emissiveIntensity = v ? 1.6 : 0; c.visible = !!v; } }; },
  tap(s) { const g = new THREE.Group(), k = new Kit(); k.box('#e6ded0', 0, .4, 0, .7, .8, 1, .1).box('#9ad4e6', 0, .8, 0, .5, .06, .8, .02).cyl('#9aa5a8', s * .25, 1, 0, .05, .05, .45).cyl('#9aa5a8', s * .1, 1.2, 0, .045, .045, .35, 0, 0, Math.PI / 2); g.add(k.mesh()); const w = new Kit().cyl('#5fd0f0', -s * .05, 1, 0, .05, .07, .4).ball('#5fd0f0', -s * .5, .03, .1, .75, .03, .95).mesh(); g.add(w); return { g, h: 2.1, set(v) { w.visible = !!v; } }; },
  fridge(s) { const g = new THREE.Group(), k = new Kit(); k.box('#e2483d', 0, 1, 0, .75, 2, 1, .1).box('#dff6ff', -s * .35, 1.05, 0, .12, 1.6, .8, .03); for (let y = 0; y < 3; y++) for (let z = -1; z < 2; z++) k.cyl(['#ffd23f', '#7cc95b', '#ff8a3d'][(y + z + 3) % 3], -s * .42, .55 + y * .5, z * .22, .07, .07, .28); g.add(k.mesh()); const d = new THREE.Group(); d.position.set(-s * .42, 1.05, -.5); const dm = new Kit().box('#c23a30', 0, 0, .5, .08, 1.8, 1, .03).box('#bfeaf7', -s * .03, .05, .5, .06, 1.45, .74, .02).mesh(); d.add(dm); g.add(d); return { g, h: 2.8, set(v) { d.rotation.y = v ? -s * 1.9 : 0; } }; },
  scooter(s) { const g = new THREE.Group(), k = new Kit(); for (const z of [-.6, .6]) k.tor('#2d2d2d', 0, .3, z, .22, .1, 0, Math.PI / 2); k.box('#2f7d4f', 0, .55, -.3, .4, .4, .9, .15).box('#3a2b22', 0, .84, -.3, .36, .14, .8, .06).box('#2f7d4f', 0, .38, .2, .36, .12, .6, .05).box('#2f7d4f', 0, .75, .52, .4, .75, .16, .07, -.2).cyl('#444', 0, 1.2, .42, .035, .035, .7, 0, 0, Math.PI / 2).ball('#fff6c4', 0, 1, .6, .12); const m = k.mesh(); m.rotation.y = -s * .5; g.add(m); return { g, h: 1.9, set(v) { g.userData.shake = v; m.position.y = 0; }, m }; },
};
export const ITEM = [() => new Kit().cyl('#8fe0f0', 0, .2, 0, .11, .12, .32).cyl('#8fe0f0', 0, .4, 0, .05, .1, .1).cyl('#2a6fdb', 0, .48, 0, .06, .06, .07).cyl('#fff', 0, .22, 0, .122, .122, .1), () => new Kit().cyl('#ff5a4d', 0, .18, 0, .12, .12, .3).cyl('#dfe5e8', 0, .345, 0, .09, .12, .04).cyl('#fff', 0, .18, 0, .123, .123, .07), () => new Kit().cyl('#fffaf0', 0, .2, 0, .14, .1, .36).cyl('#b97a45', 0, .2, 0, .13, .115, .15).cyl('#5a3b28', 0, .4, 0, .15, .15, .05)].map(f => f().geo.bind(f()));
export function station() { const k = new Kit(); ['#3a8fe0', '#ffc233', '#4cae5a'].forEach((c, i) => k.box(c, 0, .55, (i - 1) * .78, .75, 1.1, .7, .1).box('#fff', .39, .65, (i - 1) * .78, .04, .34, .34, .02).box('#2c2c2c', .1, 1.11, (i - 1) * .78, .4, .05, .42, .02)); k.box('#2f7d4f', -.1, 2.1, 0, 1.1, .14, 2.7).cyl('#e8eef0', -.4, 1.05, 1.2, .05, .05, 2.1).cyl('#e8eef0', -.4, 1.05, -1.2, .05, .05, 2.1); return k.mesh(); }
export function cart() { const k = new Kit(); for (const z of [0, 2.3]) { k.box(z ? '#7cc95b' : '#fff', 0, .55, z, 1.25, .5, 1.9, .15).box('#7cc95b', 0, 1.95, z, 1.35, .14, 2, .06).box('#a87545', 0, .85, z - .4, 1, .12, .4).box('#a87545', 0, .85, z + .4, 1, .12, .4); for (const x of [-.55, .55]) for (const q of [-.85, .85]) k.cyl('#fff', x, 1.35, z + q, .035, .035, 1.2); for (const x of [-.55, .55]) for (const q of [-.6, .6]) k.cyl('#333', x, .24, z + q, .24, .24, .16, 0, 0, Math.PI / 2); } k.box('#7cc95b', 0, .75, -1, 1.1, .5, .2, .1).ball('#fff6b0', .35, .75, -1.1, .1).ball('#fff6b0', -.35, .75, -1.1, .1).eyes(.25, 1, -1.05, .001); return k.mesh(); }
