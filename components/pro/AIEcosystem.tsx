/* eslint-disable react-hooks/immutability -- imperative three.js scene: values are mutated per frame by design */
"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode, type MutableRefObject } from "react";
import * as THREE from "three";

// ─── Shared materials ────────────────────────────────────────────────────────

const M_WHITE = new THREE.MeshPhysicalMaterial({
  color: "#f4f7f5", roughness: 0.18, metalness: 0.06,
  clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.1,
});
const M_SHELL = new THREE.MeshPhysicalMaterial({
  color: "#e8eeeb", roughness: 0.28, metalness: 0.18,
  clearcoat: 0.9, clearcoatRoughness: 0.12, envMapIntensity: 1.0,
});
const M_GLASS = new THREE.MeshPhysicalMaterial({
  color: "#c8f5e0", roughness: 0, metalness: 0,
  transmission: 0.88, transparent: true, opacity: 0.55,
  thickness: 0.4, clearcoat: 1, clearcoatRoughness: 0,
  envMapIntensity: 1.4, side: THREE.DoubleSide,
});
const M_GLASS2 = new THREE.MeshPhysicalMaterial({
  color: "#a0eacc", roughness: 0, metalness: 0,
  transmission: 0.75, transparent: true, opacity: 0.65,
  thickness: 0.6, clearcoat: 1, clearcoatRoughness: 0,
  envMapIntensity: 1.2, side: THREE.DoubleSide,
});
const M_GREEN  = new THREE.MeshBasicMaterial({ color: "#22d47a", toneMapped: false });
const M_CYAN   = new THREE.MeshBasicMaterial({ color: "#4de8d0", toneMapped: false });
const M_LINE_G = new THREE.LineBasicMaterial({ color: "#22d47a", transparent: true, opacity: 0.5, toneMapped: false });
const M_LINE_C = new THREE.LineBasicMaterial({ color: "#4de8d0", transparent: true, opacity: 0.42, toneMapped: false });

// ─── Rounded-box geometry ────────────────────────────────────────────────────

function rbGeo(w: number, h: number, d: number, r: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d, 3, 3, 3);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const hw = w / 2 - r, hh = h / 2 - r, hd = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    v.x = THREE.MathUtils.clamp(v.x, -hw, hw) + Math.sign(v.x || 1) * (Math.abs(v.x) > hw ? r : 0);
    v.y = THREE.MathUtils.clamp(v.y, -hh, hh) + Math.sign(v.y || 1) * (Math.abs(v.y) > hh ? r : 0);
    v.z = THREE.MathUtils.clamp(v.z, -hd, hd) + Math.sign(v.z || 1) * (Math.abs(v.z) > hd ? r : 0);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// ─── Tile (white rounded-pad every node sits on) ─────────────────────────────

function Tile({ s = 1.5, children }: { s?: number; children?: ReactNode }) {
  const geo = useMemo(() => rbGeo(s, 0.14, s, 0.07), [s]);
  return (
    <group>
      <mesh geometry={geo} material={M_WHITE} castShadow receiveShadow />
      <group position={[0, 0.07, 0]}>{children}</group>
    </group>
  );
}

// ─── Central octagonal platform with counter-rotating glowing rings ───────────

