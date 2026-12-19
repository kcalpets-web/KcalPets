// มอสบนหิน (วิดเจ็ต): มอสบนหินในโหลปิดฝา · ความชื้นลดตามเวลา (ปิดฝาช้า เปิดฝาเร็ว) · พ่นน้ำเพิ่มความชื้น
// ชื้น 35–95% มอสโต · แห้งจัด 24 ชม. มอสหลับ (ไม่ตาย) · ชื้นพอ 12 ชม. ตื่น · ตัวเลขเดียวกับเกม mossrock/src/sim.js
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const DAY = 86400000, H = 3600000;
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

// กติกา (จาก sim.js)
const STAGES = ["สปอร์", "มอสจิ๋ว", "มอสแตกกอ", "มอสแผ่", "ก้านสปอร์", "พรมมอส"], STEPS = [0, 1, 3, 7, 14, 21];
const DRY_CLOSED = 0.009, DRY_OPEN = 0.045, RATE = 0.9, SOGGY = 0.95, OK = 0.35, THIRSTY = 0.2, DRY = 0.08, DORMANT_AFTER = 24, WAKE = 12, PUFF = 0.2;
const fresh = now => ({ t: now, moist: 0.7, lid: true, g: 0, dryH: 0, dormant: false, wake: 0 });
const stepM = (r, dt) => {
  r.moist = Math.max(0, r.moist - (r.lid ? DRY_CLOSED : DRY_OPEN) * dt);
  const m = r.moist;
  if (m < DRY) { r.dryH += dt; if (r.dryH >= DORMANT_AFTER && !r.dormant) { r.dormant = true; r.wake = WAKE; } } else if (m >= THIRSTY) r.dryH = 0;
  if (r.dormant) { if (m >= OK) { r.wake -= dt; if (r.wake <= 0) { r.dormant = false; r.wake = 0; } } return; }
  if (m >= OK && m <= SOGGY) r.g += dt / 24 * RATE;
};
const adv = (m, now) => { const r = { ...m }; let left = Math.min(Math.max(0, (now - r.t) / H), 60 * 24); while (left > 0) { const d = Math.min(1, left); stepM(r, d); left -= d; } r.t = now; return r; };
const condOf = r => r.dormant ? (r.moist >= OK ? "waking" : "dormant") : r.moist > SOGGY ? "soggy" : r.moist < THIRSTY ? "wilt" : r.moist < OK ? "thirsty" : "fresh";
const WORD = { fresh: "สดชื่น", thirsty: "เริ่มหิวน้ำ", wilt: "เริ่มเหี่ยว", dormant: "หลับอยู่", waking: "กำลังตื่น", soggy: "แฉะเกินไป" };
const HINT = { fresh: "ชื้นพอดี มอสกำลังโต", thirsty: "ใกล้แห้งแล้ว พ่นน้ำได้", wilt: "แห้งแล้ว พ่นน้ำเลย", dormant: "แห้งนานจนหลับ พ่นน้ำปลุก", waking: "ชื้นพอแล้ว รอตื่น", soggy: "น้ำมากไป เปิดฝาระบาย" };
const info = ctx => {
  const m = adv(ctx.state.moss || fresh(ctx.now), ctx.now), c = condOf(m);
  let st = 0; STEPS.forEach((d, k) => { if (m.g >= d) st = k; });
  return { m, c, st, pct: Math.round(m.moist * 100), today: dayOf(ctx.now, ctx.timeZone), days: ctx.state.mist || [] };
};

// สี
const P = (light, dark) => ({ light, dark });
const GROUND = P("#E4ECE6", "#16201A"), INK = P("#18261F", "#E6EFE8"), GRAY = P("#18261FB3", "#E6EFE8B3"), MUTED = P("#18261F9E", "#E6EFE88C");
const ACCENT = P("#3F6E2C", "#8FCB6A"), WATER = P("#2D6FA3", "#7CC4F0"), TRACK = { color: INK, opacity: 0.16 };
const GLASS = P("#D2E0D6", "#22322A"), RIM = P("#7F988A", "#6E8A7A"), CORK = P("#9A7048", "#A57D55"), SOIL = P("#5A4330", "#3B2C20");
const STONE = P("#8E979A", "#6A7477"), FOG = P("#FFFFFF", "#9FB4A8"), SPORE = P("#8A3B22", "#C0603D");
const MOSS = { fresh: P("#4A8A2C", "#6FB045"), waking: P("#6A8C3A", "#7FA352"), thirsty: P("#7F9238", "#94A64A"), wilt: P("#A39A45", "#B3A858"), dormant: P("#8A7F60", "#8F8468"), soggy: P("#2D5A2A", "#4C7F45") };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const second = (s, font = 15, o = {}) => t(s, font, "regular", { color: GRAY, ...o });

