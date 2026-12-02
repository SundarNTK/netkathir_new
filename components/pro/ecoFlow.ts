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
  { d: "M505 800 L560 855 L650 862 L700 824", c: "#22c55e", dur: 3.2, b: 2.5 },
];

const parse = (d: string): P[] => {
  const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  const out: P[] = [];
  for (let i = 0; i < n.length; i += 2) out.push([n[i], n[i + 1]]);
  return out;
};

type Route = { pts: P[]; cum: number[]; len: number; rgb: string; kind: "link" | "top" | "topc" | "ingest"; i: number };
function route(pts: P[], hex: string, kind: Route["kind"], i = 0): Route {
  const cum = [0];
  for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  const n = parseInt(hex.slice(1), 16);
  return { pts, cum, len: cum[cum.length - 1], rgb: `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`, kind, i };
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

const BRAIN: P = [827, 332];
const LINK_ROUTES = LINKS.map((l, i) => route(parse(l.d), l.c, "link", i));
// the dashed roads that join the cube hub at the top to the cloud and the database, and the hub's feed down into the brain
const TOPL = route([[395, 228], [480, 220], [560, 205], [640, 186], [700, 158], [770, 143], [805, 150]], "#22c55e", "top", 0);
const TOPR = route([[895, 152], [940, 143], [985, 164], [1040, 190], [1085, 210], [1130, 224], [1180, 216], [1240, 250], [1285, 262]], "#06b6d4", "top", 1);
const TOPC = route([[840, 192], [830, 240], [822, 290]], "#10b981", "topc");

type Packet = { r: Route; dir: 1 | -1; d: number; v: number; size: number; hot: boolean };
type Ripple = { x: number; y: number; t: number; dur: number; r: number; rgb: string; flat: number };
type Mote = { x: number; y: number; vx: number; vy: number; s: number; ph: number; rgb: string };

export function startFlow(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { setActive() {}, reveal() {}, destroy() {} };
  const c2 = ctx;
  let sx = 1;
  const pipes = document.createElement("canvas");
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(2, Math.round(r.width * dpr));
    const h = Math.round((w * H) / W);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    sx = w / W;
    paintPipes();
  };
  const paintPipes = () => {
    pipes.width = canvas.width;
    pipes.height = canvas.height;
    const p2 = pipes.getContext("2d");
    if (!p2) return;
    p2.setTransform(sx, 0, 0, sx, 0, 0);
    p2.lineCap = "round";
    p2.lineJoin = "round";
    [...LINK_ROUTES, TOPL, TOPR, TOPC].forEach((r) => {
      const trace = (dx = 0, dy = 0) => {
        p2.beginPath();
        r.pts.forEach(([x, y], k) => (k ? p2.lineTo(x + dx, y + dy) : p2.moveTo(x + dx, y + dy)));
      };
      const top = r.kind === "top" || r.kind === "topc";
      // the glass tube: a tinted wall, a clear bore, and a bright reflection along the top edge
      p2.strokeStyle = `rgba(${r.rgb},${top ? 0.2 : 0.14})`;
      p2.lineWidth = top ? 13 : 16;
      trace();
      p2.stroke();
      p2.strokeStyle = "rgba(255,255,255,0.5)";
      p2.lineWidth = top ? 8 : 10;
      trace();
      p2.stroke();
      p2.strokeStyle = "rgba(255,255,255,0.85)";
      p2.lineWidth = 1.8;
      trace(-2.2, -2.6);
      p2.stroke();
      p2.strokeStyle = `rgba(${r.rgb},0.25)`;
      p2.lineWidth = 1.2;
      trace(2.4, 3);
      p2.stroke();
    });
  };

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // reveal clock: counts up from 0 while the opening animation plays, then rests at 99 (everything live)
  let rv = 99;
  const packets: Packet[] = [];
  const ripples: Ripple[] = [];
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

  const motes: Mote[] = Array.from({ length: 34 }, (_, i) => ({
    x: rnd(120, 1560), y: rnd(80, 880), vx: rnd(-3, 4), vy: rnd(-8, -2.5), s: rnd(1.6, 4.2), ph: rnd(0, 6.28), rgb: ["52,211,153", "34,211,238", "167,243,208", "255,255,255"][i % 4],
  }));

  const spawn = (r: Route, dir: 1 | -1, hot = false) =>
    packets.push({ r, dir, d: 0, v: rnd(105, 150) * (hot ? 1.08 : 1), size: rnd(0.9, 1.2), hot });
  const ripple = (p: P, rgb: string, r = 34, flat = 0.5, dur = 1.1) => ripples.push({ x: p[0], y: p[1], t: 0, dur, r, rgb, flat });

  const fire = () => {
    ripple([820, 478], "34,211,238", 190, 0.42, 1.8);
    // results go back out along two or three pipes, and sometimes up to the hub
    const outs = [...LINK_ROUTES].sort(() => Math.random() - 0.5).slice(0, 2 + (Math.random() < 0.5 ? 1 : 0));
    outs.forEach((r, k) => window.setTimeout(() => spawn(r, -1, true), k * 160));
    if (Math.random() < 0.4) window.setTimeout(() => spawn(TOPC, -1, true), 200);
  };

  const arrive = (p: Packet) => {
    const r = p.r;
    const head: P = p.dir === 1 ? r.pts[r.pts.length - 1] : r.pts[0];
    const col = r.rgb;
    if (r.kind === "link") {
      ripple(head, col, p.dir === 1 ? 30 : 34);
      if (p.dir === 1) {
        // data landed on the AI platform: lift it into the brain
        const mid: P = [(head[0] + BRAIN[0]) / 2, Math.min(head[1], BRAIN[1] + 40) - 36];
        spawn(route([head, mid, [BRAIN[0], BRAIN[1] + 24]], "#38bdf8", "ingest"), 1);
      }
    } else if (r.kind === "top") {
      ripple(head, col, 28);
      if (p.dir === 1) spawn(TOPC, 1);
    } else if (r.kind === "topc") {
      if (p.dir === 1) fire();
      else ripple(head, col, 26);
    } else if (r.kind === "ingest") {
      fire();
    }
  };

  let tIn = 0.4;
  let tTop = 1.2;
  let lastLink = -1;
  const step = (dt: number) => {
    if (rv < 99) {
      rv += dt;
      if (rv >= 2.2) rv = 99;
    }
    const live = rv >= 99 || rv > 1.7;
    if (live) tIn -= dt;
    if (live && tIn <= 0) {
      tIn = rnd(0.9, 1.7);
      let i = Math.floor(Math.random() * LINK_ROUTES.length);
      if (i === lastLink) i = (i + 1) % LINK_ROUTES.length;
      lastLink = i;
      spawn(LINK_ROUTES[i], 1);
    }
    if (live) tTop -= dt;
    if (live && tTop <= 0) {
      tTop = rnd(2.2, 3.8);
      spawn(pick([TOPL, TOPR]), Math.random() < 0.62 ? 1 : -1);
    }
    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      p.d += p.v * dt;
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
    const k = rv >= 99 ? 1 : Math.max(0, Math.min(1, (rv - 0.2) / 1.5));
    if (k < 1) {
      c2.save();
      c2.beginPath();
      c2.ellipse(820, 480, 40 + k * 1300, 20 + k * 620, 0, 0, 6.283);
      c2.clip();
      c2.setTransform(1, 0, 0, 1, 0, 0);
      c2.drawImage(pipes, 0, 0);
      c2.restore();
      c2.setTransform(sx, 0, 0, sx, 0, 0);
    } else {
      c2.setTransform(1, 0, 0, 1, 0, 0);
      c2.drawImage(pipes, 0, 0);
      c2.setTransform(sx, 0, 0, sx, 0, 0);
    }
    c2.globalAlpha = rv >= 99 ? 1 : Math.max(0, Math.min(1, (rv - 1) / 0.8));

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
      const k = r.t / r.dur;
      const e = 1 - Math.pow(1 - k, 2);
      c2.strokeStyle = `rgba(${r.rgb},${(1 - k) * 0.8})`;
      c2.lineWidth = 2.6 * (1 - k * 0.5);
      c2.beginPath();
      c2.ellipse(r.x, r.y, 6 + r.r * e, (6 + r.r * e) * r.flat, 0, 0, 6.283);
      c2.stroke();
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
      c2.lineWidth = 19 * p.size;
      trace();
      c2.stroke();
      c2.strokeStyle = `rgba(${p.r.rgb},${0.42 * fade})`;
      c2.lineWidth = 10 * p.size;
      trace();
      c2.stroke();
      const g = c2.createLinearGradient(tail[0], tail[1], head[0], head[1]);
      g.addColorStop(0, `rgba(255,255,255,${0.15 * fade})`);
      g.addColorStop(1, `rgba(255,255,255,${0.98 * fade})`);
      c2.strokeStyle = g;
      c2.lineWidth = 4.2 * p.size;
      trace();
      c2.stroke();
    });
  };

  let raf = 0;
  let last = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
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
