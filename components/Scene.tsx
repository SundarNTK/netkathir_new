/* eslint-disable react-hooks/purity, react-hooks/immutability -- imperative three.js scene: values are mutated per frame by design */
"use client";
import "@/lib/quietThree";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import AICore from "./AICore";
import { Articles, Chip, Devices, ContactScene, Presence, Workbench } from "./Hero3D";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

type Stage = { x: number; y: number; s: number; pal: [string, string, string] };

/** Per-route stage: the AI core slides, scales and re-colours as you navigate. */
// pages whose hero leaves room for the 3D object on phones (PageHero `room`)
const MOBILE_3D = new Set(["/home-v2", "/contact"]);

/** sub-pages use their section's 3D stage (an article at /blogs/<slug> looks like /blogs) */
const sectionOf = (p: string) => (p.startsWith("/blogs/") || p === "/privacy-policy" || p === "/terms-and-conditions" ? "/blogs" : p); // legal pages are plain reading pages: they borrow the calm blog stage (no 3D object)

const STAGES: Record<string, Stage> = {
  "/": { x: 3.2, y: -0.05, s: 0.95, pal: ["#14532d", "#16a34a", "#eab308"] },
  "/home-v2": { x: 3.2, y: -0.05, s: 0.95, pal: ["#14532d", "#16a34a", "#eab308"] },
  "/services": { x: 2.7, y: -0.1, s: 1.0, pal: ["#166534", "#22c55e", "#facc15"] },
  "/products": { x: 3.4, y: 0.0, s: 0.85, pal: ["#15803d", "#84cc16", "#ca8a04"] },
  "/projects": { x: 3.4, y: 0.1, s: 0.85, pal: ["#a16207", "#16a34a", "#84cc16"] },
  "/blogs": { x: 3.4, y: 0.1, s: 0.8, pal: ["#166534", "#4ade80", "#eab308"] },
  "/about": { x: 3.3, y: 0.35, s: 0.62, pal: ["#14532d", "#22c55e", "#facc15"] },
  "/contact": { x: 2.55, y: 0.55, s: 0.7, pal: ["#15803d", "#16a34a", "#eab308"] },
};

const VARIANT: Record<string, "core" | "services" | "none" | "chip" | "globe" | "devices" | "work" | "articles" | "mail"> = {
  "/": "none", // Home now has the ecosystem artwork: the shared canvas stays idle there
  "/home-v2": "core", // the previous Home (3D robot) is kept here
  "/services": "none",
  "/projects": "none",
  "/products": "none",
  "/blogs": "none",
  "/about": "none",
  "/contact": "mail",
};

type Shared = {
  uTime: { value: number };
  uDim: { value: number };
  uPx: { value: number };
  uA: { value: THREE.Color };
  uB: { value: THREE.Color };
  uC: { value: THREE.Color };
};

/* --------------------------------- lights -------------------------------- */

function Studio({ shared }: { shared: Shared }) {
  const l1 = useRef<THREE.PointLight>(null!);
  const l2 = useRef<THREE.PointLight>(null!);
  useFrame(() => {
    l1.current.color.copy(shared.uB.value);
    l2.current.color.copy(shared.uC.value);
  });
  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[3, 5, 5]} intensity={2.4} />
      <pointLight ref={l1} position={[-4, 1, 3]} intensity={38} distance={14} />
      <pointLight ref={l2} position={[4, 2, -2]} intensity={46} distance={14} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3.2} position={[0, 5, 4]} scale={[10, 3, 1]} color="#ffffff" />
        <Lightformer form="rect" intensity={2} position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} color="#a5b4fc" />
        <Lightformer form="rect" intensity={2} position={[5, 0, 2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} color="#bbf7d0" />
      </Environment>
    </>
  );
}

/* ----------------------------- neural network ---------------------------- */

const NODE_VERT = /* glsl */ `
uniform float uTime; uniform float uPx;
attribute float aR;
varying float vTw;
void main(){
  vTw = 0.55 + 0.45 * sin(uTime * 1.6 + aR * 40.0);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = (14.0 + aR * 16.0) * uPx * (1.0 / -mv.z) * 3.2;
  gl_Position = projectionMatrix * mv;
}`;
const NODE_FRAG = /* glsl */ `
uniform vec3 uB; uniform vec3 uC; uniform float uDim;
varying float vTw;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  a = pow(a, 1.6);
  gl_FragColor = vec4(mix(uB, uC, vTw), a * (0.55 + vTw * 0.45) * uDim);
}`;