function CentralPlatform({ clk }: { clk: MutableRefObject<number> }) {
  const r1 = useRef<THREE.Mesh>(null!);
  const r2 = useRef<THREE.Mesh>(null!);
  const r3 = useRef<THREE.Mesh>(null!);
  const m1 = useRef<THREE.MeshBasicMaterial>(null!);
  const m2 = useRef<THREE.MeshBasicMaterial>(null!);

  useFrame(() => {
    const t = clk.current;
    r1.current.rotation.y =  t * 0.44;
    r2.current.rotation.y = -t * 0.30;
    r3.current.rotation.y =  t * 0.18;
    m1.current.opacity = 0.6 + 0.4 * Math.sin(t * 1.9);
    m2.current.opacity = 0.4 + 0.3 * Math.sin(t * 1.4 + 1.1);
  });

  return (
    <group>
      {/* Three deck layers */}
      {([
        [1.26, 0.12, 0, 8, M_WHITE],
        [1.00, 0.14, 0.13, 8, M_SHELL],
        [0.76, 0.14, 0.27, 8, M_WHITE],
      ] as const).map(([r, h, y, seg, mat], i) => (
        <group key={i} position={[0, y as number, 0]}>
          <mesh castShadow receiveShadow material={mat as THREE.Material}>
            <cylinderGeometry args={[r as number, r as number, h as number, seg as number]} />
          </mesh>
          <mesh position={[0, (h as number) / 2 + 0.004, 0]}>
            <cylinderGeometry args={[(r as number) + 0.012, (r as number) + 0.012, 0.007, seg as number]} />
            <meshBasicMaterial color="#c8f5e0" transparent opacity={0.38} toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* Outer green ring – slow */}
      <mesh ref={r1} position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.32, 0.026, 8, 64]} />
        <meshBasicMaterial ref={m1} color="#22d47a" transparent opacity={0.85} toneMapped={false} />
      </mesh>
      {/* Cyan ring – counter */}
      <mesh ref={r2} position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.04, 0.018, 8, 56]} />
        <meshBasicMaterial ref={m2} color="#4de8d0" transparent opacity={0.6} toneMapped={false} />
      </mesh>
      {/* White inner ring */}
      <mesh ref={r3} position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.80, 0.011, 6, 48]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.32} toneMapped={false} />
      </mesh>
    </group>
  );
}

// ─── Glass Brain ──────────────────────────────────────────────────────────────

function GlassBrain({ clk }: { clk: MutableRefObject<number> }) {
  const grp  = useRef<THREE.Group>(null!);
  const glow = useRef<THREE.MeshBasicMaterial>(null!);
  const nets = useRef<THREE.Group>(null!);

  /* neural-line geometry – built once */
  const neuralGeo = useMemo(() => {
    const R = 0.42;
    const nodes: THREE.Vector3[] = Array.from({ length: 18 }, (_, i) => {
      const phi   = Math.acos(-1 + (2 * i) / 17);
      const theta = Math.sqrt(18 * Math.PI) * phi;
      return new THREE.Vector3(
        R * Math.sin(phi) * Math.cos(theta),
        R * Math.cos(phi),
        R * Math.sin(phi) * Math.sin(theta),
      );
    });
    const pts: THREE.Vector3[] = [];
    for (let a = 0; a < nodes.length; a++)
      for (let b = a + 1; b < nodes.length; b++)
        if (nodes[a].distanceTo(nodes[b]) < 0.52)
          pts.push(nodes[a].clone(), nodes[b].clone());
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  useFrame(() => {
    const t = clk.current;
    grp.current.position.y  = 1.08 + Math.sin(t * 0.9) * 0.08;
    glow.current.opacity     = 0.5  + 0.3 * Math.sin(t * 1.4);
    nets.current.rotation.y  = t * 0.22;
  });

  const NODE_POS: [number, number, number][] = [
    [0.4, 0.1, 0.1], [-0.38, 0.14, -0.08], [0.1, 0.42, 0.06],
    [0.08, -0.4, 0.1], [-0.1, 0.1, 0.42],  [0.3, -0.28, 0.2], [-0.2, 0.3, 0.28],
  ];

  return (
    <group ref={grp}>
      {/* Glass cylinder */}
      <mesh material={M_GLASS} castShadow>
        <cylinderGeometry args={[0.52, 0.52, 1.0, 32]} />
      </mesh>
      {/* Caps */}
      {[-0.5, 0.5].map((y) => (
        <mesh key={y} position={[0, y, 0]} material={M_GLASS2}>
          <cylinderGeometry args={[0.52, 0.52, 0.04, 32]} />
        </mesh>
      ))}
      {/* Glowing rings on the cylinder */}
      {[-0.28, 0, 0.28].map((y, i) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.525, 0.009, 6, 48]} />
          <primitive object={i === 1 ? M_GREEN : M_CYAN} attach="material" />
        </mesh>
      ))}
      {/* Brain sphere */}
      <mesh>
        <sphereGeometry args={[0.42, 32, 24]} />
        <meshPhysicalMaterial color="#e8f5ef" roughness={0.35} clearcoat={0.6} clearcoatRoughness={0.1} envMapIntensity={0.9} />
      </mesh>
      {/* Neural network lines */}
      <group ref={nets}>
        <lineSegments geometry={neuralGeo}>
          <lineBasicMaterial color="#22d47a" transparent opacity={0.65} toneMapped={false} />
        </lineSegments>
        {NODE_POS.map((p, i) => (
          <mesh key={i} position={p}>
            <sphereGeometry args={[0.022, 8, 6]} />
            <primitive object={i % 2 === 0 ? M_GREEN : M_CYAN} attach="material" />
          </mesh>
        ))}
      </group>
      {/* Inner ambient glow (back-side) */}
      <mesh>
        <sphereGeometry args={[0.46, 16, 12]} />
        <meshBasicMaterial ref={glow} color="#c8f5e0" transparent opacity={0.6} toneMapped={false} side={THREE.BackSide} />
      </mesh>
    </group>
  );
}

