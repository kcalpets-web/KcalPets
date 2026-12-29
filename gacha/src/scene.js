/* ฉากตู้ (SVG viewBox 0 100 430 552) */
const CR = '#a8434f';
const CAP = { p: ['#ff9db0', '#ee7a92', '#b34e66'], g: ['#a5d98a', '#83c066', '#5a8f45'], y: ['#ffd45e', '#f5b233', '#b97a17'], b: ['#93cdea', '#6db2d6', '#4582a4'], o: ['#ffb073', '#f28f4c', '#b8602a'] };
const RCOL = ['g', 'b', 'p', 'y'];
const coinSvg = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffc93f" stroke="#c98411" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="${r * .6}" fill="none" stroke="#e8a41f" stroke-width="2"/>`;
const starPts = (x, y, r) => [...Array(10)].map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .52 : r; return (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); }).join('') + 'Z';
const starSvg = (x, y, r, f = '#ff8fa3', l = '#c4506a') => `<path d="${starPts(x, y, r)}" fill="${f}" stroke="${l}" stroke-width="2.5" stroke-linejoin="round"/>`;
/* แคปซูลรัศมี r ที่จุด 0,0 · part: all | top | bottom */
function capsule(r, key, inner = '', part = 'all') {
  const [f, s, l] = CAP[key], id = 'c' + (++uid), X = r * .98, rim = `M${-X} ${r * .2}Q0 ${r * .42} ${X} ${r * .2}`;
  const topD = `${rim}A${r} ${r} 0 1 0 ${-X} ${r * .2}Z`, botD = `${rim}A${r} ${r} 0 0 1 ${-X} ${r * .2}Z`;
  const gl = `<path d="M${-r * .68} ${-r * .2}Q${-r * .6} ${-r * .62} ${-r * .2} ${-r * .74}" fill="none" stroke="#fff" stroke-width="${r * .15}" stroke-linecap="round"/>`;
  const st = `stroke="${l}" stroke-width="${Math.max(3.2, r * .07)}" stroke-linejoin="round"`;
  const bot = `<clipPath id="${id}"><path d="${botD}"/></clipPath><path d="${botD}" fill="${s}"/><g clip-path="url(#${id})"><path d="${botD}" fill="${f}" transform="translate(${-r * .1} ${-r * .12})"/></g><path d="${botD}" fill="none" ${st}/>`;
  const top = `<path d="${topD}" fill="#f6fdff" ${st}/>`;
  if (part === 'top') return top + gl;
  if (part === 'bottom') return bot;
  const cid = 'c' + (++uid);
  return top + (inner ? `<clipPath id="${cid}"><circle r="${r}"/></clipPath><g clip-path="url(#${cid})">${inner}</g>` : '') + bot + gl;
}
const capPet = (r, k, key) => capsule(r, key, k ? pet(k, -r * .84, -r * .92, r * .0084) : '');

