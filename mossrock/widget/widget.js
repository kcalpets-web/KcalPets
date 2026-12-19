// มอสบนหิน (วิดเจ็ต): มอสบนหินในโหลปิดฝา · ความชื้นลดตามเวลา (ปิดฝาช้า เปิดฝาเร็ว) · พ่นน้ำเพิ่มความชื้น
// ชื้น 35–95% มอสโต · แห้งจัด 24 ชม. มอสหลับ (ไม่ตาย) · ชื้นพอ 12 ชม. ตื่น · ตัวเลขเดียวกับเกม mossrock/src/sim.js v0.2
// v0.2: ปิดฝาชื้นเกิน 75% สะสม 30 ชม. → ราขาว (เขี่ยออก / เปิดฝาระบาย) · เหี่ยวนาน → ปื้นเหลือง (เล็ม) · โหลวางห่างหน้าต่าง 1 ม. (ไม่โดนแดด)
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
const STALE_M = 0.75, STALE_H = 30, MOLD_UP = 24, MOLD_DRY = 0.6, MOLD_FADE = 8, MOLD_SLOW = 0.5, BURN_WILT = 48, PATCH_SLOW = 0.4, TRIM_COST = 1.5;
const fresh = now => ({ t: now, moist: 0.7, lid: true, g: 0, dryH: 0, dormant: false, wake: 0 });
const stepM = (r, dt) => {
  r.moist = Math.max(0, r.moist - (r.lid ? DRY_CLOSED : DRY_OPEN) * dt);
  const m = r.moist;
  r.stale = r.lid && m > STALE_M ? (r.stale || 0) + dt : r.lid ? Math.max(0, (r.stale || 0) - dt) : 0;
  if (r.stale >= STALE_H) r.mold = Math.min(1, (r.mold || 0) + dt / MOLD_UP); else if (!r.lid && m < MOLD_DRY) r.mold = Math.max(0, (r.mold || 0) - dt / MOLD_FADE);
  if (m >= DRY && m < THIRSTY && !r.dormant) r.patch = Math.min(1, (r.patch || 0) + dt / BURN_WILT);
  if (m < DRY) { r.dryH += dt; if (r.dryH >= DORMANT_AFTER && !r.dormant) { r.dormant = true; r.wake = WAKE; } } else if (m >= THIRSTY) r.dryH = 0;
  if (r.dormant) { if (m >= OK) { r.wake -= dt; if (r.wake <= 0) { r.dormant = false; r.wake = 0; } } return; }
  if (m >= OK && m <= SOGGY) r.g += dt / 24 * RATE * (1 - MOLD_SLOW * Math.min(1, (r.mold || 0) * 2)) * (1 - PATCH_SLOW * (r.patch || 0));
};
const adv = (m, now) => { const r = { ...m }; let left = Math.min(Math.max(0, (now - r.t) / H), 60 * 24); while (left > 0) { const d = Math.min(1, left); stepM(r, d); left -= d; } r.t = now; return r; };
const condOf = r => r.dormant ? (r.moist >= OK ? "waking" : "dormant") : r.moist > SOGGY ? "soggy" : r.moist < THIRSTY ? "wilt" : r.moist < OK ? "thirsty" : "fresh";
const WORD = { fresh: "สดชื่น", thirsty: "เริ่มหิวน้ำ", wilt: "เริ่มเหี่ยว", dormant: "หลับอยู่", waking: "กำลังตื่น", soggy: "แฉะเกินไป" };
const HINT = { fresh: "ชื้นพอดี มอสกำลังโต", thirsty: "ใกล้แห้งแล้ว พ่นน้ำได้", wilt: "แห้งแล้ว พ่นน้ำเลย", dormant: "แห้งนานจนหลับ พ่นน้ำปลุก", waking: "ชื้นพอแล้ว รอตื่น", soggy: "น้ำมากไป เปิดฝาระบาย" };
const CARE_WORD = { mold: "มีราขาว", patch: "มีปื้นเหลือง" }, CARE_HINT = { mold: "เขี่ยราออก แล้วเปิดฝาระบาย", patch: "เล็มออก มอสจะแผ่มาแทน" };
const info = ctx => {
  const m = adv(ctx.state.moss || fresh(ctx.now), ctx.now), c = condOf(m);
  let st = 0; STEPS.forEach((d, k) => { if (m.g >= d) st = k; });
  const care = m.mold > 0.1 ? "mold" : m.patch > 0.1 ? "patch" : null;
  return { m, c, st, care, word: care ? CARE_WORD[care] : WORD[c], hint: care ? CARE_HINT[care] : HINT[c], pct: Math.round(m.moist * 100), today: dayOf(ctx.now, ctx.timeZone), days: ctx.state.mist || [] };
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

// ภาพ: ภาพถ่ายจากตัววาดสมจริงของเกม (mossrock/tools/art/widget-art.js) · ขั้น × อาการ × ฝา/ไอน้ำ
const ART = "https://kcalpets-web.github.io/KcalPets/mossrock/art/w2/";   // พื้นใส ไม่มีโต๊ะ
const artOf = i => {
  if (i.care === "mold") return ART + "m-" + i.st + "-mold-" + (i.m.lid ? "c2" : "o0") + ".png";
  if (i.care === "patch" && (i.c === "fresh" || i.c === "soggy")) return ART + "m-" + i.st + "-patch-" + (i.m.lid ? "c0" : "o0") + ".png";
  const look = i.c === "waking" ? "wilt" : i.c, fog = i.c === "soggy" ? 2 : i.c === "fresh" ? (i.m.moist > 0.75 ? 2 : i.m.moist > 0.45 ? 1 : 0) : 0;
  return ART + "m-" + i.st + "-" + look + "-" + (i.m.lid ? "c" + fog : "o0") + ".png";
};
const photo = (i, w, h, o = {}) => Image(artOf(i), { mode: "fit", width: w, height: h, media: true, label: "โหลมอส " + STAGES[i.st] + ", " + i.word + ", ฝา" + (i.m.lid ? "ปิด" : "เปิด"), ...o });

// ส่วนประกอบ
const pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
const sprayBtn = (o = {}) => Button({ action: "spray" }, pill("พ่นน้ำ", GROUND, { icon: "drop", height: 40, padding: { horizontal: 16 }, background: INK, ...o }));
const lidBtn = (i, o = {}) => Button({ action: "lid" }, pill(i.m.lid ? "เปิดฝา" : "ปิดฝา", INK, { height: 32, width: 76, border: { color: { color: INK, opacity: 0.25 }, width: 1 }, ...o }));
const careBtn = (i, o = {}) => Button({ action: i.care === "patch" ? "trim" : "clean", hidden: !i.care }, pill(i.care === "patch" ? "เล็ม" : "เขี่ยรา", INK, { height: 32, width: 76, border: { color: { color: INK, opacity: 0.25 }, width: 1 }, ...o }));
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
  leftOut: { small: ["lid", "clean", "trim"], medium: ["clean"] },   // กลาง: ปุ่มเขี่ยราขึ้นแทนปุ่มฝาเมื่อมีรา (และราหายเองเมื่อเปิดฝาระบาย)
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
    clean(ctx) { const m = info(ctx).m; m.mold = 0; ctx.state.moss = m; },
    trim(ctx) { const m = info(ctx).m; if (!(m.patch > 0.05)) return; m.g = Math.max(0, m.g - TRIM_COST * m.patch); m.patch = 0; ctx.state.moss = m; },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const i = info(ctx), f = ctx.family, W = ctx.width, w = W - 40;
    const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: ACCENT, color: INK, design: "rounded", lineGap: 3, padding: 4, ...FULL };
    if (f === "small")
      return ZStack({ ...root, fullBleed: true, padding: 0, align: "bottomTrailing" }, photo(i, 104, 104, { margin: { trailing: -2, bottom: -2 } }),
        HStack({ align: "top", spacing: 8, ...FULL, frameAlign: "topLeading", padding: { top: 20, leading: 20, trailing: 16 } },
          VStack({ align: "leading", spacing: 4, ...LEFT, padding: { top: 4 } }, t(i.word, 15, "semibold", { accentable: true }), second("ชื้น " + i.pct + "%", 13, { monospacedDigit: true })),
          roundSpray({ margin: { top: -4 } })));
    if (f === "medium")
      return HStack({ ...root, fullBleed: true, padding: 0, spacing: 0 }, photo(i, ctx.height, ctx.height),
        VStack({ align: "leading", spacing: 6, ...FULL, frameAlign: "leading", padding: { top: 20, leading: 16, trailing: 20, bottom: 16 } },
          second(STAGES[i.st], 15),
          t(i.word, 28, "bold", { accentable: true, minScale: 0.7 }),
          HStack({ spacing: 8 }, meter(i, W - ctx.height - 36 - 48), t(i.pct + "%", 13, "semibold", { width: 40, monospacedDigit: true, textAlign: "trailing", frameAlign: "trailing" })),
          Spacer({ minLength: 0 }),
          HStack({ spacing: 8 }, sprayBtn({ height: 36, maxWidth: "infinity", padding: { horizontal: 10 }, icon: null }), (i.care ? careBtn(i, { height: 36 }) : lidBtn(i, { height: 36 })))));
    const head = d => HStack({ spacing: 16, height: d, maxWidth: "infinity" }, photo(i, d, d, { margin: { leading: -8 } }),
      VStack({ align: "leading", spacing: 6, ...LEFT }, second(STAGES[i.st], 15), t(i.word, 28, "bold", { accentable: true, minScale: 0.7 }), second(i.hint, 15, { lineLimit: 2 })));
    const buttons = HStack({ spacing: 8, maxWidth: "infinity", margin: { horizontal: -4, bottom: -4 } }, sprayBtn({ maxWidth: "infinity" }), careBtn(i, { height: 40, width: 80 }), lidBtn(i, { height: 40, width: 80 }));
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