// ─── Cloud node ───────────────────────────────────────────────────────────────

function CloudNode({ clk }: { clk: MutableRefObject<number> }) {
  const grp = useRef<THREE.Group>(null!);
  useFrame(() => {
    grp.current.position.y = Math.sin(clk.current * 0.72 + 0.5) * 0.065;
  });
  return (
    <group ref={grp}>
      {/* Cloud body – overlapping spheres + capsule base */}
      {([
        [[0, 0.26, 0], 0.26], [[-0.22, 0.14, 0], 0.19], [[0.22, 0.14, 0], 0.21],
      ] as [[number,number,number], number][]).map(([pos, r], i) => (
        <mesh key={i} position={pos} material={M_GLASS}>
          <sphereGeometry args={[r, 22, 14]} />
        </mesh>
      ))}
      <mesh position={[0, 0.1, 0]} material={M_GLASS}>
        <capsuleGeometry args={[0.14, 0.4, 8, 16]} />
      </mesh>
      {/* Green rim rings */}
      {([
        { p: [0, 0.26, 0] as [number,number,number], r: 0.267, m: M_GREEN },
        { p: [-0.22, 0.14, 0] as [number,number,number], r: 0.196, m: M_CYAN },
      ].map(({ p, r, m }, i) => (
        <mesh key={i} position={p} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 0.009, 6, 32]} />
          <primitive object={m} attach="material" />
        </mesh>
      )))}
      {/* Upload arrow */}
      <mesh position={[0, -0.06, 0.19]}>
        <cylinderGeometry args={[0.025, 0.025, 0.21, 8]} />
        <primitive object={M_GREEN} attach="material" />
      </mesh>
      <mesh position={[0, 0.06, 0.19]}>
        <coneGeometry args={[0.055, 0.1, 8]} />
        <primitive object={M_GREEN} attach="material" />
      </mesh>
    </group>
  );
}

// ─── Database node ────────────────────────────────────────────────────────────

