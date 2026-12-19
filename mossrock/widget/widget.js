// พืชบนหิน: รดน้ำวันละครั้ง ต้นไม้โตทีละขั้น ปล่อยแห้ง 4 วันแล้วตาย
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { maxWidth: "infinity", frameAlign: "leading" };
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
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });

const P = (light, dark) => ({ light, dark });
const GROUND = P("#DDEFF5", "#13252B"), INK = P("#0E2A33", "#E4F3F7"), GRAY = P("#0E2A33B3", "#E4F3F7B3"), MUTED = P("#0E2A339E", "#E4F3F78C");
const LEAF = P("#2E7D46", "#7FD69A"), WATER = P("#1F6FB2", "#7CC4F0"), STONE = P("#97A6AB", "#5E6F75"), MOSS = P("#6E9E62", "#4E7A4F");
const OLIVE = P("#8C8A2E", "#B8B45A"), BROWN = P("#8B6B4A", "#A88763"), PINK = P("#D2456F", "#FF8FB0"), SUN = "#F2B705";
const TRACK = { color: INK, opacity: 0.18 };
const STAGES = ["เมล็ด", "ต้นอ่อน", "ต้นกล้า", "พุ่มเล็ก", "ออกตูม", "ออกดอก"], STEPS = [0, 1, 3, 7, 14, 21];
const MOODS = ["สดชื่น", "หิวน้ำ", "เริ่มเหี่ยว", "แห้งตาย"];
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });

const info = ctx => {
  const s = ctx.state, today = dayOf(ctx.now, ctx.timeZone), born = s.born || today;
  const last = s.days.length ? s.days[s.days.length - 1] : null, watered = last === today, dry = today - (last ?? born);
  const mood = watered ? 0 : dry <= 1 ? 1 : dry <= 3 ? 2 : 3;
  let st = 0; for (let k = 0; k < STEPS.length; k++) if (s.n >= STEPS[k]) st = k;
  return { s, today, born, watered, dry, mood, dead: mood === 3, st, age: today - born + 1 };
};

// ภาพ: หินหนึ่งก้อน ต้นไม้บนหิน ขนาดตามขั้น ใบตกเมื่อขาดน้ำ
const STONE_D = [["M", 0.1, 0.95], ["C", 0.03, 0.8, 0.22, 0.63, 0.46, 0.63], ["C", 0.72, 0.62, 0.97, 0.75, 0.92, 0.92], ["Q", 0.9, 0.98, 0.8, 0.98], ["L", 0.2, 0.98], ["Q", 0.11, 0.98, 0.1, 0.95], ["Z"]];
const MOSS_D = [["M", 0.34, 0.655], ["Q", 0.5, 0.6, 0.66, 0.655], ["Q", 0.5, 0.675, 0.34, 0.655], ["Z"]];
const dot = (x, y, r) => [["M", x + r, y], ["A", x, y, r, 0, 360], ["Z"]];
const art = (i, d) => {
  const wilt = i.mood >= 2, leafC = i.dead ? BROWN : wilt ? OLIVE : LEAF, st = i.st, paint = (dd, fill) => Path({ d: dd, width: d, height: d, fill });
  const parts = [paint(STONE_D, STONE), paint(MOSS_D, MOSS)];
  if (st === 0) parts.push(paint(dot(0.5, 0.625, 0.035), BROWN));
  else {
    const L = [0, 0.13, 0.23, 0.34, 0.43, 0.48][st], bx = 0.5, by = 0.645, bend = i.dead ? 0.18 : wilt ? 0.1 : 0;
    const tx = bx + bend, ty = by - L + bend * 0.7;
    parts.push(Path({ d: [["M", bx, by], ["Q", bx, (by + ty) / 2, tx, ty]], width: d, height: d, stroke: leafC, lineWidth: Math.max(2, d * 0.028), lineCap: "round" }));
    const pairs = Math.min(st, 3), leaves = [];
    for (let k = 0; k < pairs; k++) {
      const u = pairs === 1 ? 1 : 0.35 + 0.6 * k / (pairs - 1), px = bx + bend * u * u, py = by - (by - ty) * u, sz = (0.08 + 0.025 * st) * (1 - 0.2 * k / pairs);
      for (const dir of [-1, 1]) leaves.push(...(wilt
        ? [["M", px, py], ["Q", px + dir * sz * 0.55, py - sz * 0.1, px + dir * sz * 0.85, py + sz * 0.45], ["Q", px + dir * sz * 0.3, py + sz * 0.35, px, py], ["Z"]]
        : [["M", px, py], ["Q", px + dir * sz * 0.3, py - sz * 0.55, px + dir * sz, py - sz * 0.4], ["Q", px + dir * sz * 0.7, py + sz * 0.05, px, py], ["Z"]]));
    }
    parts.push(paint(leaves, leafC));
    if (!i.dead && st === 4) parts.push(paint(dot(tx, ty - 0.035, 0.04), PINK));
    if (!i.dead && st === 5) {
      const cx = tx, cy = ty - 0.06, petals = [];
      for (let k = 0; k < 5; k++) { const a = (k * 72 - 90) * Math.PI / 180; petals.push(...dot(cx + Math.cos(a) * 0.05, cy + Math.sin(a) * 0.05, 0.04)); }
      parts.push(paint(petals, PINK), paint(dot(cx, cy, 0.03), SUN));
    }
  }
  return ZStack({ width: d, height: d, label: STAGES[st] + " บนหิน, " + MOODS[i.mood] }, parts);
};

const pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
const main = (label, action, args, o = {}) => Button({ action, args }, pill(label, GROUND, { height: 40, padding: { horizontal: 16 }, background: INK, ...o }));
const act = (i, h, o = {}) => i.dead ? main("ปลูกใหม่", "replant", undefined, { icon: "arrow-counter-clockwise", height: h, ...o })
  : main(i.watered ? "รดแล้ววันนี้" : "รดน้ำ", "water", undefined, { icon: i.watered ? "check" : "drop", height: h, ...o });
const round = (i, o = {}) => Button({ action: i.dead ? "replant" : "water", ...o },
  Icon(i.dead ? "arrow-counter-clockwise" : i.watered ? "check" : "drop", { label: i.dead ? "ปลูกใหม่" : i.watered ? "รดแล้ววันนี้" : "รดน้ำ", font: 17, weight: "bold", style: i.dead || i.watered ? "bold" : "fill", color: GROUND, background: INK, width: 36, height: 36, clip: "circle" }));

const week = (i, ctx, labels) => HStack({ spacing: 0, maxWidth: "infinity" }, Array.from({ length: 7 }, (_, k) => {
  const day = i.today - 6 + k, has = i.s.days.includes(day), now = day === i.today;
  return VStack({ spacing: 4, maxWidth: "infinity" },
    labels ? t(sayDay(day, "th-TH", { weekday: "narrow" }), 13, now ? "semibold" : "regular", { color: now ? INK : MUTED }) : null,
    Icon("drop", { font: 17, style: "fill", color: has ? WATER : TRACK, label: sayDay(day, "th-TH", { weekday: "long" }) + (has ? " รดแล้ว" : " ยังไม่รด") }));
}));
const stages = i => {
  const left = STEPS[i.st + 1] - i.s.n, next = i.dead ? "แห้งตายตอนเป็น" + STAGES[i.st] : i.st >= 5 ? "ออกดอกแล้ว ดูแลต่อไป" : "ถัดไป " + STAGES[i.st + 1] + " · อีก " + left + " ครั้ง";
  return VStack({ align: "leading", spacing: 6, maxWidth: "infinity" },
    ZStack({ maxWidth: "infinity", height: 16, label: "ขั้นที่ " + (i.st + 1) + " จาก 6" },
      Capsule({ fill: TRACK, height: 3, padding: { horizontal: 6 } }),
      HStack({ spacing: 0, maxWidth: "infinity" }, STAGES.flatMap((_, k) => [k ? Spacer({ minLength: 0 }) : null, Circle({ fill: k <= i.st ? LEAF : { color: INK, opacity: 0.25 }, width: k === i.st ? 16 : 10, height: k === i.st ? 16 : 10 })]))),
    second(next, 13));
};
const month = (i, w) => {
  const data = Array.from({ length: 30 }, (_, k) => { const day = i.today - 29 + k; return day < i.born ? null : i.s.days.includes(day) ? 1 : 0; });
  return VStack({ align: "leading", spacing: 6, maxWidth: "infinity" }, second("30 วันล่าสุด · รด " + data.filter(v => v === 1).length + " วัน", 13),
    Dots({ data, columns: 10, gap: 0.3, color: WATER, today: 29, width: w, height: w * 0.31, label: "ปฏิทินรดน้ำ 30 วัน" }));
};

