/**
 * The way into the site: the celebration breaks into points of light, the points wire themselves into a turning neural
 * network, and the camera flies through it while an opening widens onto the home page. Plain 2D canvas.
 */
export type PortalState = {
  veil: number; // dark falls over the stage
  gather: number; // points travel from the logo and the 11 into the network
  warp: number; // the camera flies through
  iris: number; // the opening onto the page
};

type Dot = { sx: number; sy: number; x: number; y: number; z: number; gold: boolean; lag: number; px: number; py: number };

const sprite = (rgb: string) => {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.22, `rgba(${rgb},0.95)`);
  r.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = r;
  g.fillRect(0, 0, 32, 32);
  return c;
};

export function createPortal2D(canvas: HTMLCanvasElement, state: PortalState, root: HTMLElement) {
  const ctx = canvas.getContext("2d")!;
  const green = sprite("74,222,128");
  const gold = sprite("250,204,90");
  let W = 1;
  let H = 1;
  let dots: Dot[] = [];
  let links: [number, number][] = [];
  let t = 0;
  let irisOn = false;

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1); // glowing points are soft: no need for a sharp canvas
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * ratio);
    canvas.height = Math.round(H * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  /** Called as the transition starts: the points begin where the logo and the 11 are on screen right now. */
  const seed = (logo: HTMLImageElement | null, eleven: HTMLElement | null) => {
    const N = W < 800 ? 420 : 900;
    const from: [number, number, boolean][] = [];
    const sample = (box: DOMRect, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, isGold: boolean, count: number) => {
      const w = Math.max(1, Math.round(box.width / 3));
      const h = Math.max(1, Math.round(box.height / 3));
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const g = off.getContext("2d", { willReadFrequently: true })!;
      draw(g, w, h);
      const data = g.getImageData(0, 0, w, h).data;
      const solid: number[] = [];
      for (let i = 3; i < data.length; i += 4) if (data[i] > 120) solid.push((i - 3) / 4);
      for (let k = 0; k < count && solid.length; k++) {
        const p = solid[Math.floor(Math.random() * solid.length)];
        from.push([box.left + (p % w) * 3, box.top + Math.floor(p / w) * 3, isGold]);
      }
    };
    if (logo?.complete && logo.naturalWidth) sample(logo.getBoundingClientRect(), (g, w, h) => g.drawImage(logo, 0, 0, w, h), false, Math.floor(N * 0.45));
    if (eleven)
      sample(
        eleven.getBoundingClientRect(),
        (g, w, h) => {
          g.font = `700 ${h}px Georgia, serif`;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText("11", w / 2, h / 2);
        },
        true,
        Math.floor(N * 0.3),
      );
    while (from.length < N) from.push([Math.random() * W, Math.random() * H, Math.random() < 0.15]);

    // targets: an even spread over a sphere (golden-angle spiral); the first 240 are the wired nodes
    const NODES = Math.min(240, N);
    const spot = (i: number, n: number) => {
      const y = 1 - ((i + 0.5) / n) * 2;
      const r = Math.sqrt(1 - y * y);
      const a = i * 2.399963;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    };
    dots = from.map(([sx, sy, isGold], i) => {
      const node = i < NODES;
      const [x, y, z] = node ? spot(i, NODES) : spot(i - NODES, N - NODES);
      const k = node ? 1 : 1.25 + Math.random() * 1.5; // the rest drift as an outer cloud
      return { sx, sy, x: x * k, y: y * k, z: z * k, gold: isGold, lag: Math.random() * 0.3, px: sx, py: sy };
    });
    // shuffle where each source point goes, so the logo does not simply slide into one side of the sphere
    for (let i = dots.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const a = dots[i];
      const b = dots[j];
      [a.sx, b.sx] = [b.sx, a.sx];
      [a.sy, b.sy] = [b.sy, a.sy];
      [a.gold, b.gold] = [b.gold, a.gold];
      [a.px, b.px] = [b.px, a.px];
      [a.py, b.py] = [b.py, a.py];
    }
    links = [];
    for (let i = 0; i < NODES; i++) {
      const near = [];
      for (let j = i + 1; j < NODES; j++) near.push([j, (dots[i].x - dots[j].x) ** 2 + (dots[i].y - dots[j].y) ** 2 + (dots[i].z - dots[j].z) ** 2]);
      near.sort((a, b) => a[1] - b[1]);
      near.slice(0, 3).forEach(([j, d]) => d < 0.16 && links.push([i, j]));
    }
  };

  let drawn = false;
  const render = (dt: number) => {
    t += dt;
    // nothing to show before the transition: leave the canvas alone, clearing it would re-send it to the screen each frame
    if (state.veil <= 0.001 && !drawn) return;
    drawn = state.veil > 0.001;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, W, H);
    if (!drawn) return;

    const cx = W / 2;
    const cy = H / 2;
    const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(cx, cy));
    bg.addColorStop(0, "#0b3322");
    bg.addColorStop(0.55, "#041a11");
    bg.addColorStop(1, "#010a07");
    ctx.globalAlpha = state.veil;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "lighter";

    const R = Math.min(W, H) * 0.34;
    const turn = t * 0.55 + state.warp * 1.2;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    const fly = 1 + Math.pow(state.warp, 3) * 11;
    const pos = dots.map((d) => {
      const g = Math.min(1, Math.max(0, (state.gather - d.lag) / 0.7));
      const e = g * g * (3 - 2 * g);
      const rx = d.x * cos + d.z * sin;
      const rz = d.z * cos - d.x * sin;
      const s = 3.2 / (3.2 - rz); // perspective
      const tx = cx + rx * R * s * fly;
      const ty = cy + (d.y * 0.96 - rz * 0.16) * R * s * fly;
      // an arc on the way in, not a straight line
      const bend = Math.sin(e * Math.PI) * (d.lag - 0.15) * 420;
      return { x: d.sx + (tx - d.sx) * e + bend, y: d.sy + (ty - d.sy) * e - bend * 0.5, z: rz, s, e };
    });

    // the wiring, with signals running along it
    const wired = Math.max(0, (state.gather - 0.55) / 0.45) * (1 - state.warp * 0.75);
    if (wired > 0) {
      ctx.lineWidth = 0.8;
      links.forEach(([a, b], k) => {
        const A = pos[a];
        const B = pos[b];
        ctx.strokeStyle = `rgba(110,231,160,${(0.08 + Math.max(0, A.z) * 0.24) * wired})`;
        ctx.beginPath();
        ctx.moveTo(A.x, A.y);
        ctx.lineTo(B.x, B.y);
        ctx.stroke();
        if (k % 9 === 0) {
          const f = (t * 1.6 + k * 0.137) % 1;
          const size = 9 * wired;
          ctx.drawImage(k % 18 === 0 ? gold : green, A.x + (B.x - A.x) * f - size / 2, A.y + (B.y - A.y) * f - size / 2, size, size);
        }
      });
    }

    pos.forEach((p, i) => {
      const d = dots[i];
      const size = (i < 240 ? 8 : 4.5) * p.s * (1 + state.warp * 1.4);
      ctx.globalAlpha = Math.min(1, state.veil * 1.4) * (0.45 + Math.max(0, p.z + 0.6) * 0.4);
      if (state.warp > 0.02) {
        // streaks: each point leaves its last position behind as a line of light
        ctx.strokeStyle = d.gold ? "rgba(250,204,90,0.75)" : "rgba(110,231,160,0.7)";
        ctx.lineWidth = 1 + state.warp * 1.4;
        ctx.beginPath();
        ctx.moveTo(p.x - (p.x - d.px) * 2.4, p.y - (p.y - d.py) * 2.4);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      ctx.drawImage(d.gold ? gold : green, p.x - size / 2, p.y - size / 2, size, size);
      d.px = p.x;
      d.py = p.y;
    });
    ctx.globalAlpha = 1;

    // the opening: a hole in the whole film, with a ring of light and scan marks on its rim
    if (state.iris > 0.001) {
      irisOn = true;
      const r = Math.pow(state.iris, 1.7) * (Math.hypot(cx, cy) + 90);
      const mask = `radial-gradient(circle at 50% 50%, transparent ${r.toFixed(1)}px, #000 ${(r + 1.5).toFixed(1)}px)`;
      root.style.maskImage = mask;
      root.style.setProperty("-webkit-mask-image", mask);
      ctx.strokeStyle = "rgba(190,255,214,0.95)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(74,222,128,0.35)";
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(250,204,90,0.8)";
      ctx.lineWidth = 2;
      for (let k = 0; k < 6; k++) {
        const a = t * 2.4 + (k * Math.PI) / 3;
        ctx.beginPath();
        ctx.arc(cx, cy, r + 30, a, a + 0.34);
        ctx.stroke();
      }
    } else if (irisOn) {
      irisOn = false;
      root.style.maskImage = "";
      root.style.removeProperty("-webkit-mask-image");
    }
  };

  resize();
  return { render, resize, seed };
}