function DatabaseNode({ clk }: { clk: MutableRefObject<number> }) {
  const grp  = useRef<THREE.Group>(null!);
  const edgeMat = useRef<THREE.MeshBasicMaterial>(null!);
  useFrame(() => {
    grp.current.position.y = Math.sin(clk.current * 0.65 + 1.2) * 0.055;
    if (edgeMat.current) edgeMat.current.opacity = 0.4 + 0.3 * Math.sin(clk.current * 1.6 + 0.8);
  });
  return (
    <group ref={grp}>
      {[0, 0.22, 0.44, 0.62].map((y, i) => (
        <group key={i} position={[0, y, 0]}>
          <mesh castShadow material={i === 0 || i === 3 ? M_SHELL : M_WHITE}>
            <cylinderGeometry args={[0.38, 0.38, 0.17, 24]} />
          </mesh>
          <mesh position={[0, 0.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.385, 0.007, 6, 32]} />
            <meshBasicMaterial ref={i === 1 ? edgeMat : undefined} color="#4de8d0" transparent opacity={0.5} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.38, 0.012, 6, 32]} />
        <primitive object={M_GREEN} attach="material" />
      </mesh>
    </group>
  );
}

// ─── Shield node ──────────────────────────────────────────────────────────────

function ShieldNode({ clk }: { clk: MutableRefObject<number> }) {
  const grp  = useRef<THREE.Group>(null!);
  const glow = useRef<THREE.MeshBasicMaterial>(null!);

  const shieldShape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.5);
    s.bezierCurveTo( 0.38, 0.5,  0.42, 0.26, 0.42,  0.1);
    s.bezierCurveTo( 0.42, -0.22, 0.2, -0.44, 0,    -0.52);
    s.bezierCurveTo(-0.2,  -0.44,-0.42,-0.22,-0.42,  0.1);
    s.bezierCurveTo(-0.42,  0.26,-0.38, 0.5,  0,     0.5);
    return s;
  }, []);

  const shieldGeo  = useMemo(() => new THREE.ShapeGeometry(shieldShape, 24), [shieldShape]);
  const edgesGeo   = useMemo(() => new THREE.EdgesGeometry(shieldGeo), [shieldGeo]);
  const checkGeo   = useMemo(() => {
    const pts = [
      new THREE.Vector3(-0.14,  0.0, 0.01),
      new THREE.Vector3(-0.04, -0.11,0.01),
      new THREE.Vector3(-0.04, -0.11,0.01),
      new THREE.Vector3( 0.17,  0.12,0.01),
    ];
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  useFrame(() => {
    grp.current.position.y = Math.sin(clk.current * 0.7 + 2.4) * 0.065;
    if (glow.current) glow.current.opacity = 0.5 + 0.4 * Math.sin(clk.current * 1.5 + 1.0);
  });

  return (
    <group ref={grp}>
      {/* Glass shield */}
      <mesh geometry={shieldGeo} position={[0, 0.14, 0]}>
        <meshPhysicalMaterial color="#b8f0dc" roughness={0} metalness={0} transmission={0.75}
          transparent opacity={0.72} thickness={0.3} clearcoat={1} envMapIntensity={1.2} side={THREE.DoubleSide} />
      </mesh>
      {/* Green glow fill on back */}
      <mesh geometry={shieldGeo} position={[0, 0.14, -0.01]}>
        <meshBasicMaterial ref={glow} color="#22d47a" transparent opacity={0.55} toneMapped={false} side={THREE.BackSide} />
      </mesh>
      {/* Green edge line */}
      <lineSegments geometry={edgesGeo} position={[0, 0.14, 0.015]}>
        <lineBasicMaterial color="#22d47a" transparent opacity={0.85} toneMapped={false} />
      </lineSegments>
      {/* Checkmark */}
      <lineSegments geometry={checkGeo} position={[0, 0.08, 0.03]}>
        <lineBasicMaterial color="#22d47a" toneMapped={false} />
      </lineSegments>
    </group>
  );
}

// ─── Magnifier node ───────────────────────────────────────────────────────────

function MagnifierNode({ clk }: { clk: MutableRefObject<number> }) {
  const grp = useRef<THREE.Group>(null!);
  useFrame(() => {
    grp.current.position.y = Math.sin(clk.current * 0.78 + 3.5) * 0.065;
    grp.current.rotation.z = Math.sin(clk.current * 0.4) * 0.055;
  });
  return (
    <group ref={grp} rotation={[0, 0, -0.4]}>
      {/* Outer ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.30, 0.038, 12, 40]} />
        <primitive object={M_GREEN} attach="material" />
      </mesh>
      {/* Glass lens */}
      <mesh>
        <circleGeometry args={[0.26, 32]} />
        <meshPhysicalMaterial color="#c8f5e0" roughness={0} metalness={0} transmission={0.9}
          transparent opacity={0.55} thickness={0.2} clearcoat={1} envMapIntensity={1} side={THREE.DoubleSide} />
      </mesh>
      {/* Inner ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.16, 0.014, 8, 32]} />
        <primitive object={M_CYAN} attach="material" />
      </mesh>
      {/* Handle */}
      <mesh position={[0.26, -0.26, 0]} rotation={[0, 0, Math.PI / 4]}>
        <capsuleGeometry args={[0.025, 0.28, 6, 12]} />
        <primitive object={M_GREEN} attach="material" />
      </mesh>
    </group>
  );
}

// ─── Gear node ────────────────────────────────────────────────────────────────

function GearNode({ clk }: { clk: MutableRefObject<number> }) {
  const outer = useRef<THREE.Group>(null!);
  const inner = useRef<THREE.Group>(null!);
  useFrame(() => {
    outer.current.rotation.y =  clk.current * 0.5;
    inner.current.rotation.y = -clk.current * 0.8;
  });
  return (
    <group>
      <group ref={outer}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.30, 0.06, 8, 48]} />
          <primitive object={M_SHELL} attach="material" />
        </mesh>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.37, 0, Math.sin(a) * 0.37]} rotation={[Math.PI / 2, 0, a]}>
              <boxGeometry args={[0.08, 0.04, 0.09]} />
              <primitive object={M_SHELL} attach="material" />
            </mesh>
          );
        })}
      </group>
      <group ref={inner}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.04, 20]} />
          <primitive object={M_WHITE} attach="material" />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.14, 0.012, 6, 24]} />
          <primitive object={M_GREEN} attach="material" />
        </mesh>
      </group>
    </group>
  );
}

