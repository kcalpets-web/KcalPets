/* KEALEE · 🐺 wolf SKINS — five coats for buildWolf(g, { cols: WOLF_SKINS[key] }) · then skinWolf(g, key) adds the glow (eyes / ember saddle)
   grey   = common timber wolf (wild animal)             snow   = Frosthelm snow wolf · mini-boss 'Howl, ice pack leader'
   shadow = night / dark-cloud wolf · violet glow eyes   desert = Asrah sand wolf          ember = Valkara ash wolf · orange embers */
import * as THREE from '../../../lib/three.module.min.js';
import { WOLF_COLS } from './wolf.js';

export const WOLF_SKINS = {
  grey:   { ...WOLF_COLS },
  snow:   { fur: ['#9cb4d2', '#f2f6fb'], belly: ['#dbe6f2', '#ffffff'], muzzle: '#ffffff', nose: '#2e3a56', eye: '#3fa6e6', earIn: '#9ec0e4', back: ['#9fb6d2', '#d6e4f2'] },
  shadow: { fur: ['#2a2836', '#575270'], belly: ['#5e5a76', '#8c86a6'], muzzle: '#a29cba', nose: '#100e16', eye: '#9a52f0', earIn: '#7a5aa6', back: ['#1c1a26', '#38344a'], paw: ['#1e1c28', '#3c3852'], tailTip: ['#5c4a8e', '#8e7cc8'] },
  desert: { fur: ['#b07a40', '#e8c27e'], belly: ['#ead2a6', '#fff3da'], muzzle: '#fff4de', nose: '#3a2216', eye: '#2f9c8c', earIn: '#e0a48a', back: ['#8e5c30', '#bf8a50'] },
  ember:  { fur: ['#342c2e', '#655856'], belly: ['#8a7066', '#bba293'], muzzle: '#cbb6a6', nose: '#140e10', eye: '#ffb02e', earIn: '#e8622a', back: ['#c4441a', '#f08a34'], paw: ['#1e1618', '#3e3234'], tailTip: ['#c4441a', '#f08a34'] },
};
/* glow per skin: eye = emissive strength on the iris · saddle = emissive on the back marking (ember coals) */
const GLOW = { shadow: { eye: .45 }, ember: { eye: .35, saddle: ['#ff5a14', .12] }, snow: { eye: .25 } };

/* shared per skin, made once on first use and reused by every wolf (skinWolf allocates nothing per call · never dispose these: userData.keep) */
const MATS = {};
function glowMats(key, saddleBase) { const G = GLOW[key], M = MATS[key] || (MATS[key] = {});
  if (G.eye && !M.eye) { M.eye = new THREE.MeshStandardMaterial({ color: WOLF_SKINS[key].eye, roughness: .25, emissive: WOLF_SKINS[key].eye, emissiveIntensity: G.eye }); M.eye.userData.keep = 1 }
  if (G.saddle && !M.saddle && saddleBase) { M.saddle = saddleBase.clone(); M.saddle.emissive.set(G.saddle[0]); M.saddle.emissiveIntensity = G.saddle[1]; M.saddle.userData.keep = 1 }
  return M }

/* call right after buildWolf (before the first render): swaps the iris (krigq's own eye material, not yet on the GPU) and the saddle onto the shared glow materials */
export function skinWolf(g, key) { const G = GLOW[key]; if (!G) return g;
  g.traverse(o => { if (o.name === 'eyeO' && G.eye) { const e = o.children[0]; if (e?.isMesh) e.material = glowMats(key).eye }
    if (o.name === 'saddle' && G.saddle) o.children.forEach(c => { if (c.isMesh) c.material = glowMats(key, c.material).saddle }) });
  return g }