// ภาพ: โหลแก้ว ฝาจุก ดิน หิน โดมมอส ไอน้ำบนกระจก
const rr = (x0, y0, x1, y1, r) => [["M", x0 + r, y0], ["L", x1 - r, y0], ["Q", x1, y0, x1, y0 + r], ["L", x1, y1 - r], ["Q", x1, y1, x1 - r, y1], ["L", x0 + r, y1], ["Q", x0, y1, x0, y1 - r], ["L", x0, y0 + r], ["Q", x0, y0, x0 + r, y0], ["Z"]];
const dot = (x, y, r) => [["M", x + r, y], ["A", x, y, r, 0, 360], ["Z"]];
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const JAR = rr(0.17, 0.24, 0.83, 0.96, 0.12), NECK = rr(0.3, 0.17, 0.7, 0.26, 0.03);
const jar = (i, d) => {
  const p = (dd, fill, o = {}) => Path({ d: dd, width: d, height: d, fill, ...o }), k = Math.min(1, i.m.g / 21), parts = [];
  parts.push(p(JAR, GLASS), p(NECK, GLASS), p(rr(0.2, 0.84, 0.8, 0.93, 0.08), SOIL));
  const rw = 0.2, ry = 0.84, mw = 0.08 + 0.15 * Math.sqrt(k), mh = 0.03 + 0.11 * k;
  parts.push(p([["M", 0.5 - rw, ry], ["C", 0.5 - rw, ry - 0.17, 0.5 + rw, ry - 0.17, 0.5 + rw, ry], ["Z"]], STONE));
  const top = ry - 0.125;
  if (i.st >= 4) { const sp = [], ln = []; const rnd = dice(7); for (let n = 0; n < (i.st === 5 ? 7 : 4); n++) { const x = 0.5 + (rnd() - 0.5) * mw * 1.5, y0 = top - mh * 0.7, y1 = y0 - 0.07 - rnd() * 0.04; ln.push(["M", x, y0], ["L", x + 0.01, y1]); sp.push(...dot(x + 0.01, y1, 0.016)); }
    parts.push(Path({ d: ln, width: d, height: d, stroke: SPORE, lineWidth: Math.max(1, d * 0.008), lineCap: "round" }), p(sp, SPORE)); }
  parts.push(p([["M", 0.5 - mw, top + 0.03], ["C", 0.5 - mw, top - mh * 1.3, 0.5 + mw, top - mh * 1.3, 0.5 + mw, top + 0.03], ["Z"]], MOSS[i.c]));
  if (i.m.lid && i.m.moist > 0.45) { const rnd = dice(11), fd = [], n = Math.round((i.m.moist - 0.45) / 0.55 * 46); for (let q = 0; q < n; q++) { const x = 0.21 + rnd() * 0.58, y = 0.3 + rnd() * 0.36; fd.push(...dot(x, y, 0.008 + rnd() * 0.01)); } parts.push(p(fd, FOG, { opacity: 0.85 })); }
  parts.push(Path({ d: JAR, width: d, height: d, stroke: RIM, lineWidth: Math.max(1.5, d * 0.014) }));
  parts.push(i.m.lid ? p(rr(0.32, 0.08, 0.68, 0.2, 0.03), CORK) : p(rr(0.52, 0.02, 0.88, 0.12, 0.03), CORK, { rotation: 0 }));
  return ZStack({ width: d, height: d, label: "โหลมอส " + STAGES[i.st] + ", " + WORD[i.c] + ", ฝา" + (i.m.lid ? "ปิด" : "เปิด") }, parts);
};

// ส่วนประกอบ
const pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
const sprayBtn = (o = {}) => Button({ action: "spray" }, pill("พ่นน้ำ", GROUND, { icon: "drop", height: 40, padding: { horizontal: 16 }, background: INK, ...o }));
const lidBtn = (i, o = {}) => Button({ action: "lid" }, pill(i.m.lid ? "เปิดฝา" : "ปิดฝา", INK, { height: 32, width: 76, border: { color: { color: INK, opacity: 0.25 }, width: 1 }, ...o }));
const roundSpray = o => Button({ action: "spray", ...o }, Icon("drop", { label: "พ่นน้ำ", font: 17, style: "fill", color: GROUND, background: INK, width: 36, height: 36, clip: "circle" }));
const meter = (i, w) => ZStack({ align: "leading", width: w, height: 8, clip: "capsule", label: "ความชื้น " + i.pct + "%" },
  Capsule({ fill: TRACK, width: w, height: 8 }), Rectangle({ fill: i.c === "soggy" ? WATER : i.m.moist < OK ? MOSS.wilt : ACCENT, width: Math.max(4, w * i.m.moist), height: 8 }));
const humid = (i, w, note = true) => VStack({ align: "leading", spacing: 6, width: w },
  HStack({ spacing: 8, width: w }, second("ความชื้นในโหล", 15, LEFT), t(i.pct + "%", 15, "semibold", { monospacedDigit: true, contentTransition: "numericText" })), meter(i, w),
  note ? second("มอสโตเมื่อชื้น 35–95% · ฝา" + (i.m.lid ? "ปิด แห้งช้า" : "เปิด แห้งเร็ว"), 13) : null);