// ─── Stacked glass cubes ──────────────────────────────────────────────────────

function StackedCubes({ clk, phase = 0, scale = 1 }: { clk: MutableRefObject<number>; phase?: number; scale?: number }) {
  const grp  = useRef<THREE.Group>(null!);
  const geos = useMemo(() => [
    rbGeo(0.34 * scale, 0.34 * scale, 0.34 * scale, 0.04),
    rbGeo(0.26 * scale, 0.26 * scale, 0.26 * scale, 0.03),
    rbGeo(0.18 * scale, 0.18 * scale, 0.18 * scale, 0.025),
  ], [scale]);
  const edges = useMemo(() => geos.map((g) => new THREE.EdgesGeometry(g)), [geos]);

  useFrame(() => {
    const t = clk.current;
    grp.current.position.y = Math.sin(t * 0.6 + phase) * 0.055;
    grp.current.rotation.y = Math.sin(t * 0.22 + phase) * 0.12;
  });

  const colors = ["#c8f5e0", "#a0eacc", "#7de0bb"] as const;
  const heights = [0.17 * scale, 0.44 * scale, 0.65 * scale];

  return (
    <group ref={grp}>
      {geos.map((geo, i) => (
        <group key={i} position={[0, heights[i], 0]}>
          <mesh geometry={geo}>
            <meshPhysicalMaterial color={colors[i]} roughness={0} metalness={0}
              transmission={0.8 - i * 0.05} transparent opacity={0.68 - i * 0.04}
              thickness={0.3} clearcoat={1} envMapIntensity={1.1} />
          </mesh>
          <lineSegments geometry={edges[i]}>
            <lineBasicMaterial color={i === 0 ? "#22d47a" : "#4de8d0"} transparent opacity={0.55} toneMapped={false} />
          </lineSegments>
        </group>
      ))}
    </group>
  );
}

// ─── Tiny floating cube ───────────────────────────────────────────────────────

function FloatCube({ pos, clk, speed = 1, phase = 0 }: {
  pos: [number, number, number]; clk: MutableRefObject<number>; speed?: number; phase?: number;
}) {
  const ref = useRef<THREE.Group>(null!);
  const geo = useMemo(() => rbGeo(0.14, 0.14, 0.14, 0.02), []);
  const edgesGeo = useMemo(() => new THREE.EdgesGeometry(geo), [geo]);

  useFrame(() => {
    if (!ref.current) return;
    const t = clk.current;
    ref.current.position.set(pos[0], pos[1] + Math.sin(t * speed + phase) * 0.08, pos[2]);
    ref.current.rotation.y = t * speed * 0.3;
    ref.current.rotation.x = t * speed * 0.18;
  });

  return (
    <group ref={ref} position={pos}>
      <mesh>
        <primitive object={geo} attach="geometry" />
        <meshPhysicalMaterial color="#e0faf0" roughness={0.1} transmission={0.85}
          transparent opacity={0.65} thickness={0.15} clearcoat={1} />
      </mesh>
      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial color="#4de8d0" transparent opacity={0.5} toneMapped={false} />
      </lineSegments>
    </group>
  );
}

