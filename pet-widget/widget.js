// สัตว์จิ๋ว Luthonia: ฟักออกมาสุ่ม 1 ใน 8 ตัว และสุ่มธาตุ · หิว เบื่อ เลอะ ตามเวลา · โตตามจำนวนวันที่ดูแล
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, { hidden, ...o } = {}) => Button({ action, args, hidden }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, { hidden, ...o } = {}) => Button({ action, args, hidden }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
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

// ตัวละครจาก Luthonia (NEWPET_HD3 "CH:*"): p = สี, r = แถวพิกเซลต่อกัน, 1 ตัวอักษรต่อ 1 จุด ("." โปร่งใส)
const CODE = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const PETS = [
  { n: "หมาชิบะ", w: 25, p: "44190c e2893b d8601e f6e6c4 f2cea2 e79f5c f7e6c4 ffffff 0b0605 f08a8a f4a8a0 6e3228 f6e6c3 f1cea1 edaf80 1a1d1a d37326 b76817 ffbf6d e38840 372017 b7401a 27283c e98e42 f4994c cb7322 ecd5ba fff6cd",
    r: "......000......000............01110....02220...........01310....02420..........0133310000244420.........0133111111244420..........01121111111200..........012111111115520..........011161111556520.........01111111555555520........01117815555578520........02118855555588520.........09a33338833339a0..........03333b33b33300...........0c4444bb444c0..000.....000deee444eeed0001110...0f55551ggg1122222f16110.055555533333322222266610.0f55555333333222222f61100fhh555333333342222hh110.0fijf553333333422fgij00..0fjgk553333333422fg2g0....0ffk5533333334222f20......0fhj134444444llllk0.......0mji1444444lllllk0........0fmmnononpmmf000.........0kqqqk00fqrqk0...........0fkkk0..0kkk0.............0000....000........." },
  { n: "ลูกไก่", w: 22, p: "44190c 3a240e 7e3e25 e5715f e5aa7f cc5242 af7a3e edc263 e3a04c f4d570 f5d467 d68a41 f4d167 f5cc62 f0d064 f0b858 ffffff 0b0605 f8da80 1a1d1a fbdb7f fad059 ef840a f8dc34 fff2b0 d37900 fef989 ffd051 ff9924 372017 f7f20f 27283c ffd561 ffe06b e2ba41 f48915 ffaa28",
    r: ".........00.00................0110210..............013323310.............013435510.............012352200............06725278610..........049a9bccdc810........0179aaaaacadb0........08997aaa62ce810......01fgh2aceghccf20.....018fhh688ehhcafb10....01bd999b59eaci8b10.....01bf9acf9ccc8610......0018999caec861100....0jkkkklmmmllnnnnnj0..0kkkkkkoooooonnnnnn0..0jkkkkkoooooonnnnnnj00jppkkkoooooooqnnnnpp00jrsjkkoooooooqnnjmrs00jsmtkkoooooooqnnjmnm0.0jjtkkoooooooqnnnjn0...0jpsloqqqqqqquuuut0....0vsrlqqqqqquuuuut0.....0jvvwxwxwyvvj000......0tzzzt00jzAzt0........0jttt0..0ttt0..........0000....000......" },
  { n: "กระต่าย", w: 22, p: "44190c 373531 272620 f4e8e1 faf3f0 f1ece9 efcac6 f6efe9 e4dad9 e59493 dfaeaa d4c9cc d37e7f f6d7d7 b2a5af 574d4d ffffff 0b0605 1a1d1a f6f3f3 f4efef e4dadb e3d9da f4f4f4 c8cfcc ebebeb f4eff5 372017 d3c3c6 27283c faf5f7 dcdad7 e9dfe6 fefff9",
    r: "......00......00...........0110....0120.........023410..014310........0536320.0766820.......0799ab0083c9420.......0b999b008dc9820.......02399b108d9610.........0b99eebb69d0..........0f8737734be0.........01b77777777b10........033777777775b20.......057bb77775e7e20......0e77gh7777fgh8e0......0533hh46677hh3b20.....056d4776a3756db20.....0b3d777cea33d6e20......0b8437447388e20......021fe847478e12f00....0ijjjjklllkkmmmmmi0..0jjjjjjnnnnnnmmmmmm0..0ijjjjjnnnnnnmmmmmmi00ioojjjnnnnnnnpmmmmoo00igqijjnnnnnnnpmmilgq00iqlrjjnnnnnnnpmmilml0.0iirjjnnnnnnnpmmmim0...0ioqknpppppppssssr0....0tqgkppppppsssssr0.....0ittuguguvtti000......0rwwwr00iwxwr0........0irrr0..0rrr0..........0000....000......" },
  { n: "แมวส้ม", w: 26, p: "44190c a25b30 594d1b 874f26 44270f d38548 ebaa5c 572f15 463c1c f3c27c e38e88 bd6e42 ffffff 0b0605 72523c f5ebdf 37250f 3c1b0c 1a1d1a efab68 ec9646 dc8031 e86c23 fff0dc c07522 ffd7b5 ffcc78 ec954b 372017 d04615 27283c f29b4d fda657 d4802d f4dfd2 ffffe5",
    r: ".....00.......000............00120.....02340..........02156700000865380.........029a667844469a970.........089a551656195a640.........029a565656566a640.........02566656566666b40.........02666666666666570.........0366cd6666ecd66b20.000....07b5dd6999fdd5170.02230..0g5669fffbffff665g0b66650.0g669fffbaaff6965h79966b0..0459fffffffff6b4e6665340...0hb5fffffff514e0555300....08e87eeeeeh880g0h65b0....0ijjjjklllkkmmmmmi6650...0jjjjjjnnnnnnmmmmmm6550...0ijjjjjnnnnnnmmmmmmi6b0..0ioojjjnnnnnnnpmmmmoo510..0iqrijjnnnnnnnpmmilqrbh0..0irlsjjnnnnnnnpmmilml70....0iisjjnnnnnnnpmmmim40......0iorknppppppptttts0........0urqkppppppttttts0.........0iuuvwvwvxuui000..........0syyys00iyzys0............0isss0..0sss0..............0000....000.........." },
  { n: "แพนด้า", w: 22, p: "44190c 2a2a34 19191f f5f5f2 e5e6db f6f6f2 3c3a4a ffffff 080608 2a2a35 f08a8a f4a8a0 5a3232 f07d7d d2d6c4 eb6874 1a1d1a f4f4f4 000911 ebebeb 646067 2a293a 1a1420 372017 0b0b0e 27283c 302f3c 3b3a46 12141c 1f192b 343a3e",
    r: ".....00.........00........0110.......0220......01111000000022220.....01111333333422220......013343333333420.......034333333335540.......033333333555540......03366633555666540.....03367835555678540.....04368855555688540......045555599555540.......0ab555c55c554ab0......0ab4445cc4444ab0.....000deee444eeeef00....0g444444444444444g0..0644444hhhhhh4444420..0g66666hhhhhh222222g00gii666hhhhhhhj2222ii00gklg66hhhhhhhj22gmkl00glmn66hhhhhhhj22gm2m0.0ggn66hhhhhhhj222g20...0gil1hjjjjjjjoooon0....0plk1jjjjjjooooon0.....0gppqrqrqsppg000......0ntttn00gtutn0........0gnnn0..0nnn0..........0000....000......" },
  { n: "กบน้อย", w: 22, p: "44190c 243117 aed571 beda80 94ca66 8ec55e ced3b6 a8c36d 6a994d 83bc59 ffffff 0b0605 4f5e35 d0c97a e6e385 d8e77f eae488 1a1d1a 89c36f 70b853 60a23f 56a243 e8f0a0 449730 d4ea7e aaee86 70b759 372017 418738 27283c 76bd5b 81c865 58a23b 65a74a 7ac85d",
    r: "......000....000...........01110..01110.........01234100122510.......0136278882626910......015abc55542ab810......014bb745554bb810.....0c845448499545880.....0c7d59c88815577710....0c54593eeee5555510....01549feeeeee795910.....0c83geeeeegg88c0......0111deeeggdc1cc00....0hiiiijkkkjjlllllh0..0iiiiiimmmmmmllllll0..0hiiiiimmmmmmllllllh00hnniiimmmmmmmollllnn00hpqhiimmmmmmmollhkpq00hqkriimmmmmmmollhklk0.0hhriimmmmmmmolllhl0...0hnqjmooooooossssr0....0tqpjoooooosssssr0.....0httuvuvuwtth000......0rxxxr00hxyxr0........0hrrr0..0rrr0..........0000....000......" },
  { n: "หมูน้อย", w: 25, p: "44190c f4a5b3 ef83a0 f78fa5 f8c8ce ffffff 0b0605 f78ea4 f08a8a f4a8a0 963c50 f46b93 ef839f ea618f ea6191 6e3228 1a1d1a e4909f ffd4dc c88590 ffadc3 ffdce6 f4a5b9 372017 eb6191 27283c faabbb ffb6c5 dc909b dd7992 f29aa5",
    r: ".....0............0..........010..........020.........01100000000.0220.........0131111111202320..........01121111111200..........012111111114420.........01211111114444420........01111111444444420........01115614444456420........02116647774466420.........089447a77a444890.........022444bbb444220..........0cc224444422cc0.........000dee22ff2eedd00.00....0g44441hhh1122222g0220..0444444iiiiii2222220020..0g44444iiiiii222222g20200gjj444iiiiiiik2222jj0.0.0glmg44iiiiiiik22ghlm0...0gmhn44iiiiiiik22gh2h0....0ggn44iiiiiiik222g20......0gjm1ikkkkkkkoooon0.......0pml1kkkkkkooooon0........0gppqrqrqsppg000.........0ntttn00gtutn0...........0gnnn0..0nnn0.............0000....000........." },
  { n: "เพนกวิน", w: 22, p: "44190c 191d1d 29252d 404b88 4d5c9b 2a2f55 4d598c 2e3569 3a447f f6f2f4 8589aa f5efea ffffff 0b0605 e2cbc1 de9b4e f2e9de 564b36 1a1d1a 516eb7 4152a0 323c8b 364484 eaeeff 16317c cdd6ff 7c88d2 4251a5 372017 2b3669 27283c 4857a7 5362b1 2a3c87 f48b33 ffac46",
    r: ".........00000...............00122210.............02344443500..........0244644444710.........0836444438370........05399644a998820.......0699b966bbb6370......016bcdbb9ecdb850......016bddeffeddb850......0149ggfffgbee850......018a9gbeegb98820......02h5a99b9bga22h20....0ijjjjklllkkmmmmmi0..0jjjjjjnnnnnnmmmmmm0..0ijjjjjnnnnnnmmmmmmi00ioojjjnnnnnnnpmmmmoo00iqrijjnnnnnnnpmmilqr00irlsjjnnnnnnnpmmilml0.0iisjjnnnnnnnpmmmim0...0iorknppppppptttts0....0urqkppppppttttts0.....0iuuvwvwvxuui000......0syyys00iyzys0........0isss0..0sss0..........0000....000......" }];
// ธาตุ 6 อย่างของ Luthonia · สีจากสีไข่ในเกม (EGG_COL)
const ELS = [{ n: "ไฟ", icon: "fire", c: "#FF8A3D" }, { n: "น้ำแข็ง", icon: "snowflake", c: "#8AC8F0" }, { n: "ไม้", icon: "leaf", c: "#8DE07A" },
  { n: "ดิน", icon: "mountains", c: "#D0A06A" }, { n: "สายฟ้า", icon: "lightning", c: "#FFE14A" }, { n: "น้ำ", icon: "waves", c: "#6FD0FF" }];
const sprite = (pet, cell, o = {}) => { const pal = pet.p.split(" "), h = pet.r.length / pet.w;
  return Dots({ data: [...pet.r].map(c => (c === "." ? null : "#" + pal[CODE.indexOf(c)])), columns: pet.w, gap: 0, shape: "square", empty: "clear", width: pet.w * cell, height: h * cell, ...o }); };

const MIN = 60000, HOUR = 3600000, STAGES = ["ลูกน้อย", "วัยซน", "โตแล้ว"], GROW = [0, 3, 7], SCALE = [0.72, 0.86, 1];
const NEEDS = [
  { k: "food", label: "อิ่ม", low: "หิว", icon: "bowl-food", act: "feed", verb: "ให้ข้าว", rate: 3 * HOUR, cd: 60 * MIN, yum: "อร่อย!", full: "อิ่มแล้ว" },
  { k: "fun", label: "สนุก", low: "เบื่อ", icon: "tennis-ball", act: "play", verb: "เล่น", rate: 4 * HOUR, cd: 30 * MIN, yum: "เย้!", full: "พอก่อน!" },
  { k: "clean", label: "สะอาด", low: "เลอะ", icon: "drop", act: "wash", verb: "อาบน้ำ", rate: 6 * HOUR, cd: 120 * MIN, yum: "หอมจัง!", full: "หอมแล้ว!" }];
const NAMES = ["โมจิ", "ข้าวปั้น", "ถั่วแดง", "ทองหยอด", "มะปราง", "ลูกชุบ", "บัวลอย", "ส้มจี๊ด", "ขนมปัง", "เมฆ"];
const BADGE = { sleep: "moon-stars", happy: "heart", hungry: "bowl-food", sulk: "tennis-ball", dirty: "drop" };
const raw = (ctx, n) => { const s = ctx.state; return Math.max(0, Math.min(4, (s.lv[n.k] ?? 3) - (ctx.now - (s.at[n.k] || ctx.now)) / n.rate)); };
const lvl = (ctx, n) => Math.ceil(raw(ctx, n));   // whole steps, so the picture changes only at timeline entries
const hatch = ctx => { const s = ctx.state;
  if (!s.born) { s.born = ctx.now; s.at = { food: ctx.now, fun: ctx.now, clean: ctx.now }; s.lv = { food: 2, fun: 2, clean: 3 }; }
  if (s.sp == null) { s.sp = Math.floor(Math.random() * PETS.length); s.el = Math.floor(Math.random() * ELS.length); }
  if (s.nm == null) s.nm = Math.floor(Math.random() * NAMES.length); };   // ตั้งชื่อให้เองตอนฟัก   // ฟักแล้วได้ตัวและธาตุแบบสุ่ม
const stageOf = s => { const n = Object.keys(s.days).length; return n >= GROW[2] ? 2 : n >= GROW[1] ? 1 : 0; };
const hourOf = ctx => Number(formatOf("en-US", { timeZone: ctx.timeZone, hour: "numeric", hourCycle: "h23" }).format(new Date(ctx.now)));
const say = (ctx, w) => { ctx.state.say = w; ctx.state.sayAt = ctx.now; };
// คูลดาวน์: กดแล้วปุ่มนั้นพักตาม cd · ระหว่างพักปุ่มจางและมีเวลานับถอยหลัง
const readyAt = (s, n) => (s.last?.[n.k] || 0) + n.cd;
const care = (ctx, n) => { hatch(ctx); const s = ctx.state, c = raw(ctx, n);
  if (ctx.now < readyAt(s, n)) return say(ctx, "รอแป๊บ!");
  if (c > 3.5) return say(ctx, n.full);
  if (n.k === "fun") { const f = raw(ctx, NEEDS[0]); if (f < 0.5) return say(ctx, "หิวข้าว!"); s.lv.food = Math.max(0, f - 0.25); s.at.food = ctx.now; s.hop = s.hop ? 0 : 1; }
  s.lv[n.k] = Math.min(4, c + 1.5); s.at[n.k] = ctx.now;
  const d = dayOf(ctx.now, ctx.timeZone); s.days[d] = (s.days[d] || 0) + 1;
  const keys = Object.keys(s.days).map(Number).sort((a, b) => a - b); if (keys.length > 90) delete s.days[keys[0]];
  s.last = { ...(s.last || {}), [n.k]: ctx.now };
  say(ctx, n.yum); };

widget = {
  layout: 2,
  initialState: { born: 0, lv: { food: 2, fun: 2, clean: 3 }, at: {}, days: {}, say: "", sayAt: 0, hop: 0, sp: null, el: null, nm: null, last: {}, arm: 0 },
  refreshMinutes: 360,
  async load(ctx) { hatch(ctx); },
  timeline(ctx) { const s = ctx.state, out = [], d = new Date(ctx.now), day = (n, h) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, h).getTime() + 1000;
    for (const n of NEEDS) for (let k = 0; k < 4; k++) out.push((s.at[n.k] || ctx.now) + ((s.lv[n.k] ?? 3) - k) * n.rate + 1000);
    for (const n of NEEDS) out.push(readyAt(s, n) + 1000);
    out.push(s.sayAt + 61000, day(0, 7), day(0, 22), day(1, 0), day(1, 7), day(1, 22), day(2, 0), day(2, 7));
    return [...new Set(out)].filter(at => at > ctx.now).sort((a, b) => a - b).slice(0, 40).map(at => ({ at, state: { hop: 0 } })); },
  relevantNow(ctx) { const hr = hourOf(ctx); return hr >= 7 && hr < 22 && NEEDS.some(n => lvl(ctx, n) < 2); },
  actions: {
    feed(ctx) { care(ctx, NEEDS[0]); },
    play(ctx) { care(ctx, NEEDS[1]); },
    wash(ctx) { care(ctx, NEEDS[2]); },
    newEgg(ctx) { hatch(ctx); const s = ctx.state;   // ฟักไข่ใบใหม่: แตะ 2 ครั้งภายใน 1 นาที กันกดพลาด
      if (!(s.arm > ctx.now)) { s.arm = ctx.now + 60000; return say(ctx, "ฟักใหม่?"); }
      Object.assign(s, { born: 0, lv: { food: 2, fun: 2, clean: 3 }, at: {}, days: {}, hop: 0, sp: null, el: null, nm: null, last: {}, arm: 0 });
      hatch(ctx); say(ctx, "ฟักแล้ว!"); },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) { const W = ctx.width, H = ctx.height, f = ctx.family, s = ctx.state, hr = hourOf(ctx), night = hr >= 22 || hr < 7;
    const PET = PETS[s.sp ?? 0], EL = ELS[s.el ?? 0], AC = P(EL.c, EL.c), NM = NAMES[s.nm ?? 0];
    const lv = NEEDS.map(n => lvl(ctx, n)), low = lv.indexOf(Math.min(...lv)), fresh = s.say && ctx.now - s.sayAt < 60000;
    const mood = night && !fresh ? "sleep" : lv[low] >= 3 ? "happy" : lv[low] >= 2 ? "fine" : ["hungry", "sulk", "dirty"][low];
    const word = fresh ? s.say : { sleep: "หลับปุ๋ย", happy: "สุขใจ", fine: "สบายดี", hungry: "หิวแล้ว", sulk: "เบื่อจัง", dirty: "ตัวเลอะ" }[mood];
    const st = stageOf(s), cared = Object.keys(s.days).length, today = dayOf(ctx.now, ctx.timeZone), age = today - dayOf(s.born || ctx.now, ctx.timeZone) + 1;
    const clock = ms => formatOf(ctx.locale, { hour: "numeric", minute: "2-digit", hour12: ctx.units.hours === 12, timeZone: ctx.timeZone }).format(new Date(ms));
    const root = { ...base, tint: AC, design: "rounded" }, w = W - 40, h = H - 40;
    const petIn = (pw, ph) => { const cell = Math.min(pw / PET.w, ph / (PET.r.length / PET.w)) * SCALE[st];
      return ZStack({ align: "bottom", width: pw, height: ph }, sprite(PET, cell, { opacity: mood === "sleep" ? 0.55 : 1, offset: { x: 0, y: s.hop ? -2 * cell : 0 } })); };
    const armed = s.arm > ctx.now, egg = (o = {}) => Button({ action: "newEgg", style: "plain" }, Icon(armed ? "egg-crack" : "egg", { label: armed ? "แตะอีกครั้งเพื่อฟักไข่ใบใหม่" : "ฟักไข่ใบใหม่", font: 17, style: armed ? "fill" : "bold", color: armed ? AC : { color: INK, opacity: 0.7 }, width: 32, height: 32, frameAlign: "trailing", ...o }));
    const badge = () => BADGE[mood] ? Icon(BADGE[mood], { font: 17, style: "fill", color: AC, label: word }) : null;
    const bar = (v, bw, bh = 8) => ZStack({ align: "leading", width: bw, height: bh }, Capsule({ fill: { color: INK, opacity: 0.18 }, width: bw, height: bh }), Capsule({ fill: AC, width: Math.max(bh, bw * v / 4), height: bh, hidden: v <= 0 }));
    const cool = n => ctx.now < readyAt(s, n), wait = (n, font, o = {}) => Text({ timerInterval: [s.last[n.k], readyAt(s, n)], countsDown: true, font, color: { color: INK, opacity: 0.7 }, monospacedDigit: true, fixedSize: true, ...o });
    const name = (i, font) => HStack({ spacing: 4 }, t(lv[i] < 2 ? NEEDS[i].low : NEEDS[i].label, font, "semibold"), lv[i] < 2 ? Icon("warning-circle", { font: 13, style: "fill", color: AC, label: "ต้องดูแล" }) : null, f === "medium" && cool(NEEDS[i]) ? wait(NEEDS[i], font) : null);
    const key = (n, d) => Button({ action: n.act, style: "plain", hidden: cool(n) }, Icon(n.icon, { label: n.verb, font: 17, width: d, height: d, clip: "circle", ...(n.k === "food" ? { style: "fill", color: GROUND, background: INK } : { style: "bold", color: INK, border: { color: { color: INK, opacity: 0.25 }, width: 1 } }) }));
    const soon = NEEDS.map((n, i) => ({ n, at: (s.at[n.k] || ctx.now) + ((s.lv[n.k] ?? 3) - 1) * n.rate })).filter(x => x.at > ctx.now).sort((a, b) => a.at - b.at)[0];
    const next = soon ? "อยาก" + soon.n.verb + " " + clock(soon.at) : "รอให้ดูแลอยู่";
    const elTag = (font, text) => HStack({ spacing: 4, height: 20 }, Icon(EL.icon, { font: 17, style: "fill", color: AC, label: "ธาตุ" + EL.n }), second(text, font));
    if (f === "small") { const ph = h + 4 - 32 - 6 - 8 - 36, need = [...NEEDS].sort((a, b) => lv[NEEDS.indexOf(a)] - lv[NEEDS.indexOf(b)]).find(n => !cool(n)) || NEEDS[low];
      const vbar = (i, bh) => VStack({ spacing: 4, width: 20 }, ZStack({ align: "bottom", width: 6, height: bh, clip: "capsule" }, Rectangle({ fill: { color: INK, opacity: 0.18 } }), Rectangle({ fill: AC, height: bh * lv[i] / 4 })), Icon(NEEDS[i].icon, { font: 17, color: i === low ? AC : INK, style: "fill", label: NEEDS[i].label }));
      return VStack({ ...root, spacing: 6 },
        HStack({ maxWidth: "infinity", height: 32, spacing: 4 }, t(word, 20, "bold", { ...LEFT, minScale: 0.7 }), egg({ frameAlign: "trailing", layoutPriority: 1 })),
        HStack({ spacing: 4, height: ph, maxWidth: "infinity" }, petIn(w - 3 * 20 - 12, ph), NEEDS.map((n, i) => vbar(i, ph - 24))),
        cool(need) ? HStack({ spacing: 6, height: 36, maxWidth: "infinity", margin: { horizontal: -4, bottom: -4, top: 2 } }, Icon("timer", { font: 17, color: AC, label: "พัก" }), wait(need, 15))
          : main(need.verb, need.act, undefined, { icon: need.icon, height: 36, maxWidth: "infinity", margin: { horizontal: -4, bottom: -4, top: 2 } })); }
    if (f === "medium") { const rw = 150, d = 36;
      return HStack({ ...root, spacing: 12 },
        VStack({ align: "leading", spacing: 6, ...FULL, frameAlign: "topLeading" }, HStack({ spacing: 6, height: 24 }, t(word, 20, "semibold"), badge()), HStack({ height: 32, maxWidth: "infinity" }, elTag(15, NM), Spacer({ minLength: 4 }), egg({ layoutPriority: 1 })), petIn(w - rw - 12, h - 24 - 32 - 12)),
        VStack({ spacing: (h - 3 * d) / 2, width: rw + 4, margin: { trailing: -4 } },
          NEEDS.map((n, i) => HStack({ spacing: 10, height: d }, key(n, d), VStack({ align: "leading", spacing: 4, ...LEFT }, name(i, 13), bar(lv[i], rw + 4 - d - 10))))));
    }
    const hero = (cw, top) => { const win = Math.min(top, Math.round(cw * 0.5));
      return HStack({ spacing: 16, height: top, maxWidth: "infinity" },
        ZStack({ width: win, height: win }, Circle({ fill: WELL, width: win, height: win }), petIn(win * 0.66, win * 0.7)),
        VStack({ align: "leading", spacing: 6, ...LEFT }, HStack({ height: 32, maxWidth: "infinity" }, elTag(15, NM), Spacer({ minLength: 4 }), egg({ layoutPriority: 1 })), HStack({ spacing: 6 }, t(word, 28, "bold", { accentable: true, lineLimit: 1, minScale: 0.7 }), badge()), second(PET.n + " · " + STAGES[st]), second("ธาตุ" + EL.n + " · วันที่ " + age), f === "extraLarge" ? second(next, 15, { lineLimit: 2 }) : null)); };
    const rows = cw => VStack({ spacing: 8, margin: { horizontal: -4 } }, NEEDS.map((n, i) => HStack({ spacing: 12, height: 44, maxWidth: "infinity" },
      tile(n.icon, { style: "duotone", fill: AC, color: INK }), VStack({ align: "leading", spacing: 6, ...LEFT }, name(i, 15), bar(lv[i], cw + 8 - 36 - 12 - 96 - 12)),
      cool(n) ? HStack({ spacing: 4, width: 96, height: 32 }, Icon("timer", { font: 17, color: AC, label: "พัก" }), wait(n, 15)) : quiet(n.verb, n.act, undefined, { width: 96 }))));
    const history = (cw, hb) => { const cols = 14, cell = cw / cols, n = cols * Math.max(1, Math.floor((hb - 24 - 8 - 8 - 20) / cell)), born = dayOf(s.born || ctx.now, ctx.timeZone);
      const data = Array.from({ length: n }, (_, i) => { const d = today - n + 1 + i; return d < born ? null : s.days[d] ? Math.min(1, 0.4 + s.days[d] * 0.2) : 0; });
      return VStack({ align: "leading", spacing: 8, ...LEFT, height: hb },
        t("ดูแลมาแล้ว " + cared + " วัน", 17, "semibold"),
        Dots({ data, columns: cols, gap: 0.3, color: AC, today: n - 1, width: cw, height: n / cols * cell }),
        HStack({ spacing: 12 }, STAGES.map((x, i) => t(i ? x + " " + GROW[i] + " วัน" : x, 13, i === st ? "bold" : "regular", { color: i === st ? AC : { color: INK, opacity: 0.6 } }))),
        Spacer({ minLength: 0 })); };
    if (f === "extraWide") { const cw = (w - 32) / 2, top = h - 16 - 148;
      return HStack({ ...root, spacing: 32 }, VStack({ spacing: 16, width: cw }, hero(cw, top), rows(cw)), history(cw, h)); }
    const top = f === "extraLarge" ? 170 : h - 16 - 148;
    return VStack({ ...root, spacing: 16 }, hero(w, top), rows(w), f === "extraLarge" ? history(w, h - top - 148 - 32) : null);
  },
};
