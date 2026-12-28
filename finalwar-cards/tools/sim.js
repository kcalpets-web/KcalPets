// จำลองบอทล้วน: node tools/sim.js [จำนวนเกม]
const R = require('../js/rules.js'), N = +process.argv[2] || 1500;
for (const n of [2, 3, 4, 5]) for (const goal of [3, 5]) {
  const rs = []; let b = 0, bw = 0, tu = 0, rest = 0, stuck = 0, send = [0, 0, 0], byId = {}, app = {};
  for (let g = 0; g < N; g++) {
    const ids = [...Array(17)].map((_, i) => i + 1).sort(() => Math.random() - .5);
    const G = R.create({ goal, players: [...Array(n)].map((_, i) => ({ name: '' + i, bot: 1, team: ids.slice(i * 3, i * 3 + 3) })) });
    let k = 0;
    while (G.phase !== 'over' && k++ < 20000) {
      const [a, x] = R.bot(G); const boss = G.boss, before = JSON.stringify([G.cur, G.phase]);
      if (G.phase === 'start') { tu++; if (a === 'rest') rest++ }
      if (a === 'send') { boss ? b++ : send[x.length - 1]++ }
      R.act(G, a, x); if (boss && a === 'send' && G.win >= 0) bw++;
      if (G.pl.some(p => p.coins < 0 || p.hp < 1 || p.hp > 5)) throw 'bad state';
    }
    if (G.phase !== 'over') { stuck++; continue }
    rs.push(G.round); G.pl.forEach((p, i) => p.team.forEach(c => { app[c.id] = (app[c.id] || 0) + 1; if (i === G.win) byId[c.id] = (byId[c.id] || 0) + 1 }));
  }
  rs.sort((a, b) => a - b); const s = send[0] + send[1] + send[2], q = x => Math.round(x * 100) + '%';
  const w = Object.keys(app).map(i => [R.ch(+i).n, byId[i] / app[i] * n]).sort((a, b) => b[1] - a[1]);
  console.log(`${n} คน เป้า ${goal}: กลาง ${rs[rs.length >> 1]} รอบ · 1ใน10 ${rs[rs.length * .9 | 0]} · ชนะบอส ${q(bw / b)} · พัก ${q(rest / tu)} · ส่ง1/2/3 ${send.map(x => q(x / s)).join('/')} · ค้าง ${stuck} · แรงสุด ${w[0][0]} ${w[0][1].toFixed(2)} อ่อนสุด ${w[16][0]} ${w[16][1].toFixed(2)}`);
}