const nextLine = i => i.st >= 5 ? "เป็นพรมมอสเต็มหินแล้ว" : "ถัดไป " + STAGES[i.st + 1] + " · อีกราว " + Math.max(1, Math.ceil((STEPS[i.st + 1] - i.m.g) / RATE)) + " วันที่ชื้นพอ";
const stages = i => VStack({ align: "leading", spacing: 6, maxWidth: "infinity" },
  ZStack({ maxWidth: "infinity", height: 16, label: "ขั้นที่ " + (i.st + 1) + " จาก 6" },
    Capsule({ fill: TRACK, height: 3, padding: { horizontal: 6 } }),
    HStack({ spacing: 0, maxWidth: "infinity" }, STAGES.flatMap((_, k) => [k ? Spacer({ minLength: 0 }) : null, Circle({ fill: k <= i.st ? ACCENT : { color: INK, opacity: 0.25 }, width: k === i.st ? 16 : 10, height: k === i.st ? 16 : 10 })]))),
  second(nextLine(i), 13));
const month = (i, w) => {
  const data = Array.from({ length: 30 }, (_, k) => i.days.includes(i.today - 29 + k) ? 1 : 0);
  return VStack({ align: "leading", spacing: 6, maxWidth: "infinity" }, second("30 วันล่าสุด · พ่นน้ำ " + data.filter(v => v).length + " วัน", 13),
    Dots({ data, columns: 10, gap: 0.3, color: WATER, today: 29, width: w, height: w * 0.31, label: "วันที่พ่นน้ำ 30 วัน" }));
};

widget = {
  layout: 2,
  initialState: { moss: null, mist: [] },
  refreshMinutes: 720,
  leftOut: { small: ["lid"] },
  async load(ctx) { ctx.state.moss = adv(ctx.state.moss || fresh(ctx.now), ctx.now); },
  timeline(ctx) {
    const d = new Date(ctx.now), mid = [1, 2, 3].map(n => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime() + 1000);
    return [...Array.from({ length: 26 }, (_, k) => Math.floor(ctx.now / H + k + 1) * H + 1000), ...mid].sort((a, b) => a - b).map(at => ({ at, state: {} }));
  },
  actions: {
    spray(ctx) {
      const i = info(ctx), m = i.m;
      m.moist = Math.min(1, m.moist + PUFF); ctx.state.moss = m;
      const days = ctx.state.mist || []; if (!days.includes(i.today)) ctx.state.mist = [...days, i.today].slice(-60);
    },
    lid(ctx) { const m = info(ctx).m; m.lid = !m.lid; ctx.state.moss = m; },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const i = info(ctx), f = ctx.family, W = ctx.width, w = W - 40;
    const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: ACCENT, color: INK, design: "rounded", lineGap: 3, padding: 4, ...FULL };
    if (f === "small")
      return VStack({ ...root, spacing: 4 },
        HStack({ spacing: 8, height: 40, maxWidth: "infinity" },
          VStack({ align: "leading", spacing: 4, ...LEFT, padding: { top: 4 } }, t(WORD[i.c], 15, "semibold", { accentable: true }), second("ชื้น " + i.pct + "%", 13, { monospacedDigit: true })),
          roundSpray({ margin: { top: -4, trailing: -4 } })),
        jar(i, 78));
    if (f === "medium")
      return HStack({ ...root, spacing: 16 }, jar(i, 122),
        VStack({ align: "leading", spacing: 6, ...FULL, frameAlign: "leading" },
          second(STAGES[i.st], 15),
          t(WORD[i.c], 28, "bold", { accentable: true, minScale: 0.7 }),
          HStack({ spacing: 8 }, meter(i, W - 40 - 122 - 16 - 48), t(i.pct + "%", 13, "semibold", { width: 40, monospacedDigit: true, textAlign: "trailing", frameAlign: "trailing" })),
          Spacer({ minLength: 0 }),
          HStack({ spacing: 8, margin: { bottom: -4 } }, sprayBtn({ height: 36, maxWidth: "infinity", padding: { horizontal: 10 }, icon: null }), lidBtn(i, { height: 36 }))));
    const head = d => HStack({ spacing: 16, height: d, maxWidth: "infinity" }, jar(i, d),
      VStack({ align: "leading", spacing: 6, ...LEFT }, second(STAGES[i.st], 15), t(WORD[i.c], 28, "bold", { accentable: true, minScale: 0.7 }), second(HINT[i.c], 15, { lineLimit: 2 })));
    const buttons = HStack({ spacing: 8, maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }, sprayBtn({ maxWidth: "infinity" }), lidBtn(i, { height: 40, width: 88 }));
    if (f === "extraWide") {
      const col = (W - 40 - 32) / 2;
      return HStack({ ...root, spacing: 32 },
        VStack({ spacing: 16, width: col, maxHeight: "infinity" }, head(150), Spacer({ minLength: 0 }), buttons),
        VStack({ spacing: 16, width: col, maxHeight: "infinity", padding: { top: 4 } }, humid(i, col), stages(i), Spacer({ minLength: 0 }), month(i, col)));
    }
    const xl = f === "extraLarge";
    return VStack({ ...root, spacing: 16 }, head(xl ? 180 : 132), humid(i, w, xl), stages(i),
      xl ? month(i, w) : null, Spacer({ minLength: 0 }), buttons);
  },
};
