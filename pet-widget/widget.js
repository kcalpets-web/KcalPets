// โมจิ: สัตว์จิ๋วในหน้าต่างกลม · หิว เบื่อ เลอะ ตามเวลา · โตตามจำนวนวันที่ดูแล
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };
const P = (light, dark) => ({ light, dark }), LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const GROUND = P("#121214", "#121214"), WELL = P("#232326", "#232326"), INK = P("#FFFFFF", "#FFFFFF"), ACC = P("#FEC394", "#FEC394");
const { t, second, main, quiet, tile, root: base } = system({ ground: GROUND, well: WELL, ink: INK, gray: P("#FFFFFFB3", "#FFFFFFB3"), accent: ACC, muted: P("#FFFFFF8C", "#FFFFFF8C") });

const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};

const NAME = "โมจิ", HOUR = 3600000, STAGES = ["ลูกน้อย", "วัยซน", "โตแล้ว"], GROW = [0, 3, 7], SCALE = [0.72, 0.86, 1];
const NEEDS = [
  { k: "food", label: "อิ่ม", low: "หิว", icon: "bowl-food", act: "feed", verb: "ให้ข้าว", rate: 3 * HOUR, yum: "อร่อย!", full: "อิ่มแล้ว!" },
  { k: "fun", label: "สนุก", low: "เบื่อ", icon: "tennis-ball", act: "play", verb: "เล่น", rate: 4 * HOUR, yum: "เย้!", full: "เหนื่อยแล้ว!" },
  { k: "clean", label: "สะอาด", low: "เลอะ", icon: "drop", act: "wash", verb: "อาบน้ำ", rate: 6 * HOUR, yum: "หอมจัง!", full: "สะอาดแล้ว!" }];
const grid = (rows, cell, color = INK) => Dots({ data: rows.join("").split("").map(c => (c === "#" ? 1 : 0)), columns: rows[0].length, gap: 0.08, shape: "square", color, empty: "clear", width: rows[0].length * cell, height: rows.length * cell });
const FACES = { happy: ["..#....#..", ".#.#..#.#.", "...#..#...", "....##...."], fine: ["..#....#..", "..#....#..", "..........", "....##...."], hungry: [".##....##.", ".##....##.", "....##....", "...#..#..."], sulk: ["..........", ".###..###.", "....##....", "...#..#..."], sleep: ["..........", ".##....##.", "..........", "....##...."] };
const TOPS = { sleep: ["...........###", ".....#..#...#.", "......##...###", "....######...."], dirty: [".#..........#.", "..#..#..#..#..", ".#....##....#.", "....######...."] };
const pet = (mood, hop, cell) => { const rows = [...(TOPS[mood] || ["..............", ".....#..#.....", "......##......", "....######...."]), "..##......##..", ".#..........#.", ...FACES[mood === "dirty" ? "sulk" : mood].map(r => ".#" + r + "#."), "..#........#..", "...########...", "...##....##..."];
  return grid(hop ? [...rows.slice(1), "....######...."] : rows, cell); };
const raw = (ctx, n) => { const s = ctx.state; return Math.max(0, Math.min(4, (s.lv[n.k] ?? 3) - (ctx.now - (s.at[n.k] || ctx.now)) / n.rate)); };
const lvl = (ctx, n) => Math.ceil(raw(ctx, n) * 2) / 2;   // steps of half a heart, so the picture changes only at timeline entries
const hatch = ctx => { const s = ctx.state; if (!s.born) { s.born = ctx.now; s.at = { food: ctx.now, fun: ctx.now, clean: ctx.now }; s.lv = { food: 2, fun: 2, clean: 3 }; } };
const stageOf = s => { const n = Object.keys(s.days).length; return n >= GROW[2] ? 2 : n >= GROW[1] ? 1 : 0; };
const hourOf = ctx => Number(formatOf("en-US", { timeZone: ctx.timeZone, hour: "numeric", hourCycle: "h23" }).format(new Date(ctx.now)));
const say = (ctx, w) => { ctx.state.say = w; ctx.state.sayAt = ctx.now; };
const care = (ctx, n) => { hatch(ctx); const s = ctx.state, c = raw(ctx, n);
  if (c > 3.5) return say(ctx, n.full);
  if (n.k === "fun") { const f = raw(ctx, NEEDS[0]); if (f < 0.5) return say(ctx, "ขอข้าวก่อน!"); s.lv.food = Math.max(0, f - 0.25); s.at.food = ctx.now; s.hop = s.hop ? 0 : 1; }
  s.lv[n.k] = Math.min(4, c + 1.5); s.at[n.k] = ctx.now;
  const d = dayOf(ctx.now, ctx.timeZone); s.days[d] = (s.days[d] || 0) + 1;
  const keys = Object.keys(s.days).map(Number).sort((a, b) => a - b); if (keys.length > 90) delete s.days[keys[0]];
  say(ctx, n.yum); };