function sceneSvg(show, friends) {
  let g = '';
  /* ผนัง + เคาน์เตอร์ (กว้างเกินจอไว้เผื่อทุกสัดส่วน) */
  g += '<rect x="-600" y="-700" width="1630" height="1300" fill="#cfe9d2"/>';
  for (let y = -12; y < 11; y++) for (let x = -6; x < 13; x++) g += `<rect x="${x * 62 + (y % 2 ? 31 : 0) + 3}" y="${y * 56 + 3}" width="56" height="50" rx="9" fill="${Math.abs(x * 3 + y * 5) % 7 === 0 ? '#e6f5df' : '#d9efd9'}"/>`;
  g += '<rect x="-600" y="592" width="1630" height="400" fill="#f0c48c"/><rect x="-600" y="592" width="1630" height="16" fill="#ffdcab"/><path d="M-600 592H1030" stroke="#b67b45" stroke-width="4"/><path d="M-300 646H60M310 646H700" stroke="#dfa96c" stroke-width="3.5" stroke-linecap="round"/>';
  for (const o of [-440, 0, 440]) {
    g += `<path d="M${o - 5} 84Q${o + 215} 130 ${o + 435} 84" fill="none" stroke="#b67b45" stroke-width="3"/>`;
    for (let i = 0; i < 9; i++) { const x = 20 + i * 49, y = 84 + 23 * (1 - ((x - 215) / 220) ** 2), k = ['p', 'y', 'b', 'g'][i % 4]; g += `<path d="M${o + x - 15} ${y}h30l-15 28Z" fill="${CAP[k][0]}" stroke="${CAP[k][2]}" stroke-width="3" stroke-linejoin="round"/>`; }
  }
  g += el(215, 630, 162, 17, '#b67b45', 'opacity=".45"') + '<g class="machine">';
  g += blob('M110 172Q98 124 122 122Q146 128 162 152Z', '#ff8f8b', '#ec6d70', CR) + blob('M320 172Q332 124 308 122Q284 128 268 152Z', '#ff8f8b', '#ec6d70', CR);
  g += '<path d="M117 158Q112 136 122 134Q134 139 144 150Z" fill="#ffd0c9"/><path d="M313 158Q318 136 308 134Q296 139 286 150Z" fill="#ffd0c9"/>';
  g += blob('M88 196Q90 142 215 142Q340 142 342 196Z', '#ff8f8b', '#ec6d70', CR);
  g += `<rect x="152" y="149" width="126" height="40" rx="20" fill="#fff6e2" stroke="${CR}" stroke-width="3.5"/><text x="215" y="177" text-anchor="middle" font-size="18" font-weight="700" fill="${CR}">ตู้ไข่จิ๋ว</text>`;
  const D = 'M88 196H342Q366 300 338 408H92Q64 300 88 196Z';
  g += `<clipPath id="dome"><path d="${D}"/></clipPath><path d="${D}" fill="#eefaff"/><g clip-path="url(#dome)">`;
  [[112, 300, 'b', 0, -20], [172, 292, 'o', 1, 14], [236, 298, 'g', 0, 30], [300, 294, 'y', 1, -12], [330, 340, 'b', 0, 18], [98, 352, 'g', 1, -14], [142, 338, 'p', 0, 40], [204, 344, 'y', 1, 6], [268, 342, 'p', 1, -8], [110, 394, 'y', 0, 12], [172, 392, 'b', 1, -10], [238, 394, 'o', 0, -30], [302, 392, 'g', 1, 10]]
    .forEach(([x, y, c, p, r], i) => { g += `<g transform="translate(${x} ${y})"><g class="ball" style="--i:${i}"><g transform="rotate(${r})">${capPet(33, p ? show[i % show.length] : '', c)}</g></g></g>`; });
  g += `</g><path d="${D}" fill="none" stroke="${CR}" stroke-width="4.5"/><path d="M102 218Q90 270 95 322M99 344v10" stroke="#fff" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M322 212l-36 60M306 212l-22 36" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>`;
  g += blob('M104 612H138V632H104Z', '#c9565e', '#a8434f', CR) + blob('M292 612H326V632H292Z', '#c9565e', '#a8434f', CR);
  g += blob('M84 408H346Q358 408 359 422L366 594Q366 618 342 618H88Q64 618 64 594L71 422Q72 408 84 408Z', '#ff8f8b', '#ec6d70', CR, { in: '<path d="M60 404H370V428Q350 444 331 428Q312 444 292 428Q273 444 254 428Q234 444 215 428Q196 444 176 428Q157 444 138 428Q118 444 99 428Q80 444 60 428Z" fill="#fff6e2"/>' });
  const eye = x => el(x, 476, 14, 17, INK) + el(x + 5, 469, 5.5, 6, '#fff') + el(x - 4, 483, 2.8, 2.8, '#fff');
  g += `<g class="eyes open">${eye(126) + eye(304)}</g><g class="eyes squint">${ln('M112 468l22 9l-22 9M318 468l-22 9l22 9', INK, 6)}</g><g class="eyes happy">${ln('M110 482q16 -22 32 0M288 482q16 -22 32 0', INK, 6)}</g><g class="eyes star">${starSvg(126, 477, 21, '#ffe27a', '#b97a17') + starSvg(304, 477, 21, '#ffe27a', '#b97a17')}</g>`;
  g += el(100, 507, 17, 10, '#ff5f6d', 'opacity=".5"') + el(330, 507, 17, 10, '#ff5f6d', 'opacity=".5"');
  g += `<circle cx="215" cy="492" r="42" fill="#e8747a"/><circle cx="215" cy="488" r="41" fill="#fff6e2" stroke="${CR}" stroke-width="4.5"/><g class="knob">` + blob('M177 474Q196 480 203 468Q215 460 227 468Q234 480 253 474Q262 488 253 502Q234 496 227 508Q215 516 203 508Q196 496 177 502Q168 488 177 474Z', '#ffd45e', '#f5b233', '#b97a17', { dy: -4, dx: -3 }) + '<circle cx="215" cy="488" r="8" fill="#fff6e2" stroke="#b97a17" stroke-width="3"/></g>';
  g += `<rect x="288" y="522" width="40" height="50" rx="11" fill="#fff6e2" stroke="${CR}" stroke-width="3.5"/><rect x="304" y="532" width="8" height="30" rx="4" fill="${INK}"/>`;
  const M = 'M150 546Q215 532 280 546Q284 606 215 607Q146 606 150 546Z';
  g += `<clipPath id="mouth"><path d="${M}"/></clipPath><path d="${M}" fill="#7a2f3b"/><g clip-path="url(#mouth)">${el(215, 607, 48, 22, '#ff7f8c')}<g transform="translate(215 572)"><g class="drop" id="drop"></g></g></g><path d="${M}" fill="none" stroke="${CR}" stroke-width="4.5" stroke-linejoin="round"/>`;
  g += `<g class="fly">${coinSvg(308, 547, 15)}</g></g>`;
  friends.forEach((f, i) => { const x = i ? 334 : 4; g += el(x + 46, 641, 38, 8, '#b67b45', 'opacity=".4"') + `<g transform="translate(${x} 557) scale(.45)"><g class="pal" data-k="${f.k}" style="--i:${i * 3}">${dressed(f.k, f.lv)}</g></g>`; });
  return g;
}

