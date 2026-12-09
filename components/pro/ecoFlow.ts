/**
 * The data flow of the hero ecosystem, drawn on one small canvas laid over the artwork (coordinates are the artwork's own 1672×941 pixels).
 * It is a cause-and-effect chain rather than random dots:
 *   systems (cloud, database, search, servers, gears, blocks, shield) send data along their pipes → it lands on the AI platform →
 *   it is lifted into the brain → the brain fires → results go back out along the pipes to the systems (and up to the cube hub).
 * The cube hub at the top also trades data with the cloud and the database along the dashed roads, and feeds the brain.
 * Everything is time-based, runs in a single loop, and stops when the artwork is off screen.
 */
export const W = 1672;
export const H = 941;
type P = [number, number];

/** the pipes from each pad to the platform: where its light travels, colour, speed and offset (also used for the glowing pipe overlay) */
export const LINKS: { d: string; c: string; dur: number; b: number }[] = [
  { d: "M330 272 L480 340 L572 396", c: "#22c55e", dur: 3.4, b: 0 },
  { d: "M1268 268 L1108 338 L1048 388", c: "#06b6d4", dur: 3.2, b: 0.7 },
  { d: "M270 446 L352 420 L480 372", c: "#06b6d4", dur: 3.6, b: 1.4 },
  { d: "M470 652 L522 626 L588 586", c: "#22c55e", dur: 3, b: 2.1 },
  { d: "M1190 652 L1040 580", c: "#06b6d4", dur: 3.3, b: 0.4 },
  { d: "M1360 628 L1305 645", c: "#22c55e", dur: 1.8, b: 1.1 },
  { d: "M1130 388 L1330 487", c: "#06b6d4", dur: 3.4, b: 1.8 },
  { d: "M504 799 L530 826 L561 852 L600 863 L650 862 L680 845 L700 824", c: "#22c55e", dur: 3.2, b: 2.5 },
];

const parse = (d: string): P[] => {
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  const out: P[] = [];
  for (let i = 0; i < n.length; i += 2) out.push([n[i], n[i + 1]]);
  return out;
};