widget = {
  layout: 2,
  initialState: { born: 0, lv: { food: 2, fun: 2, clean: 3 }, at: {}, days: {}, say: "", sayAt: 0, hop: 0 },
  refreshMinutes: 360,
  async load(ctx) { hatch(ctx); },
  timeline(ctx) { const s = ctx.state, out = [], d = new Date(ctx.now), day = (n, h) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, h).getTime() + 1000;
    for (const n of NEEDS) for (let k = 0; k < 4; k += 0.5) out.push((s.at[n.k] || ctx.now) + ((s.lv[n.k] ?? 3) - k) * n.rate + 1000);
    out.push(s.sayAt + 61000, day(0, 7), day(0, 22), day(1, 0), day(1, 7), day(1, 22), day(2, 0), day(2, 7));
    return [...new Set(out)].filter(at => at > ctx.now).sort((a, b) => a - b).slice(0, 40).map(at => ({ at, state: { hop: 0 } })); },
  relevantNow(ctx) { const hr = hourOf(ctx); return hr >= 7 && hr < 22 && NEEDS.some(n => lvl(ctx, n) < 1); },
  actions: {
    feed(ctx) { care(ctx, NEEDS[0]); },
    play(ctx) { care(ctx, NEEDS[1]); },
    wash(ctx) { care(ctx, NEEDS[2]); },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) { const W = ctx.width, H = ctx.height, f = ctx.family, s = ctx.state, hr = hourOf(ctx), night = hr >= 22 || hr < 7;
    const lv = NEEDS.map(n => lvl(ctx, n)), low = lv.indexOf(Math.min(...lv)), fresh = s.say && ctx.now - s.sayAt < 60000;
    const mood = night && !fresh ? "sleep" : lv[low] >= 2.5 ? "happy" : lv[low] >= 1.5 ? "fine" : ["hungry", "sulk", "dirty"][low];
    const word = fresh ? s.say : { sleep: "หลับปุ๋ย", happy: "สุขใจ", fine: "สบายดี", hungry: "หิวแล้ว", sulk: "เบื่อจัง", dirty: "ตัวเลอะ" }[mood];
    const st = stageOf(s), cared = Object.keys(s.days).length, today = dayOf(ctx.now, ctx.timeZone), age = today - dayOf(s.born || ctx.now, ctx.timeZone) + 1;
    const clock = ms => formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: ctx.timeZone }).format(new Date(ms));
    const root = { ...base, design: "rounded" }, w = W - 40, h = H - 40;
    const petIn = (pw, ph) => ZStack({ width: pw, height: ph }, pet(mood, s.hop, Math.min(pw / 14, ph / 13) * SCALE[st]));
    const bar = (v, bw, bh = 8) => ZStack({ align: "leading", width: bw, height: bh }, Capsule({ fill: { color: INK, opacity: 0.18 }, width: bw, height: bh }), Capsule({ fill: ACC, width: Math.max(bh, bw * v / 4), height: bh, hidden: v <= 0 }));
    const name = (i, font) => HStack({ spacing: 4 }, t(lv[i] < 1.5 ? NEEDS[i].low : NEEDS[i].label, font, "semibold"), lv[i] < 1.5 ? Icon("warning-circle", { font: 13, style: "fill", color: ACC, label: "ต้องดูแล" }) : null);
    const key = (n, d) => Button({ action: n.act, style: "plain" }, Icon(n.icon, { label: n.verb, font: 17, width: d, height: d, clip: "circle", ...(n.k === "food" ? { style: "fill", color: GROUND, background: INK } : { style: "bold", color: INK, border: { color: { color: INK, opacity: 0.25 }, width: 1 } }) }));
    const soon = NEEDS.map((n, i) => ({ n, at: (s.at[n.k] || ctx.now) + ((s.lv[n.k] ?? 3) - 1) * n.rate })).filter(x => x.at > ctx.now).sort((a, b) => a.at - b.at)[0];
    const next = soon ? "อยาก" + soon.n.verb + " " + clock(soon.at) : "รอให้ดูแลอยู่";
    if (f === "small") { const ph = h + 4 - 18 - 6 - 8 - 36, need = NEEDS[low];
      const vbar = (i, bh) => VStack({ spacing: 4, width: 20 }, ZStack({ align: "bottom", width: 6, height: bh, clip: "capsule" }, Rectangle({ fill: { color: INK, opacity: 0.18 } }), Rectangle({ fill: ACC, height: bh * lv[i] / 4 })), Icon(NEEDS[i].icon, { font: 17, color: i === low ? ACC : INK, style: "fill", label: NEEDS[i].label }));
      return VStack({ ...root, spacing: 6 },
        HStack({ maxWidth: "infinity", height: 18 }, t(word, 15, "semibold", LEFT), second(NAME, 13, { fixedSize: true })),
        HStack({ spacing: 4, height: ph, maxWidth: "infinity" }, petIn(w - 3 * 20 - 12, ph), NEEDS.map((n, i) => vbar(i, ph - 24))),
        main(need.verb, need.act, undefined, { icon: need.icon, height: 36, maxWidth: "infinity", margin: { horizontal: -4, bottom: -4, top: 2 } })); }
    if (f === "medium") { const rw = 150, d = 36;
      return HStack({ ...root, spacing: 12 },
        VStack({ align: "leading", spacing: 6, ...FULL, frameAlign: "topLeading" }, t(word, 20, "semibold"), second(NAME + " · " + STAGES[st], 15), petIn(w - rw - 12, h - 24 - 18 - 12)),
        VStack({ spacing: (h - 3 * d) / 2, width: rw + 4, margin: { trailing: -4 } },
          NEEDS.map((n, i) => HStack({ spacing: 10, height: d }, key(n, d), VStack({ align: "leading", spacing: 4, ...LEFT }, name(i, 13), bar(lv[i], rw + 4 - d - 10))))));
    }
    const hero = (cw, top) => { const win = Math.min(top, Math.round(cw * 0.5));
      return HStack({ spacing: 16, height: top, maxWidth: "infinity" },
        ZStack({ width: win, height: win }, Circle({ fill: WELL, width: win, height: win }), petIn(win * 0.68, win * 0.64)),
        VStack({ align: "leading", spacing: 6, ...LEFT }, second(NAME + " · " + STAGES[st]), t(word, 28, "bold", { accentable: true, lineLimit: 1, minScale: 0.7 }), second("วันที่ " + age), second(next, 15, { lineLimit: 2 }))); };
    const rows = cw => VStack({ spacing: 8, margin: { horizontal: -4 } }, NEEDS.map((n, i) => HStack({ spacing: 12, height: 44, maxWidth: "infinity" },
      tile(n.icon, { style: "duotone", fill: ACC, color: INK }), VStack({ align: "leading", spacing: 6, ...LEFT }, name(i, 15), bar(lv[i], cw + 8 - 36 - 12 - 96 - 12)),
      quiet(n.verb, n.act, undefined, { width: 96 }))));
    const history = (cw, hb) => { const cols = 14, cell = cw / cols, n = cols * Math.max(1, Math.floor((hb - 24 - 8 - 8 - 20) / cell)), born = dayOf(s.born || ctx.now, ctx.timeZone);
      const data = Array.from({ length: n }, (_, i) => { const d = today - n + 1 + i; return d < born ? null : s.days[d] ? Math.min(1, 0.4 + s.days[d] * 0.2) : 0; });
      return VStack({ align: "leading", spacing: 8, ...LEFT, height: hb },
        t("ดูแลมาแล้ว " + cared + " วัน", 17, "semibold"),
        Dots({ data, columns: cols, gap: 0.3, color: ACC, today: n - 1, width: cw, height: n / cols * cell }),
        HStack({ spacing: 12 }, STAGES.map((x, i) => t(i ? x + " " + GROW[i] + " วัน" : x, 13, i === st ? "bold" : "regular", { color: i === st ? ACC : { color: INK, opacity: 0.6 } }))),
        Spacer({ minLength: 0 })); };
    if (f === "extraWide") { const cw = (w - 32) / 2, top = h - 16 - 148;
      return HStack({ ...root, spacing: 32 }, VStack({ spacing: 16, width: cw }, hero(cw, top), rows(cw)), history(cw, h)); }
    const top = f === "extraLarge" ? 170 : h - 16 - 148;
    return VStack({ ...root, spacing: 16 }, hero(w, top), rows(w), f === "extraLarge" ? history(w, h - top - 148 - 32) : null);
  },
};