const EDGE_VERT = /* glsl */ `
uniform float uTime;
attribute float aT; attribute float aR;
varying float vT; varying float vP;
void main(){
  vT = aT;
  vP = fract(uTime * (0.16 + aR * 0.18) + aR * 7.0);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const EDGE_FRAG = /* glsl */ `
uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform float uDim;
varying float vT; varying float vP;
void main(){
  float pulse = smoothstep(0.16, 0.0, abs(vT - vP));
  vec3 base = mix(uA, uB, vT);
  vec3 col = mix(base, uC, pulse);
  gl_FragColor = vec4(col, (0.20 + pulse * 0.75) * uDim);
}`;

function Network({ shared, count }: { shared: Shared; count: number }) {
  const { nodes, edges } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const t = golden * i;
      const rad = 2.0 + Math.random() * 1.5;
      pts.push(new THREE.Vector3(Math.cos(t) * r * rad, y * rad, Math.sin(t) * r * rad));
    }
    const pos = new Float32Array(count * 3);
    const rnd = new Float32Array(count);
    pts.forEach((p, i) => {
      pos.set([p.x, p.y, p.z], i * 3);
      rnd[i] = Math.random();
    });

    const seen = new Set<string>();
    const ep: number[] = [];
    const et: number[] = [];
    const er: number[] = [];
    pts.forEach((p, i) => {
      const near = pts
        .map((q, j) => ({ j, d: p.distanceToSquared(q) }))
        .filter((o) => o.j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 3);
      near.forEach(({ j }) => {
        const k = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(k)) return;
        seen.add(k);
        const q = pts[j];
        const r = Math.random();
        ep.push(p.x, p.y, p.z, q.x, q.y, q.z);
        et.push(0, 1);
        er.push(r, r);
      });
    });

    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    nodeGeo.setAttribute("aR", new THREE.BufferAttribute(rnd, 1));
    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute("position", new THREE.Float32BufferAttribute(ep, 3));
    edgeGeo.setAttribute("aT", new THREE.Float32BufferAttribute(et, 1));
    edgeGeo.setAttribute("aR", new THREE.Float32BufferAttribute(er, 1));
    return { nodes: nodeGeo, edges: edgeGeo };
  }, [count]);

  return (
    <group>
      <lineSegments geometry={edges}>
        <shaderMaterial
          vertexShader={EDGE_VERT}
          fragmentShader={EDGE_FRAG}
          uniforms={shared}
          transparent
          depthWrite={false}
          blending={THREE.NormalBlending}
        />
      </lineSegments>
      <points geometry={nodes}>
        <shaderMaterial
          vertexShader={NODE_VERT}
          fragmentShader={NODE_FRAG}
          uniforms={shared}
          transparent
          depthWrite={false}
          blending={THREE.NormalBlending}
        />
      </points>
    </group>
  );
}

/* --------------------------------- rings --------------------------------- */

function Rings({ shared }: { shared: Shared }) {
  const refs = useRef<THREE.Mesh[]>([]);
  const mats = useRef<THREE.MeshBasicMaterial[]>([]);
  useFrame((_, d) => {
    refs.current.forEach((m, i) => {
      if (!m) return;
      m.rotation.z += d * (0.12 + i * 0.07) * (i % 2 ? -1 : 1);
    });
    mats.current[0]?.color.copy(shared.uB.value);
    mats.current[1]?.color.copy(shared.uC.value);
    mats.current[2]?.color.copy(shared.uA.value).lerp(shared.uB.value, 0.5);
  });
  const cfg = [
    { r: 2.1, rx: 1.2, ry: 0.2 },
    { r: 2.6, rx: 0.5, ry: 0.9 },
    { r: 3.15, rx: 1.0, ry: -0.7 },
  ];
  return (
    <group>
      {cfg.map((c, i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) refs.current[i] = m;
          }}
          rotation={[c.rx, c.ry, 0]}
        >
          <torusGeometry args={[c.r, 0.007, 8, 220]} />
          <meshBasicMaterial
            ref={(m) => {
              if (m) mats.current[i] = m;
            }}
            transparent
            opacity={0.55}
            toneMapped={false}
            blending={THREE.NormalBlending}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ---------------------------------- dust --------------------------------- */

const DUST_VERT = /* glsl */ `
uniform float uTime; uniform float uPx;
attribute float aR;
varying float vTw;
void main(){
  vec3 p = position;
  p.y += sin(uTime * 0.2 + aR * 30.0) * 0.25;
  p.x += cos(uTime * 0.17 + aR * 20.0) * 0.25;
  vTw = 0.55 + 0.45 * sin(uTime * (0.8 + aR) + aR * 60.0);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = (2.0 + aR * 4.0) * uPx * (8.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`;
const DUST_FRAG = /* glsl */ `
uniform vec3 uA; uniform vec3 uB; uniform float uDim;
varying float vTw;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.05, d);
  gl_FragColor = vec4(uA, a * vTw * 0.45);
}`;

function Dust({ shared, count }: { shared: Shared; count: number }) {
  const ref = useRef<THREE.Points>(null!);
  const geo = useMemo(() => {
    const p = new Float32Array(count * 3);
    const r = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 30;
      p[i * 3 + 1] = (Math.random() - 0.5) * 30;
      p[i * 3 + 2] = -14 + Math.random() * 20;
      r[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("aR", new THREE.BufferAttribute(r, 1));
    return g;
  }, [count]);
  useFrame((_, d) => {
    ref.current.rotation.y += d * 0.01;
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, window.scrollY * 0.0022, 0.06);
  });
  return (
    <points ref={ref} geometry={geo}>
      <shaderMaterial
        vertexShader={DUST_VERT}
        fragmentShader={DUST_FRAG}
        uniforms={shared}
        transparent
        depthWrite={false}
        blending={THREE.NormalBlending}
      />
    </points>
  );
}

/* --------------------------------- world --------------------------------- */

function World({ mobile, reduced }: { mobile: boolean; reduced: boolean }) {
  const path = sectionOf(usePathname());
  const stage = STAGES[path] ?? STAGES["/"];
  // phones: inner pages skip their 3D object (it sat on top of the page title and costs battery); the home robot stays
  const variant = mobile && !MOBILE_3D.has(path) ? "none" : VARIANT[path] ?? "core";
  const group = useRef<THREE.Group>(null!);
  const spin = useRef<THREE.Group>(null!);
  const mouse = useRef({ x: 0, y: 0 });
  const tmp = useRef([new THREE.Color(), new THREE.Color(), new THREE.Color()]);
  const snap = useRef(true);

  const shared = useMemo<Shared>(
    () => ({
      uTime: { value: 0 },
      uDim: { value: 1 },
      uPx: { value: 1 },
      uA: { value: new THREE.Color(STAGES["/"].pal[0]) },
      uB: { value: new THREE.Color(STAGES["/"].pal[1]) },
      uC: { value: new THREE.Color(STAGES["/"].pal[2]) },
    }),
    []
  );

  useEffect(() => {
    const m = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("mousemove", m);
    return () => window.removeEventListener("mousemove", m);
  }, []);

  // Land on the new route's pose immediately. Damping from the previous page
  // leaves the model sitting on top of whatever section is now in view.
  useEffect(() => {
    snap.current = true;
  }, [path]);

  const frames = useRef(0);
  const seenPath = useRef(path);
  if (seenPath.current !== path) {
    seenPath.current = path;
    snap.current = true;
  }
  useFrame((state, d) => {
    // the loader waits for this: every 3D object has been built, compiled and drawn once, so nothing hitches afterwards
    // (a safety net releases it anyway if some device is very slow)
    if (!frames.current && ((window as unknown as { __nkWarm?: boolean }).__nkWarm || (window as unknown as { __nkWarmFirst?: boolean }).__nkWarmFirst || state.clock.elapsedTime > 9)) {
      frames.current = 1;
      (window as unknown as { __nkSceneReady?: boolean }).__nkSceneReady = true;
      window.dispatchEvent(new Event("nk:scene-ready"));
    }
    const dt = Math.min(d, 0.25);
    shared.uTime.value += dt;
    shared.uPx.value = state.gl.getPixelRatio();

    const p = window.scrollY / window.innerHeight; // scroll progress in viewports
    const pc = Math.min(p, 3);
    const core = variant === "core";
    const out = p; // the home hero is one screen tall, so the robot scrolls away with the page
    const tx = core ? (mobile ? 0 : stage.x * (1 - 0.06 * Math.min(p / 1.05, 1))) : mobile ? 0 : stage.x * Math.max(0, Math.cos(Math.min(p, 1.3) * 1.2));
    // phones: stand the 3D object in the gap the page leaves for it (measured: the home hero's robot slot, or an
    // inner page's PageHero slot), whatever the header and title heights are. The slot scrolls with the page, so
    // the measurement already follows the scroll.
    let mty = -0.42 + p * 7.04;
    let slotted = false;
    if (mobile) {
      const slot = document.querySelector<HTMLElement>("[data-robot-slot]");
      if (slot) {
        const r = slot.getBoundingClientRect();
        mty = 7.04 * (0.5 - (r.top + r.height * 0.5) / window.innerHeight) + 0.03;
        slotted = true;
      }
    }
    const ty =
      mobile && slotted ? mty : core ? (mobile ? mty : stage.y + out * 4.8) : (mobile ? 1.75 : stage.y) + Math.min(p, 2.5) * 4.8;
    const ts = core ? stage.s * (mobile ? 0.5 : 1) * (1 - Math.min(out, 1) * 0.2) : stage.s * (mobile ? (variant === "mail" ? 0.56 : 0.46) : 1) * (1 - Math.min(pc, 2) * 0.16);
    const g = group.current;
    if (snap.current) {
      g.position.set(tx, ty, -pc * 0.9);
      g.scale.setScalar(Math.max(ts, 0.0001));
      snap.current = false;
    } else {
      g.position.x = THREE.MathUtils.damp(g.position.x, tx, 5, dt);
      g.position.y = THREE.MathUtils.damp(g.position.y, ty, 6, dt);
      g.position.z = THREE.MathUtils.damp(g.position.z, -pc * 0.9, 4, dt);
      g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, ts, 4, dt));
    }
    // only the surrounding network / orbit rings turn; the robot always faces the viewer
    const sp = spin.current;
    if (sp) {
    sp.rotation.y += dt * (reduced ? 0.02 : 0.1);
    sp.rotation.x = THREE.MathUtils.lerp(sp.rotation.x, mouse.current.y * 0.25, 0.1);
    sp.rotation.z = THREE.MathUtils.lerp(sp.rotation.z, mouse.current.x * 0.12, 0.1);
    }

    const dim = 1 - Math.min(pc / 1.4, 1) * 0.5;
    shared.uDim.value = THREE.MathUtils.lerp(shared.uDim.value, dim, 0.06);

    // palette morph
    const cols = [shared.uA.value, shared.uB.value, shared.uC.value];
    cols.forEach((c, i) => c.lerp(tmp.current[i].set(stage.pal[i]), 1 - Math.exp(-4 * dt)));

    // camera parallax
    const drift = reduced || mobile ? 0 : 1;
    const aimX = mobile ? 0 : mouse.current.x * 0.8 + Math.sin(shared.uTime.value * 0.25) * 0.35 * drift;
    const aimY = mobile ? 0 : mouse.current.y * 0.5 + Math.cos(shared.uTime.value * 0.2) * 0.15 * drift;
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, aimX, mobile ? 0.2 : 0.1);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, aimY, mobile ? 0.2 : 0.1);
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <>
      {variant !== "none" && variant !== "core" && variant !== "mail" && <Dust shared={shared} count={mobile ? 250 : 650} />}
      <group ref={group}>
        <Presence active={variant === "core"} warm>
          <AICore palette={shared} mobile={mobile} />
        </Presence>
        <Presence active={variant === "chip"} warm={!mobile}>
          <Chip palette={shared} />
        </Presence>
        <Presence active={variant === "devices"} warm={!mobile}>
          <Devices palette={shared} />
        </Presence>
        <Presence active={variant === "work"} warm={!mobile}>
          <Workbench palette={shared} />
        </Presence>
        <Presence active={variant === "articles"} warm={!mobile}>
          <Articles palette={shared} />
        </Presence>
        <Presence active={variant === "mail"} warm>
          <ContactScene palette={shared} mobile={mobile} />
        </Presence>
        <Presence active={variant !== "none" && variant !== "core" && variant !== "services" && variant !== "mail"} warm>
          <group ref={spin} scale={variant === "core" ? 0.8 : variant === "globe" ? 0.5 : 1}>
            <Network shared={shared} count={mobile ? 30 : 46} />
            <Rings shared={shared} />
          </group>
        </Presence>
      </group>
      <Studio shared={shared} />
    </>
  );
}

export default function Scene() {
  const path = sectionOf(usePathname());
  const mobile = typeof window !== "undefined" && window.innerWidth < 800;
  const variant = mobile && !MOBILE_3D.has(path) ? "none" : VARIANT[path] ?? "core";
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // pause the GPU entirely when the tab is hidden or the hero has scrolled away
  const [active, setActive] = useState(true);
  // While the intro plays (after the first frame is drawn) the hero scene sleeps, so the intro animation owns the GPU.
  const [asleep, setAsleep] = useState(false);
  // until the warm-up has finished the canvas keeps drawing (even on a page without 3D, hidden), so the loader can be released
  const [warmed, setWarmed] = useState(() => typeof window !== "undefined" && !!(window as unknown as { __nkWarm?: boolean }).__nkWarm);
  // a warm-up job is building (it needs frames); between jobs the canvas rests unless the hero is visible
  const [busy, setBusy] = useState(() => !(typeof window !== "undefined" && (window as unknown as { __nkWarm?: boolean }).__nkWarm));
  useEffect(() => {
    const f = (e: Event) => setBusy(!!(e as CustomEvent<boolean>).detail);
    window.addEventListener("nk:warm-busy", f);
    return () => window.removeEventListener("nk:warm-busy", f);
  }, []);
  useEffect(() => {
    const f = () => setWarmed(true);
    // the canvas must keep drawing until EVERY object is built (nk:scene-warm), not just the first one (nk:scene-ready)
    window.addEventListener("nk:scene-warm", f);
    return () => window.removeEventListener("nk:scene-warm", f);
  }, []);
  useEffect(() => {
    const sleep = () => {
      if ((window as unknown as { __nkIntro?: string }).__nkIntro === "playing") setAsleep(true);
    };
    const wake = () => setAsleep(false);
    window.addEventListener("nk:scene-ready", sleep);
    window.addEventListener("nk:intro-done", wake);
    return () => {
      window.removeEventListener("nk:scene-ready", sleep);
      window.removeEventListener("nk:intro-done", wake);
    };
  }, []);
  useEffect(() => {
    // The home hero stays pinned for a little over one screen. After that the
    // model must be gone, or it paints through the sections underneath.
    const limit = () => window.innerHeight * (path === "/home-v2" ? 1.15 : 0.95);
    const heroShown = () => {
      if (path !== "/home-v2") return false;
      const h1 = document.querySelector("main h1");
      if (!h1) return false;
      const top = h1.getBoundingClientRect().top;
      return top > -window.innerHeight * 0.2 && top < window.innerHeight * 0.95;
    };
    const check = () => setActive(!document.hidden && (heroShown() || window.scrollY < limit()));
    // at most one check per frame: scroll events fire far more often than frames, and each check measures the title
    let queued = 0;
    const f = () => {
      if (queued) return;
      queued = requestAnimationFrame(() => {
        queued = 0;
        check();
      });
    };
    check();
    // The scroll-to-top on a new page is swallowed by the smooth-scroll engine, so a
    // single check here can leave the robot hidden after coming back to Home.
    const ticks = [40, 180, 420, 800, 1400, 2200].map((ms) => window.setTimeout(f, ms));
    window.addEventListener("scroll", f, { passive: true });
    document.addEventListener("visibilitychange", f);
    return () => {
      ticks.forEach((id) => window.clearTimeout(id));
      cancelAnimationFrame(queued);
      window.removeEventListener("scroll", f);
      document.removeEventListener("visibilitychange", f);
    };
  }, [path]);
  const hidden = variant === "none";
  const webkit = typeof document !== "undefined" && document.documentElement.classList.contains("nk-webkit");
  // Adaptive resolution: the scene renders at full sharpness, and only if the device can't hold a smooth frame rate does
  // it step the pixel ratio down (and back up again once it recovers), so quality is never traded away on a fast machine.
  const maxDpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, mobile ? 2 : 2);
  const [dpr, setDpr] = useState(Math.min(maxDpr, 1.75)); // starts sharp; the performance monitor trims it only if frames drop
  return (
    <Canvas
      frameloop={(!warmed && busy) || (active && !asleep && !hidden) ? "always" : "never"}
      dpr={dpr}
      camera={{ position: [0, 0, 8.5], fov: 45 }}
      // WebKit: "high-performance" forces the discrete GPU on dual-GPU Macs (a GPU switch mid-page is a known Safari
      // context-loss / crash trigger), and a stencil buffer is never used here, so it isn't allocated.
      gl={{ antialias: true, alpha: true, stencil: false, powerPreference: webkit ? "default" : "high-performance" }}
      onCreated={({ gl }) => {
        gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production"; // no synchronous shader-compile stalls in production
        // if the browser reclaims the GPU (memory pressure, sleep, GPU switch) let three restore the scene instead of a blank canvas
        gl.domElement.addEventListener("webglcontextlost", (e) => e.preventDefault(), false);
      }}
      style={{ position: "absolute", inset: 0, opacity: active && !hidden ? 1 : 0, transition: "opacity .2s linear" }}
    >
      <PerformanceMonitor
        bounds={(hz) => (hz > 90 ? [50, 80] : [45, 58])}
        flipflops={4}
        onDecline={() => setDpr((d) => Math.max(1, +(d - 0.25).toFixed(2)))}
        onIncline={() => setDpr((d) => Math.min(maxDpr, +(d + 0.25).toFixed(2)))}
      >
        <World mobile={mobile} reduced={reduced} />
      </PerformanceMonitor>
    </Canvas>
  );
}