widget = {
  layout: 2,
  initialState: { born: 0, days: [], n: 0, best: 0, gen: 1, say: "", sayAt: 0 },
  refreshMinutes: 720,
  async load(ctx) { if (!ctx.state.born) ctx.state.born = dayOf(ctx.now, ctx.timeZone); },
  timeline(ctx) {
    const out = midnights(ctx.now), s = ctx.state;
    if (s.say && s.sayAt + 61000 > ctx.now) out.push({ at: s.sayAt + 61000, state: {} });
    return out.sort((a, b) => a.at - b.at);
  },
  actions: {
    water(ctx) {
      const i = info(ctx), s = ctx.state;
      if (!s.born) s.born = i.today;
      if (i.dead) return;
      if (i.watered) { s.say = "น้ำพอแล้ว"; s.sayAt = ctx.now; return; }
      s.days = [...s.days, i.today].slice(-60); s.n += 1; s.best = Math.max(s.best, s.n); s.say = ""; s.sayAt = 0;
    },
    replant(ctx) {
      const i = info(ctx), s = ctx.state;
      if (!i.dead) return;
      s.born = i.today; s.days = []; s.n = 0; s.gen += 1; s.say = ""; s.sayAt = 0;
    },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const i = info(ctx), f = ctx.family, s = ctx.state, W = ctx.width;
    const word = s.say && ctx.now - s.sayAt < 60000 && !i.dead ? s.say : MOODS[i.mood];
    const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: LEAF, color: INK, design: "rounded", lineGap: 3, padding: 4, ...FULL };
    if (f === "small")
      return VStack({ ...root, spacing: 4 },
        HStack({ spacing: 8, height: 40, maxWidth: "infinity" },
          VStack({ align: "leading", spacing: 4, ...LEFT }, t(word, 15, "semibold"), second(STAGES[i.st], 13)),
          round(i, { margin: { top: -4, trailing: -4 } })),
        art(i, 78));
    if (f === "medium")
      return HStack({ ...root, spacing: 16 }, art(i, 118),
        VStack({ align: "leading", spacing: 8, ...FULL, frameAlign: "leading" },
          VStack({ align: "leading", spacing: 8, padding: { top: 4 } }, second(STAGES[i.st] + " · วันที่ " + i.age, 15, { minScale: 0.8 }), t(word, 28, "bold", { accentable: true, minScale: 0.7 })),
          Spacer({ minLength: 0 }),
          act(i, 36, { width: 160, margin: { bottom: -4 } })));
    const head = d => HStack({ spacing: 16, height: d, maxWidth: "infinity" }, art(i, d),
      VStack({ align: "leading", spacing: 6, ...LEFT }, second(STAGES[i.st], 15), t(word, 28, "bold", { accentable: true, minScale: 0.7 }),
        second("อายุ " + i.age + " วัน", 15), second("รดแล้ว " + s.n + " ครั้ง", 15)));
    const button = act(i, 40, { maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } });
    if (f === "extraWide") {
      const col = (W - 40 - 32) / 2;
      return HStack({ ...root, spacing: 32 },
        VStack({ spacing: 16, width: col, maxHeight: "infinity" }, head(150), Spacer({ minLength: 0 }), button),
        VStack({ spacing: 16, width: col, maxHeight: "infinity" }, week(i, ctx, true), stages(i), Spacer({ minLength: 0 }), month(i, col)));
    }
    const xl = f === "extraLarge";
    return VStack({ ...root, spacing: 16 }, head(140), week(i, ctx, true), stages(i),
      xl ? month(i, W - 40) : null, Spacer({ minLength: 0 }), button);
  },
};