// ─── Single connection segment (from → to) with two travelling particles ──────

function ConnLine({ from, to, clk, offset = 0, cyan = false }: {
  from: [number, number, number];
  to:   [number, number, number];
  clk:  MutableRefObject<number>;
  offset?: number;
  cyan?: boolean;
}) {
  const p1 = useRef<THREE.Mesh>(null!);
  const p2 = useRef<THREE.Mesh>(null!);
  const fv  = useMemo(() => new THREE.Vector3(...from), [from]);
  const tv  = useMemo(() => new THREE.Vector3(...to),   [to]);
  const geo = useMemo(() => new THREE.BufferGeometry().setFromPoints([fv, tv]), [fv, tv]);
  const lineMat = cyan ? M_LINE_C : M_LINE_G;
  const dotMat  = cyan ? M_CYAN   : M_GREEN;

  const lineObj = useMemo(() => new THREE.Line(geo, lineMat), [geo, lineMat]);

  useFrame(() => {
    const t = clk.current;
    const a = ((t * 0.38 + offset)        % 1 + 1) % 1;
    const b = ((t * 0.38 + offset + 0.52) % 1 + 1) % 1;
    p1.current?.position.lerpVectors(fv, tv, a);
    p2.current?.position.lerpVectors(fv, tv, b);
  });

  return (
    <group>
      <primitive object={lineObj} />
      <mesh ref={p1}>
        <sphereGeometry args={[0.027, 6, 4]} />
        <primitive object={dotMat} attach="material" />
      </mesh>
      <mesh ref={p2}>
        <sphereGeometry args={[0.020, 6, 4]} />
        <primitive object={dotMat} attach="material" />
      </mesh>
    </group>
  );
}

// ─── Pulsing relay node dot ───────────────────────────────────────────────────

function RelayDot({ pos, clk, phase = 0 }: { pos: [number,number,number]; clk: MutableRefObject<number>; phase?: number }) {
  const mat = useRef<THREE.MeshBasicMaterial>(null!);
  useFrame(() => {
    if (mat.current) mat.current.opacity = 0.45 + 0.55 * Math.sin(clk.current * 2.1 + phase);
  });
  return (
    <mesh position={pos}>
      <sphereGeometry args={[0.038, 8, 6]} />
      <meshBasicMaterial ref={mat} color="#22d47a" transparent opacity={0.8} toneMapped={false} />
    </mesh>
  );
}

// ─── Camera parallax ──────────────────────────────────────────────────────────

