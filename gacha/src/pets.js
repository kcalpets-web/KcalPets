/* น้องขนมในตู้ไข่จิ๋ว — วาดเป็น SVG ในกรอบ 200x200 เท้าอยู่ที่ y≈182 */
let uid = 0;
const INK = '#5a3b3e';
/* รูปทรงหลัก: สีพื้น + เงาเสี้ยวขวาล่าง + เส้นขอบ */
function blob(d, fill, shade, line, o = {}) {
  const id = 'b' + (++uid), dx = o.dx ?? -7, dy = o.dy ?? -8;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="${d}" fill="${shade}"/><path d="${d}" fill="${fill}" transform="translate(${dx} ${dy})"/>${o.in || ''}</g><path d="${d}" fill="none" stroke="${line}" stroke-width="${o.w || 4.5}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
const el = (x, y, rx, ry, f, x2 = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${x2}/>`;
const ln = (d, c, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shine = (x, y, r = -35, s = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${el(0, 0, 13, 5.5, '#fff', 'opacity=".85"')}${el(20, 2, 4, 3.6, '#fff', 'opacity=".85"')}</g>`;
function face(x, y, g, o = {}) {
  const e = s => o.happy ? ln(`M${x + s * g - 7} ${y + 2}q7 -10 14 0`, INK, 4.2)
    : el(x + s * g, y, 6, 7.4, INK) + el(x + s * g + 2, y - 3, 2.3, 2.6, '#fff') + el(x + s * g - 2, y + 3, 1.2, 1.2, '#fff');
  const m = o.mouth === 'none' ? '' : ln(`M${x - 7} ${y + 6}q3.5 5.5 7 0q3.5 5.5 7 0`, INK, 3.2);
  const b = o.blush || '#ff9f9f';
  return el(x - g - 12, y + 10, 8, 5, b, 'opacity=".7"') + el(x + g + 12, y + 10, 8, 5, b, 'opacity=".7"') + e(-1) + e(1) + m;
}
const PETS = {
  mochi: { th: 'แมวโมจิ', en: 'Mochi Cat', r: 0, note: 'นุ่มย้วย โปะถั่วแดงบนหัว', draw() {
    const L = '#c98a92';
    return ln('M160 158q28 2 24 -22q-3 -14 -14 -10', L, 19) + ln('M160 158q28 2 24 -22q-3 -14 -14 -10', '#fff6f3', 10.5)
      + blob('M42 92Q36 50 50 46Q62 46 80 70Q100 65 120 70Q138 46 150 46Q164 50 158 92Q188 122 178 158Q170 182 100 182Q30 182 22 158Q12 122 42 92Z', '#fffaf6', '#ffdcd9', L,
        { in: `<path d="M49 78Q47 58 53 56Q60 58 69 73Z" fill="#ffb9bd"/><path d="M151 78Q153 58 147 56Q140 58 131 73Z" fill="#ffb9bd"/>` })
      + shine(54, 108, -50) + face(100, 122, 29)
      + blob('M76 71Q70 58 84 56Q88 44 101 47Q115 45 117 57Q130 59 124 71Q100 79 76 71Z', '#b4524f', '#96403f', '#7d3436', { w: 3.5, dy: -4 })
      + el(94, 57, 4, 2.6, '#e58d84') + el(108, 63, 3, 2, '#e58d84')
      + [[30, 176], [44, 181], [150, 181], [168, 175], [70, 184], [128, 185]].map(p => el(p[0], p[1], 3, 2.4, '#fff')).join('');
  } },
  duck: { th: 'เป็ดทองหยอด', en: 'Golden Drop Duck', r: 0, note: 'หยดน้ำเชื่อมวาววับ', draw() {
    const L = '#c97a1d';
    return el(100, 178, 72, 12, '#ffcf5c', 'opacity=".55"')
      + blob('M76 174q-16 2 -14 9q12 5 28 1Z', '#ff9147', '#ec7430', '#b8541d', { w: 4 }) + blob('M124 174q16 2 14 9q-12 5 -28 1Z', '#ff9147', '#ec7430', '#b8541d', { w: 4 })
      + blob('M104 20Q92 22 96 40Q90 62 62 84Q34 108 38 140Q44 178 100 178Q156 178 162 140Q166 108 138 84Q112 62 110 40Q116 34 104 20Z', '#ffcb3d', '#f7a823', L, { dx: -9 })
      + blob('M42 118Q22 128 20 148Q36 156 50 142Z', '#ffd968', '#f7a823', L) + blob('M158 118Q178 128 180 148Q164 156 150 142Z', '#ffc131', '#f39d1c', L)
      + shine(68, 98, -48, 1.15) + el(108, 48, 3.5, 9, '#fff', 'opacity=".8" transform="rotate(14 108 48)"')
      + face(100, 118, 27, { mouth: 'none', blush: '#ff8a5c' })
      + blob('M82 126Q100 114 118 126Q120 138 100 140Q80 138 82 126Z', '#ff9147', '#ec7430', '#b8541d', { w: 4, dy: -4 }) + ln('M88 129q12 5 24 0', '#b8541d', 2.8);
  } },
  bear: { th: 'หมีบัวลอย', en: 'Bua Loi Bear', r: 1, note: 'แช่กะทิอุ่น ๆ ทั้งวัน', draw() {
    const L = '#bf6f3e', bowl = '#4f86a8';
    const ball = (x, y, r, f, s, l) => blob(`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, f, s, l, { w: 3.5, dx: -4, dy: -4 }) + el(x - r * .35, y - r * .4, 3.4, 2.4, '#fff', 'opacity=".9"');
    return ln('M60 34q-7 -9 0 -17q6 -7 1 -13', '#fff', 5) + ln('M140 34q7 -9 0 -17q-6 -7 -1 -13', '#fff', 5)
      + el(100, 122, 86, 19, '#fff6e4', `stroke="${bowl}" stroke-width="4.5"`)
      + blob('M42 62a17 17 0 1 1 30 -13Q100 40 128 49a17 17 0 1 1 30 13Q170 86 160 122Q100 136 40 122Q30 86 42 62Z', '#ffb974', '#f59a55', L, { in: el(55, 50, 8, 8, '#ffdcb0') + el(145, 50, 8, 8, '#ffdcb0') + el(100, 98, 24, 17, '#ffe6c8') })
      + shine(62, 72, -38, .9) + face(100, 84, 31, { mouth: 'none', blush: '#ff8066' }) + el(100, 91, 7, 5, INK) + ln('M93 100q3.5 5 7 0q3.5 5 7 0', INK, 3.2)
      + ball(32, 117, 13, '#c9b0e8', '#ab8fd2', '#8168ab') + ball(167, 117, 13, '#a9d989', '#87c066', '#5f9447') + ball(147, 128, 10, '#ffb3bd', '#f58f9f', '#c96578') 
      + blob('M48 122q0 -15 13 -15t13 15Z', '#ffb974', '#f59a55', L) + blob('M114 124q0 -15 13 -15t13 15Z', '#ffb974', '#f59a55', L)
      + blob('M14 122Q100 152 186 122Q184 166 138 177L136 184L64 184L62 177Q16 166 14 122Z', '#fdfefe', '#cfe3ec', bowl, { in: ln('M8 140Q100 172 192 140', '#8dbbd2', 7) + [40, 70, 100, 130, 160].map(x => el(x, 166 - Math.abs(x - 100) * .13, 4.5, 4.5, '#ff9aa2')).join('') });
  } },
  pig: { th: 'หมูขนมชั้น', en: 'Layer Cake Pig', r: 1, note: 'ลอกกินทีละชั้นไม่ลง', draw() {
    const L = '#c45a78', d = 'M44 66Q44 54 56 54L146 54Q158 54 159 66L166 164Q166 178 152 178L50 178Q36 178 36 164Z';
    const cols = ['#ff9db6', '#ffd3dc', '#ff9db6', '#ffd3dc', '#ff9db6', '#ffd3dc', '#ff9db6'];
    const layers = cols.map((c, i) => `<path d="M20 ${54 + i * 18}Q60 ${60 + i * 18} 100 ${55 + i * 18}T190 ${54 + i * 18}V190H20Z" fill="${c}"/>`).join('');
    return ln('M164 140q16 2 14 -11q-3 -9 -10 -4q-5 9 9 11', L, 5)
      + blob('M54 172h26v8q0 6 -13 6t-13 -6Z', '#ff8aa8', '#ea6d8f', L) + blob('M122 172h26v8q0 6 -13 6t-13 -6Z', '#ff8aa8', '#ea6d8f', L)
      + blob(d, '#ff9db6', '#ff9db6', L, { in: layers + `<path d="M150 40L156 190H180V40Z" fill="#d94f7a" opacity=".2"/><path d="M30 168H170V190H30Z" fill="#d94f7a" opacity=".16"/>` })
      + blob('M48 64Q36 34 52 32Q72 38 80 58Z', '#ff9db6', '#f27c9c', L) + blob('M154 64Q166 34 150 32Q130 38 122 58Z', '#ff9db6', '#f27c9c', L)
      + shine(64, 78, -14, .95) + face(100, 104, 34, { mouth: 'none', blush: '#ff5f86' })
      + blob('M80 112Q80 98 100 98Q120 98 120 112Q120 126 100 126Q80 126 80 112Z', '#ffc0cd', '#ff9db6', L, { w: 4, dy: -4 }) + el(93, 112, 3, 5, '#a8405f') + el(107, 112, 3, 5, '#a8405f')
      + ln('M94 134q6 5 12 0', INK, 3.2)
      + `<g transform="translate(100 50)">${blob('M0 0Q-24 2 -32 -12Q-14 -20 0 0Z', '#8fcf6d', '#6cb04d', '#4c8a38', { w: 3.5 })}${blob('M0 0Q24 2 32 -12Q14 -20 0 0Z', '#8fcf6d', '#6cb04d', '#4c8a38', { w: 3.5 })}${el(0, -3, 6, 6, '#fff3d6', 'stroke="#d9a24a" stroke-width="3"')}</g>`;
  } },
  rabbit: { th: 'กระต่ายลอดช่อง', en: 'Lod Chong Rabbit', r: 2, note: 'หูยาวหนึบ ราดกะทิสด', draw() {
    const L = '#4d8f49', ear = (d, i) => ln(d, L, 32) + ln(d, '#93d67c', 23) + ln(i, '#c9f0b4', 8);
    const ice = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-13" y="-13" width="26" height="26" rx="6" fill="#dff4fb" stroke="#8cc4d8" stroke-width="3.5"/><path d="M-6 -5h7" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`;
    return ear('M76 78Q56 54 66 34Q72 18 62 14', 'M73 66Q62 50 70 34') + ear('M124 78Q142 60 140 42Q140 24 160 28Q176 34 172 52', 'M129 66Q144 50 143 42Q144 32 157 33')
      + el(156, 158, 13, 13, '#fffdf4', `stroke="${L}" stroke-width="4.5"`)
      + blob('M100 60Q156 60 156 104Q156 118 150 126Q160 142 154 162Q148 182 100 182Q52 182 46 162Q40 142 50 126Q44 118 44 104Q44 60 100 60Z', '#93d67c', '#6fbb5c', L, { in: el(100, 164, 30, 25, '#d9f5c8') })
      + blob('M54 84Q60 60 100 60Q140 60 146 84Q147 96 139 95Q132 93 131 85Q127 78 121 82Q118 94 111 93Q104 91 104 82Q97 76 90 81Q88 87 82 87Q77 86 75 82Q70 80 68 86Q66 101 58 100Q52 97 54 84Z', '#fffdf4', '#f0e6cd', '#b9a878', { w: 4, dy: -5 })
      + shine(76, 71, -12, .7) + face(100, 112, 28, { blush: '#ffa08c' })
      + blob('M72 146q10 -6 15 4q1 11 -9 11q-12 -2 -6 -15Z', '#a5e08f', '#6fbb5c', L, { w: 4 }) + blob('M128 146q-10 -6 -15 4q-1 11 9 11q12 -2 6 -15Z', '#a5e08f', '#6fbb5c', L, { w: 4 })
      + ice(34, 168, -12) + ice(176, 172, 14);
  } },
  fox: { th: 'จิ้งจอกฝอยทอง', en: 'Foi Thong Fox', r: 3, note: 'หางฟูจากเส้นไข่พันเส้น', draw() {
    const L = '#b8621c';
    const T = 'M112 172Q196 184 192 112Q190 58 152 30Q160 58 140 78Q112 104 112 172Z';
    const strands = [0, 1, 2, 3, 4, 5, 6, 7].map(i => ln(`M${112 + i * 7} 182Q${128 + i * 11} ${150 - i * 2} ${128 + i * 9} ${108 - i * 3}Q${140 + i * 5} 70 154 28`, i % 2 ? '#f08c1a' : '#fff0a0', i % 2 ? 2.8 : 3.4)).join('');
    const star = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10Q1.500 -1.500 10 0Q1.500 1.500 0 10Q-1.500 1.500 -10 0Q-1.500 -1.500 0 -10Z" fill="#fff" stroke="#f2b632" stroke-width="2"/>`;
    return blob(T, '#ffc43a', '#f7a11e', L, { in: strands })
      + blob('M54 182Q46 130 82 122Q122 122 124 182Z', '#ffb53a', '#f4931f', L, { in: el(86, 158, 19, 26, '#fff4d8') })
      + blob('M30 72Q20 30 36 26Q52 32 64 54Q86 48 108 54Q120 32 136 26Q152 30 142 72Q152 92 142 108Q118 138 86 138Q54 138 30 108Q20 92 30 72Z', '#ffb53a', '#f4931f', L,
        { in: `<path d="M35 62Q30 40 39 37Q48 42 55 57Z" fill="#8a4a2b"/><path d="M137 62Q142 40 133 37Q124 42 117 57Z" fill="#8a4a2b"/><path d="M18 98Q52 84 66 106Q78 116 86 104Q94 116 106 106Q120 84 156 98V150H18Z" fill="#fff4d8"/>` })
      + [-14, -5, 4, 13].map((x, i) => ln(`M${86 + x} 54Q${84 + x * 1.3} 64 ${88 + x * 1.1} ${74 - Math.abs(i - 1.5) * 4}`, '#ffe98a', 3.2)).join('')
      + face(86, 98, 30, { mouth: 'none', blush: '#ff8f6b' }) + el(86, 107, 5.5, 4, INK) + ln('M79 114q3.500 5 7 0q3.500 5 7 0', INK, 3.2) + shine(48, 78, -52, .75)
      + blob('M62 184q-2 -14 9 -14t10 14Z', '#ffb53a', '#f4931f', L, { w: 4 }) + blob('M92 184q-1 -14 10 -14t9 14Z', '#ffb53a', '#f4931f', L, { w: 4 })
      + star(182, 36, 1.1) + star(16, 134, .85) + star(124, 14, .7);
  } },
};
const RAR = [['ธรรมดา', '#7fa37a'], ['หายาก', '#3f8fb8'], ['พิเศษ', '#d9587a'], ['ลับ', '#c98411']];
const pet = (k, x = 0, y = 0, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${PETS[k].draw()}</g>`;

/* ชุดตามความสนิท: lv1 = โบว์ (หูขวา) · lv2 = ดอกไม้ (หูซ้าย) */
const ACC = { mochi: [[146, 68], [54, 68]], duck: [[117, 58], [80, 72]], bear: [[146, 58], [54, 58]], pig: [[150, 62], [50, 62]], rabbit: [[130, 76], [68, 78]], fox: [[126, 58], [44, 60]] };
const bow = (x, y) => `<g transform="translate(${x} ${y}) rotate(18)"><path d="M0 0Q-22 -18 -24 -4Q-26 14 0 0ZM0 0Q22 -18 24 -4Q26 14 0 0Z" fill="#ff6f8d" stroke="#a83a56" stroke-width="3.5" stroke-linejoin="round"/>${el(0, 0, 6, 6, '#ffd0da', 'stroke="#a83a56" stroke-width="3"')}</g>`;
const flower = (x, y) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => el(0, -10, 7.5, 8.5, '#fff', `stroke="#7a86c2" stroke-width="3" transform="rotate(${a})"`)).join('')}${el(0, 0, 6, 6, '#ffd45e', 'stroke="#b97a17" stroke-width="2.5"')}</g>`;
const dressed = (k, lv = 0) => PETS[k].draw() + (lv > 0 ? bow(...ACC[k][0]) : '') + (lv > 1 ? flower(...ACC[k][1]) : '');