/* ไอคอนภารกิจ กรอบ 48x48 */
const TICON = {
  water: '<path d="M12 8H36L33 41H15Z" fill="#f3fbff"/><path d="M13.500 20Q24 16 34.500 20L33 41H15Z" fill="#93cdea" stroke="none"/><path d="M12 8H36L33 41H15Z" fill="none"/><path d="M28 5L24 30" fill="none" stroke="#ff8a7d" stroke-width="4"/>',
  walk: '<path d="M7 16Q14 20 20 12L31 25Q42 27 42 36H8Q5 28 7 16Z" fill="#a5d98a"/><path d="M6 36H43V41H9Q6 41 6 36Z" fill="#fff6e2"/><path d="M22 21l4 -3M26 25l4 -3" fill="none"/>',
  eyes: '<path d="M5 22Q24 44 43 22" fill="none" stroke-width="4"/><path d="M12 31l-4 6M24 34v7M36 31l4 6" fill="none" stroke-width="4"/><path d="M12 10h8l-8 8h8M27 6h6l-6 6h6" fill="none" stroke="#4582a4"/>',
  tidy: '<path d="M7 18H41V38Q41 41 38 41H10Q7 41 7 38Z" fill="#ffd45e"/><path d="M5 11H43V19H5Z" fill="#ffb073"/><path d="M19 26H29" fill="none" stroke-width="4"/>',
  sleep: '<path d="M29 6Q12 9 12 25Q13 41 29 42Q37 42 42 35Q26 36 25 22Q25 12 29 6Z" fill="#ffd45e"/><path d="M37 10v8M33 14h8" fill="none" stroke="#4582a4"/>',
  breathe: '<path d="M24 42Q24 24 40 8Q46 34 24 38Q4 38 8 16Q22 18 24 34" fill="#a5d98a"/><path d="M24 42Q24 24 36 14" fill="none"/>',
};
const ticon = k => `<svg viewBox="0 0 48 48" class="ti" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${TICON[k]}</g></svg>`;