function CameraRig({ calm }: { calm: boolean }) {
  const mx = useRef(0), my = useRef(0);
  useEffect(() => {
    if (calm || typeof window === "undefined") return;
    const h = (e: MouseEvent) => {
      mx.current = (e.clientX / window.innerWidth  - 0.5) * 2;
      my.current = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", h, { passive: true });
    return () => window.removeEventListener("mousemove", h);
  }, [calm]);

  useFrame(({ camera }) => {
    if (calm) return;
    camera.position.x += (mx.current * 0.38  - camera.position.x) * 0.045;
    camera.position.y += (-my.current * 0.22 - (camera.position.y - 5.2)) * 0.045;
    camera.lookAt(0, 0.3, 0);
  });
  return null;
}

// ─── Full scene ───────────────────────────────────────────────────────────────

function Scene({ calm, small }: { calm: boolean; small: boolean }) {
  const clk = useRef(0);
  useFrame((_, dtRaw) => { clk.current += Math.min(dtRaw, 0.05); });

  /* ── world-space centres of each tile group ── */
  const TH = 0.07; // half tile height offset
  const C:     [number,number,number] = [ 0.0, TH + 0.26, 0.0];
  const CLOUD: [number,number,number] = [-2.0, TH + 0.30,-2.0];
  const DB:    [number,number,number] = [ 2.1, TH + 0.40,-2.1];
  const SHLD:  [number,number,number] = [ 2.3, TH + 0.30, 0.4];
  const MAG:   [number,number,number] = [-2.0, TH + 0.30, 1.6];
  const GEAR:  [number,number,number] = [ 0.0, TH + 0.20, 2.2];
  const STACK: [number,number,number] = [-2.1, TH + 0.30, 0.1];

  /* relay mid-points (halfway, same height) */
  const mid = (a: [number,number,number], b: [number,number,number]): [number,number,number] =>
    [(a[0]+b[0])/2, 0.20, (a[2]+b[2])/2];

  const R_CLOUD = mid(C, CLOUD);
  const R_DB    = mid(C, DB);
  const R_SHLD  = mid(C, SHLD);
  const R_MAG   = mid(C, MAG);
  const R_GEAR  = mid(C, GEAR);
  const R_STACK = mid(C, STACK);

  const FLOATERS: { pos:[number,number,number]; spd:number; ph:number }[] = [
    { pos:[ 1.1, 0.5,-1.6], spd:0.9,  ph:0.4  },
    { pos:[-0.4, 0.4,-1.8], spd:1.1,  ph:1.2  },
    { pos:[ 1.6, 0.4, 1.0], spd:0.8,  ph:2.2  },
    { pos:[-1.5, 0.3,-1.2], spd:1.0,  ph:3.1  },
    { pos:[ 0.8, 0.5, 2.0], spd:0.85, ph:0.8  },
    { pos:[-0.9, 0.4, 2.1], spd:1.2,  ph:1.9  },
    { pos:[ 2.6, 0.3,-0.8], spd:0.75, ph:2.8  },
    { pos:[-2.6, 0.3, 0.9], spd:1.05, ph:0.1  },
  ];

  return (
    <group>
      {/* ── Connection lines: centre → relay → node ── */}
      <ConnLine from={C} to={R_CLOUD} clk={clk} offset={0.00}             />
      <ConnLine from={R_CLOUD} to={CLOUD} clk={clk} offset={0.50}             />

      <ConnLine from={C} to={R_DB}    clk={clk} offset={0.17} cyan />
      <ConnLine from={R_DB}    to={DB}    clk={clk} offset={0.67} cyan />

      <ConnLine from={C} to={R_SHLD}  clk={clk} offset={0.33}             />
      <ConnLine from={R_SHLD}  to={SHLD}  clk={clk} offset={0.83}             />

      <ConnLine from={C} to={R_MAG}   clk={clk} offset={0.50} cyan />
      <ConnLine from={R_MAG}   to={MAG}   clk={clk} offset={0.00} cyan />

      <ConnLine from={C} to={R_GEAR}  clk={clk} offset={0.66}             />
      <ConnLine from={R_GEAR}  to={GEAR}  clk={clk} offset={0.16}             />

      <ConnLine from={C} to={R_STACK} clk={clk} offset={0.82} cyan />
      <ConnLine from={R_STACK} to={STACK} clk={clk} offset={0.32} cyan />

      {/* ── Relay dots ── */}
      {[R_CLOUD, R_DB, R_SHLD, R_MAG, R_GEAR, R_STACK].map((p, i) => (
        <RelayDot key={i} pos={p} clk={clk} phase={i * 1.05} />
      ))}

      {/* ── Scatter cubes (desktop only) ── */}
      {!small && FLOATERS.map((f, i) => (
        <FloatCube key={i} pos={f.pos} clk={clk} speed={f.spd} phase={f.ph} />
      ))}

      {/* ── Central platform + Brain ── */}
      <group position={[0, 0, 0]}>
        <Tile s={2.2}>
          <CentralPlatform clk={clk} />
          <GlassBrain clk={clk} />
        </Tile>
      </group>

      {/* ── Cloud (upper-left) ── */}
      <group position={[-2.0, 0, -2.0]}>
        <Tile s={1.5}><CloudNode clk={clk} /></Tile>
      </group>

      {/* ── Database (upper-right) ── */}
      <group position={[2.1, 0, -2.1]}>
        <Tile s={1.5}><DatabaseNode clk={clk} /></Tile>
      </group>

      {/* ── Shield (right) ── */}
      <group position={[2.3, 0, 0.4]}>
        <Tile s={1.4}><ShieldNode clk={clk} /></Tile>
      </group>

      {/* ── Magnifier (lower-left) ── */}
      <group position={[-2.0, 0, 1.6]}>
        <Tile s={1.4}><MagnifierNode clk={clk} /></Tile>
      </group>

      {/* ── Gear (bottom-centre) ── */}
      <group position={[0.0, 0, 2.2]}>
        <Tile s={1.3}><GearNode clk={clk} /></Tile>
      </group>

      {/* ── Stacked cubes (left) ── */}
      <group position={[-2.1, 0, 0.1]}>
        <Tile s={1.5}><StackedCubes clk={clk} phase={0.6} /></Tile>
      </group>

      {/* ── Extra cube cluster (upper-centre, matches reference) ── */}
      <group position={[1.0, 0, -1.4]}>
        <Tile s={1.0}><StackedCubes clk={clk} phase={1.8} scale={0.78} /></Tile>
      </group>

      {/* ── Floor shadow receiver ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.09, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshPhysicalMaterial color="#f5f9f7" roughness={0.9} transparent opacity={0.25} />
      </mesh>
    </group>
  );
}

// ─── Root export ──────────────────────────────────────────────────────────────

export default function AIEcosystem({
  webkit, small, calm, active,
}: {
  webkit: boolean; small: boolean; calm: boolean; active: boolean;
}) {
  const maxDpr = Math.min(
    typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1,
    small ? 1.4 : 1.8,
  );
  const [dpr, setDpr] = useState(maxDpr);

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={dpr}
      shadows
      camera={{ position: [0, 5.2, 7.8], fov: 38 }}
      gl={{
        antialias: true,
        alpha: true,
        stencil: false,
        powerPreference: webkit ? "default" : "high-performance",
      }}
      onCreated={({ camera, gl }) => {
        camera.lookAt(0, 0.3, 0);
        gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
        gl.domElement.addEventListener("webglcontextlost", (e) => e.preventDefault(), false);
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      <PerformanceMonitor
        bounds={(hz) => (hz > 90 ? [50, 80] : [45, 58])}
        flipflops={4}
        onDecline={() => setDpr((d) => Math.max(1, +(d - 0.25).toFixed(2)))}
        onIncline={() => setDpr((d) => Math.min(maxDpr, +(d + 0.25).toFixed(2)))}
      >
        {/* Lighting — soft studio, clean white aesthetic */}
        <ambientLight intensity={0.65} color="#f0fff8" />
        <directionalLight
          position={[4, 7, 5]} intensity={1.8} color="#ffffff" castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-near={0.5} shadow-camera-far={25}
          shadow-camera-left={-7} shadow-camera-right={7}
          shadow-camera-top={7}  shadow-camera-bottom={-7}
        />
        <directionalLight position={[-5, 4, -3]} intensity={0.9} color="#e0fbf0" />
        <pointLight position={[0, 3.5, 2]}   intensity={18} distance={10} color="#34d399" />
        <pointLight position={[2.5, 2, -2.5]} intensity={12} distance={8}  color="#67e8f9" />
        <pointLight position={[-2.5,1.5, 2]}  intensity={8}  distance={8}  color="#86efac" />

        <Environment resolution={128} frames={1}>
          <Lightformer form="rect"  intensity={3.0} position={[0, 6, 4]}   scale={[8, 2, 1]}   color="#ffffff" />
          <Lightformer form="rect"  intensity={1.8} position={[-6, 2, 2]}  rotation-y={Math.PI / 2}  scale={[5, 3, 1]} color="#d1fae5" />
          <Lightformer form="rect"  intensity={2.2} position={[6, 1, 1]}   rotation-y={-Math.PI / 2} scale={[5, 3, 1]} color="#cffafe" />
          <Lightformer form="ring"  intensity={1.0} position={[0, -3, 0]}  scale={[8, 8, 1]}   color="#ffffff" />
        </Environment>

        <Suspense fallback={null}>
          <Scene calm={calm} small={small} />
        </Suspense>

        {!calm && <CameraRig calm={calm} />}
      </PerformanceMonitor>
    </Canvas>
  );
}