type Route = { pts: P[]; cum: number[]; len: number; rgb: string; kind: "link" | "top" | "topc" | "ingest" | "side"; i: number; grow: "start" | "end" };
/** a smooth curve through the points (Catmull-Rom), so light follows a bent pipe round its bend instead of cutting the corner */
function curve(pts: P[], per = 12): P[] {
  const out: P[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let k = 0; k < per; k++) {
      const t = k / per;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function route(pts: P[], hex: string, kind: Route["kind"], i = 0, grow: Route["grow"] = "end", smooth = false): Route {
  if (smooth) pts = curve(pts);
  const cum = [0];
  for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  const n = parseInt(hex.slice(1), 16);
  return { pts, cum, len: cum[cum.length - 1], rgb: `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`, kind, i, grow };
}
function at(r: Route, s: number): P {
  const t = Math.max(0, Math.min(r.len, s));
  let k = 1;
  while (k < r.cum.length - 1 && r.cum[k] < t) k++;
  const a = r.pts[k - 1];
  const b = r.pts[k];
  const u = (t - r.cum[k - 1]) / Math.max(1e-6, r.cum[k] - r.cum[k - 1]);
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
}

const LINK_ROUTES = LINKS.map((l, i) => route(parse(l.d), l.c, "link", i, "end", i === 7));
// the dashed roads that join the cube hub at the top to the cloud and the database, and the hub's feed down into the brain
const TOPL = route([[395, 228], [480, 220], [560, 205], [640, 186], [700, 158], [770, 143], [805, 150]], "#22c55e", "top", 0, "end", true);
const TOPR = route([[895, 152], [940, 143], [985, 164], [1040, 190], [1085, 210], [1130, 224], [1180, 216], [1240, 250], [1285, 262]], "#06b6d4", "top", 1, "start", true);
// the two pipes that join neighbouring pads directly: server to search, and gears to the software blocks
const SRVMAG = route([[266, 554], [300, 576], [336, 596], [372, 616]], "#06b6d4", "side", 0, "start");
const GEARBLK = route([[882, 829], [905, 848], [940, 866], [985, 879], [1035, 870], [1075, 852], [1105, 838], [1128, 820], [1146, 812]], "#22c55e", "side", 1, "start", true);

type Packet = { r: Route; dir: 1 | -1; d: number; v: number; size: number; hot: boolean };
type Ripple = { x: number; y: number; t: number; dur: number; r: number; rgb: string; flat: number; lw?: number; al?: number; fill?: number; out?: boolean };
type Mote = { x: number; y: number; vx: number; vy: number; s: number; ph: number; rgb: string };

export function startFlow(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { setActive() {}, reveal() {}, destroy() {} };
  const c2 = ctx;
  let sx = 1;
  const pipes = document.createElement("canvas");
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(2, Math.round(r.width * dpr));
    const h = Math.round((w * H) / W);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    sx = w / W;
    paintPipes();
  };
  // one glass tube along the given points: a tinted wall, a clear bore, and a bright reflection along one edge
  const tube = (g: CanvasRenderingContext2D, r: Route, pts: P[]) => {
    const line = (dx = 0, dy = 0) => {
      g.beginPath();
      pts.forEach(([x, y], k) => (k ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)));
    };
    const top = r.kind === "top" || r.kind === "topc";
    g.lineCap = "round";
    g.lineJoin = "round";
    g.strokeStyle = `rgba(${r.rgb},${top ? 0.2 : 0.14})`;
    g.lineWidth = top ? 13 : 16;
    line();
    g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.5)";
    g.lineWidth = top ? 8 : 10;
    line();
    g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.85)";
    g.lineWidth = 1.8;
    line(-2.2, -2.6);
    g.stroke();
    g.strokeStyle = `rgba(${r.rgb},0.25)`;
    g.lineWidth = 1.2;
    line(2.4, 3);
    g.stroke();
  };
  const ALL = [...LINK_ROUTES, TOPL, TOPR, SRVMAG, GEARBLK];
  /** the part of a route between two distances, with every corner that lies between them */
  const slice = (r: Route, a: number, b: number): P[] => {
    const out: P[] = [at(r, a)];
    r.pts.forEach((p, k) => {
      if (r.cum[k] > a && r.cum[k] < b) out.push(p);
    });
    out.push(at(r, b));
    return out;
  };
  const paintPipes = () => {
    pipes.width = canvas.width;
    pipes.height = canvas.height;
    const p2 = pipes.getContext("2d");
    if (!p2) return;
    p2.setTransform(sx, 0, 0, sx, 0, 0);
    ALL.forEach((r) => tube(p2, r, r.pts));
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // reveal clock: counts up from 0 while the opening animation plays, then rests at 99 (everything live)
  let rv = 99;
  const packets: Packet[] = [];
  const sparks: { x: number; y: number; vx: number; vy: number; t: number; life: number; rgb: string }[] = [];
  const ripples: Ripple[] = [];
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

  const motes: Mote[] = Array.from({ length: 34 }, (_, i) => ({
    x: rnd(120, 1560), y: rnd(80, 880), vx: rnd(-3, 4), vy: rnd(-8, -2.5), s: rnd(1.6, 4.2), ph: rnd(0, 6.28), rgb: ["52,211,153", "34,211,238", "167,243,208", "255,255,255"][i % 4],
  }));

  const spawn = (r: Route, dir: 1 | -1, hot = false) =>
    packets.push({ r, dir, d: 0, v: rnd(105, 150) * (hot ? 1.08 : 1), size: rnd(0.9, 1.2), hot });
  const ripple = (p: P, rgb: string, r = 34, flat = 0.5, dur = 1.1) => ripples.push({ x: p[0], y: p[1], t: 0, dur, r, rgb, flat });
  // waves: soft rings that spread across the floor round every object, and a stronger set from the AI platform at the centre
  const WAVE_SRC: { p: P; rgb: string; every: number }[] = [
    { p: [300, 244], rgb: "52,211,153", every: 4.4 },
    { p: [842, 196], rgb: "34,211,238", every: 4.9 },
    { p: [1358, 268], rgb: "34,211,238", every: 4.2 },
    { p: [1425, 594], rgb: "52,211,153", every: 4.7 },
    { p: [1215, 788], rgb: "34,211,238", every: 4.5 },
    { p: [800, 796], rgb: "52,211,153", every: 5 },
    { p: [430, 758], rgb: "34,211,238", every: 4.3 },
    { p: [220, 558], rgb: "52,211,153", every: 4.8 },
  ];
  const waveT = WAVE_SRC.map((w, i) => 0.6 + i * 0.55);
  let centreT = 0.4;
  const wave = (p: P, rgb: string, r: number, dur: number, lw: number, al: number, fill = 0, out = false) => ripples.push({ x: p[0], y: p[1], t: 0, dur, r, rgb, flat: 0.44, lw, al, fill, out });

  const fire = () => {
    ripples.push({ x: 820, y: 478, t: 0, dur: 1.8, r: 190, rgb: "34,211,238", flat: 0.42, out: true });
    // results go back out along two or three pipes, and sometimes up to the hub
    const outs = [...LINK_ROUTES].sort(() => Math.random() - 0.5).slice(0, 2 + (Math.random() < 0.5 ? 1 : 0));
    outs.forEach((r, k) => window.setTimeout(() => spawn(r, -1, true), k * 160));
  };

  const arrive = (p: Packet) => {
    const r = p.r;
    const head: P = p.dir === 1 ? r.pts[r.pts.length - 1] : r.pts[0];
    const col = r.rgb;
    if (r.kind === "link") {
      ripple(head, col, p.dir === 1 ? 30 : 34);
      // data landed on the AI platform: the brain takes it in and answers (no light crosses open air, only the pipes carry it)
      if (p.dir === 1) window.setTimeout(fire, 260);
    } else if (r.kind === "side") {
      ripple(head, col, 26);
    } else if (r.kind === "top") {
      ripple(head, col, 28);
      if (p.dir === 1) window.setTimeout(fire, 260);
    } else if (r.kind === "topc") {
      if (p.dir === 1) fire();
      else ripple(head, col, 26);
    } else if (r.kind === "ingest") {
      fire();
    }
  };

  let tSide = 1.6;
  let tIn = 0.4;
  let tTop = 1.2;
  let lastLink = -1;
  const step = (dt: number) => {
    if (rv < 99) {
      rv += dt;
      if (rv >= 3.6) rv = 99;
    }
    const live = rv >= 99 || rv > 3.0;
    if (live) tIn -= dt;
    if (live && tIn <= 0) {
      tIn = rnd(0.7, 1.3);
      let i = Math.floor(Math.random() * LINK_ROUTES.length);
      if (i === lastLink) i = (i + 1) % LINK_ROUTES.length;
      lastLink = i;
      spawn(LINK_ROUTES[i], 1);
    }
    if (live) {
      WAVE_SRC.forEach((w, i) => {
        waveT[i] -= dt;
        if (waveT[i] <= 0) {
          waveT[i] = w.every + rnd(-0.5, 0.5);
          wave(w.p, w.rgb, 118, 2.6, 2.4, 0.55);
          window.setTimeout(() => wave(w.p, w.rgb, 82, 2.2, 1.6, 0.35), 380);
        }
      });
      centreT -= dt;
      if (centreT <= 0) {
        centreT = 2.7;
        wave([820, 484], "20,184,166", 430, 3.2, 4.2, 0.85, 0.1, true);
        window.setTimeout(() => wave([820, 484], "34,211,238", 335, 2.8, 3, 0.65, 0, true), 420);
        window.setTimeout(() => wave([820, 484], "52,211,153", 245, 2.4, 2.4, 0.5, 0, true), 840);
      }
    }
    if (live) tSide -= dt;
    if (live && tSide <= 0) {
      tSide = rnd(1.3, 2.4);
      spawn(pick([SRVMAG, GEARBLK]), Math.random() < 0.5 ? 1 : -1);
    }
    if (live) tTop -= dt;
    if (live && tTop <= 0) {
      tTop = rnd(1.3, 2.4);
      spawn(pick([TOPL, TOPR]), Math.random() < 0.62 ? 1 : -1);
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const q = sparks[i];
      q.t += dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      if (q.t >= q.life) sparks.splice(i, 1);
    }
    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      p.d += p.v * dt;
      if (sparks.length < 90 && Math.random() < 0.5) {
        const h = at(p.r, p.dir === 1 ? p.d : p.r.len - p.d);
        sparks.push({ x: h[0], y: h[1], vx: rnd(-3, 3), vy: rnd(-3, 3), t: 0, life: rnd(0.35, 0.7), rgb: p.hot ? "255,255,255" : p.r.rgb });
      }
      if (p.d >= p.r.len) {
        packets.splice(i, 1);
        arrive(p);
      }
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].t += dt;
      if (ripples[i].t >= ripples[i].dur) ripples.splice(i, 1);
    }
    motes.forEach((m) => {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.ph += dt * 0.9;
      if (m.y < 60 || m.x < 80 || m.x > 1600) {
        m.y = rnd(700, 900);
        m.x = rnd(160, 1520);
      }
    });
  };

  const draw = () => {
    c2.setTransform(1, 0, 0, 1, 0, 0);
    c2.globalAlpha = 1;
    c2.clearRect(0, 0, canvas.width, canvas.height);
    c2.setTransform(sx, 0, 0, sx, 0, 0);

    // the glass pipes (cached)
    if (rv >= 99) {
      c2.setTransform(1, 0, 0, 1, 0, 0);
      c2.drawImage(pipes, 0, 0);
      c2.setTransform(sx, 0, 0, sx, 0, 0);
    } else {
      // opening: every pipe grows out of the hub or platform, one after another, once the objects have landed
      ALL.forEach((r, i) => {
        const k = Math.max(0, Math.min(1, (rv - (1.5 + (i % 2) * 0.12)) / 0.8)); // every pipe grows together
        if (k <= 0) return;
        const e = 1 - Math.pow(1 - k, 3);
        tube(c2, r, r.grow === "end" ? slice(r, r.len * (1 - e), r.len) : slice(r, 0, r.len * e));
      });
    }
    c2.globalAlpha = rv >= 99 ? 1 : Math.max(0, Math.min(1, (rv - 2.2) / 0.8));

    // ambient motes drifting up through the scene
    motes.forEach((m) => {
      const a = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(m.ph));
      const g = c2.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.s * 3.2);
      g.addColorStop(0, `rgba(${m.rgb},${a})`);
      g.addColorStop(1, `rgba(${m.rgb},0)`);
      c2.fillStyle = g;
      c2.beginPath();
      c2.arc(m.x, m.y, m.s * 3.2, 0, 6.283);
      c2.fill();
      c2.fillStyle = `rgba(255,255,255,${a})`;
      c2.beginPath();
      c2.arc(m.x, m.y, m.s * 0.55, 0, 6.283);
      c2.fill();
    });

    // ripples (flattened, as they lie on the floor)
    ripples.forEach((r) => {
      c2.save();
      if (r.out) {
        // a floor wave leaves the platform's edge: nothing is drawn over the platform itself
        c2.beginPath();
        c2.rect(0, 0, W, H);
        c2.ellipse(820, 470, 330, 132, 0, 0, 6.283);
        c2.clip("evenodd");
      }
      const k = r.t / r.dur;
      const e = 1 - Math.pow(1 - k, 2);
      c2.strokeStyle = `rgba(${r.rgb},${(1 - k) * 0.8 * (r.al ?? 1)})`;
      c2.lineWidth = (r.lw ?? 2.6) * (1 - k * 0.5);
      c2.beginPath();
      c2.ellipse(r.x, r.y, 6 + r.r * e, (6 + r.r * e) * r.flat, 0, 0, 6.283);
      if (r.fill) {
        c2.fillStyle = `rgba(${r.rgb},${(1 - k) * (1 - k) * r.fill})`;
        c2.fill();
      }
      c2.stroke();
      c2.restore();
    });

    // sparks
    sparks.forEach((q) => {
      const k = q.t / q.life;
      c2.fillStyle = `rgba(${q.rgb},${(1 - k) * 0.85})`;
      c2.beginPath();
      c2.arc(q.x, q.y, 1.9 * (1 - k * 0.6), 0, 6.283);
      c2.fill();
    });

    // packets: a short, glowing segment of light that follows the pipe (a capsule, not a dot)
    packets.forEach((p) => {
      const s = p.dir === 1 ? p.d : p.r.len - p.d;
      const back = p.dir === 1 ? -1 : 1;
      const L = (p.hot ? 70 : 52) * p.size;
      const fade = Math.min(1, p.d / 30, (p.r.len - p.d) / 30);
      const pts: P[] = [];
      for (let k = 0; k <= 4; k++) pts.push(at(p.r, s + back * L * (k / 4)));
      const head = pts[0];
      const tail = pts[4];
      const trace = () => {
        c2.beginPath();
        c2.moveTo(pts[0][0], pts[0][1]);
        for (let k = 1; k < pts.length; k++) c2.lineTo(pts[k][0], pts[k][1]);
      };
      c2.lineCap = "round";
      c2.lineJoin = "round";
      // soft glow, then a brighter band, then the hot core
      c2.strokeStyle = `rgba(${p.r.rgb},${0.16 * fade})`;
      c2.lineWidth = 14 * p.size;
      trace();
      c2.stroke();
      c2.strokeStyle = `rgba(${p.r.rgb},${0.42 * fade})`;
      c2.lineWidth = 8 * p.size;
      trace();
      c2.stroke();
      const g = c2.createLinearGradient(tail[0], tail[1], head[0], head[1]);
      g.addColorStop(0, `rgba(255,255,255,${0.15 * fade})`);
      g.addColorStop(1, `rgba(255,255,255,${0.98 * fade})`);
      c2.strokeStyle = g;
      c2.lineWidth = 3.6 * p.size;
      trace();
      c2.stroke();
    });
  };

  let raf = 0;
  let last = 0;
  // phones draw the light pipes at 30 fps: the slow glows look the same and the main thread gets every other frame back
  const minGap = 1000 / 31; // slow drifting light: 30 pictures a second looks the same and leaves the page its frames
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (now - last < minGap) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt);
    draw();
  };
  return {
    reveal() {
      rv = -0.05;
    },
    setActive(on: boolean) {
      cancelAnimationFrame(raf);
      raf = 0;
      if (on) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    },
    destroy() {
      cancelAnimationFrame(raf);
      ro.disconnect();
    },
  };
}
