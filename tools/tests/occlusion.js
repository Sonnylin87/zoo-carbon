// 視線檢查：從遊戲鏡頭看每個紅圈、改造圈、回收站、動物，有沒有被別的東西擋住（localhost，進遊戲後跑）
import * as THREE from '/vendor/three.module.js';
window.runOcclusion = async () => {
  const g = __g; let A; const o = g.ren.render; g.ren.render = function (s, c) { A = [s, c]; return o.call(this, s, c); }; while (!A) await new Promise(r => setTimeout(r, 50)); g.ren.render = o; const [scene, cam] = A;
  const D = Math.min(39, Math.max(22, 12.6 / (2 * Math.tan(Math.PI / 9) * cam.aspect))), T = []; scene.updateMatrixWorld(true);
  for (let i = 0; i < 5; i++) { const z = -i * 20;
    [[-1, -1.9], [1, -7], [-1, -12], [1, -17.2]].forEach(([s, q], j) => T.push([`${i + 1}區 紅圈${j + 1}`, s * 2.75, .1, z + q], [`${i + 1}區 道具${j + 1}`, s * 3.4, 1.7, z + q]));
    [[1.75, -4], [-1.75, -8.8], [1.75, -14], [-1.75, -5]].forEach(([x, q], j) => T.push([`${i + 1}區 改造圈${j + 1}`, x, .1, z + q])); T.push([`${i + 1}區 回收站`, -4, 1, z - 17.6]); }
  const NM = []; scene.traverse(m => { if (m.userData.animal) { const b = new THREE.Box3().setFromObject(m.userData.head), c = b.getCenter(new THREE.Vector3()); NM.push([m.userData.animal, c.x, c.y, c.z, m]); } });
  // 每個目標取好幾個點：圈看邊緣、道具看上中下、動物看頭和身體
  const pts = (n, x, y, z, self) => self ? [[x, y, z], [x - .4, y, z], [x + .4, y, z], [x, y * .55, z]] : n.includes('圈') ? [[x, y, z], [x - .9, y, z], [x + .9, y, z], [x, y, z - .9], [x, y, z + .9]] : [[x, y, z], [x, y * .4, z], [x, y * 1.4, z]];
  const ray = new THREE.Raycaster(), P = new THREE.Vector3(), V = new THREE.Vector3(), out = {}, solid = []; scene.traverse(m => { if (m.isMesh && !m.isInstancedMesh && !m.material.transparent && m.geometry.attributes.color && !m.userData.moving) { let p = m, vis = true; while (p) { vis &&= p.visible !== false; /* three.js 只認 false，null 也會畫出來 */ p = p.parent; } if (vis) solid.push(m); } });
  const inside = (m, a) => { while (m) { if (m === a) return true; m = m.parent; } return false; };
  for (const [n, x0, y0, z0, self] of [...T, ...NM]) { let bad = 0, all = 0; const by = {}; for (const [x, y, z] of pts(n, x0, y0, z0, self)) { for (const px of self ? [Math.sign(x) * 1.5, Math.sign(x) * 3] : [-2, 2]) for (const dz of [-4, 3]) { const pz = Math.min(z + dz, -1.2); P.set(px * .85, D * .77, Math.min(pz - 1.2, -8.5) + D * .64); V.set(x, y, z).sub(P); const L = V.length(); ray.set(P, V.normalize()); ray.far = L - (self ? .1 : n.includes('圈') ? .3 : .75); all++; const h = ray.intersectObjects(solid, false).find(h => !self || !inside(h.object, self)); if (h) { bad++; by[[h.point.x, h.point.y, h.point.z - Math.round(-.5 + -z / 20) * -20].map(v => v.toFixed(1)).join(',')] = 1; } } } if (bad) out[n] = `${bad}/${all} ← ${Object.keys(by).slice(0, 3).join(' | ')}`; }
  return { checked: T.length + NM.length, out };
};
