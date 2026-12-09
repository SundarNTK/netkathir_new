import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Everything the film's timeline can move in the 3D layer. All values run 0 → 1. */
export type StageState = {
  light: number; // house light on the closed curtain
  spot: number; // the follow spot on the curtain
  open: number; // curtains drawn back and tied
  eleven: number; // the gold 11 turning into place
  sweep: number; // a highlight crossing the 11
  confetti: number; // gold foil falling
  fade: number; // the 11 and the foil leaving (for the AI transition)
};

const TIE = 0.37; // height of the tie-back, from the bottom

/** Half-width of a drawn curtain at height v: pinched at the tie, fuller above and below. Same formula as the shader. */
const drawn = (v: number, stack: number) => {
  const d = v - TIE;
  const k = Math.pow(Math.abs(d) / (d > 0 ? 1 - TIE : TIE), 0.7);
  return stack * (0.55 + k * (d > 0 ? 0.8 : 0.55));
};

const VERT = /* glsl */ `
uniform float uW, uH, uStack, uSide, uOpen, uTime, uAmp;
varying vec2 vUv; varying vec3 vN; varying float vPhase; varying vec2 vPos;
const float TIE = ${TIE.toFixed(2)};
void main(){
  float u = uv.x, v = uv.y;
  // the hem is heavy: the bottom starts and stops after the top
  float o = clamp(uOpen * 1.3 - (1.0 - v) * 0.3, 0.0, 1.0);
  o = o * o * (3.0 - 2.0 * o);
  float d = v - TIE;
  float k = pow(abs(d) / (d > 0.0 ? 1.0 - TIE : TIE), 0.7);
  float shut = uW * 0.5 + 14.0;
  float tied = uStack * (0.55 + k * (d > 0.0 ? 0.8 : 0.55));
  float w = mix(shut, tied, o);
  float m = uW * 0.04 + 20.0;
  float x = uSide * (uW * 0.5 + m - u * (w + m));
  float moving = sin(o * 3.14159);
  float sway = sin(v * 5.0 - uTime * 2.2) * moving * 14.0 * (1.0 - v);
  float ph = u * 58.0 + sin(u * 13.0 + 1.3) * 1.1 + sin(v * 3.2 + uTime * 0.5) * 0.28 * u + moving * sin(v * 7.0) * 0.8;
  float amp = uAmp * (1.0 + o * 0.35) * (0.8 + 0.2 * (1.0 - v));
  float z = sin(ph) * amp + sin(ph * 2.3 + 1.7) * amp * 0.22;
  float dz = (cos(ph) * amp + cos(ph * 2.3 + 1.7) * amp * 0.5) * 58.0;
  float slope = clamp(uSide * dz / (w + m), -2.6, 2.6);
  vN = normalize(vec3(slope, 0.0, 1.0));
  vPhase = ph; vUv = uv;
  vec3 p = vec3(x + uSide * sway, (v - 0.5) * (uH + 30.0), z);
  vPos = vec2(x / uW, v - 0.5);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const FRAG = /* glsl */ `
uniform float uLight, uSpot, uOpen, uTime;
varying vec2 vUv; varying vec3 vN; varying float vPhase; varying vec2 vPos;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec3 n = normalize(vN);
  vec3 L = normalize(vec3(0.32, 0.4, 0.86));
  float diff = max(dot(n, L), 0.0);
  float rim = pow(1.0 - n.z, 1.4);          // velvet lights up on the sides of a fold
  float ao = 0.42 + 0.58 * smoothstep(-1.0, 0.9, sin(vPhase));
  vec3 deep = vec3(0.008, 0.055, 0.037);
  vec3 body = vec3(0.045, 0.255, 0.165);
  vec3 sheen = vec3(0.33, 0.72, 0.50);
  vec3 col = mix(deep, body, pow(diff, 2.2)) * ao + sheen * rim * 0.30 * ao;
  // nap of the fabric
  col *= 0.94 + 0.12 * hash(floor(gl_FragCoord.xy * 0.7));
  vec2 sp = vec2(vPos.x - sin(uTime * 0.7) * 0.16, (vPos.y + 0.02) * 0.9);
  float spot = exp(-dot(sp, sp) * 15.0);
  float house = mix(0.55, 1.18, uOpen);
  col *= uLight * house * (0.8 + 0.35 * smoothstep(0.55, -0.25, vPos.y * -1.0)) + spot * uSpot * 1.5 * (1.0 - uOpen);
  col += vec3(0.30, 0.22, 0.07) * spot * uSpot * diff * (1.0 - uOpen) * 0.35;
  // gold braid along the hem and the leading edge
  float hem = max(smoothstep(0.027, 0.025, vUv.y) * smoothstep(0.018, 0.020, vUv.y), smoothstep(0.988, 0.992, vUv.x) * smoothstep(0.0, 0.08, uOpen)); // edge braid only once they part
  vec3 gold = vec3(0.86, 0.66, 0.26) * (0.35 + 0.9 * diff * diff) * (0.4 + 0.6 * max(uLight, uSpot));
  col = mix(col, gold, hem);
  gl_FragColor = vec4(col, 1.0);
}`;

/** A serif numeral one, 1 unit tall, standing on y = 0. */
function oneShape() {
  const s = new THREE.Shape();
  s.moveTo(-0.27, 0);
  s.lineTo(0.27, 0);
  s.lineTo(0.27, 0.045);
  s.bezierCurveTo(0.15, 0.06, 0.115, 0.09, 0.115, 0.19);
  s.lineTo(0.115, 1);
  s.lineTo(0.035, 1);
  s.bezierCurveTo(-0.05, 0.9, -0.15, 0.845, -0.27, 0.815);
  s.lineTo(-0.27, 0.765);
  s.bezierCurveTo(-0.2, 0.765, -0.15, 0.775, -0.105, 0.795);
  s.lineTo(-0.105, 0.19);
  s.bezierCurveTo(-0.105, 0.09, -0.15, 0.06, -0.27, 0.045);
  s.closePath();
  return s;
}

export function createStage(canvas: HTMLCanvasElement, state: StageState, slot: () => HTMLElement | null) {
  const small = window.innerWidth < 800;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  let ratio = Math.min(window.devicePixelRatio || 1, 1.25);
  renderer.setPixelRatio(ratio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 10, 40000);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.03).texture;
  scene.environment = env;
  const key = new THREE.DirectionalLight(0xfff1d0, 1.6);
  key.position.set(0.4, 0.8, 1);
  const glide = new THREE.DirectionalLight(0xffffff, 0);
  scene.add(key, glide);

  let W = 1;
  let H = 1;

  // ---- curtains
  const geo = new THREE.PlaneGeometry(1, 1, small ? 150 : 260, 70);
  const curtains = [-1, 1].map((side) => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      side: THREE.DoubleSide,
      uniforms: { uW: { value: 1 }, uH: { value: 1 }, uStack: { value: 1 }, uSide: { value: side }, uOpen: { value: 0 }, uTime: { value: 0 }, uLight: { value: 0 }, uSpot: { value: 0 }, uAmp: { value: 20 } },
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mat;
  });

  // ---- gold
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xdda23a, metalness: 1, roughness: 0.17, envMapIntensity: 1.2, transparent: true });
  const eleven = new THREE.Group();
  const oneGeo = new THREE.ExtrudeGeometry(oneShape(), { depth: 0.13, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.022, bevelSegments: 6, curveSegments: 24 });
  oneGeo.translate(0, -0.5, -0.065);
  [-0.31, 0.31].forEach((x) => {
    const m = new THREE.Mesh(oneGeo, goldMat);
    m.position.x = x;
    eleven.add(m);
  });
  scene.add(eleven);

  // ---- gold rope tie-backs
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.85, roughness: 0.38, transparent: true });
  const ties = new THREE.Group();
  scene.add(ties);
  let ropeGeos: THREE.BufferGeometry[] = [];
  const buildTies = (stack: number, amp: number) => {
    ties.clear();
    ropeGeos.forEach((g) => g.dispose());
    ropeGeos = [];
    const y = (TIE - 0.5) * H;
    const w = drawn(TIE, stack);
    const r = Math.max(3, stack * 0.036);
    [-1, 1].forEach((side) => {
      const outer = side * (W / 2 + 20);
      const inner = side * (W / 2 - w);
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(outer, y + stack * 0.2, amp),
        new THREE.Vector3((outer + inner) / 2, y - stack * 0.05, amp * 2.4),
        new THREE.Vector3(inner, y + stack * 0.02, amp * 1.6),
      ]);
      const rope = new THREE.TubeGeometry(curve, 40, r, 10);
      const head = new THREE.SphereGeometry(r * 2, 16, 12);
      const skirt = new THREE.CylinderGeometry(r * 1.3, r * 3, stack * 0.36, 24, 1, true);
      ropeGeos.push(rope, head, skirt);
      const hx = inner + side * r * 2;
      const a = new THREE.Mesh(rope, ropeMat);
      const b = new THREE.Mesh(head, ropeMat);
      b.position.set(hx, y - stack * 0.12, amp * 2);
      const c = new THREE.Mesh(skirt, ropeMat);
      c.position.set(hx, y - stack * 0.31, amp * 2);
      ties.add(a, b, c);
    });
  };

  // ---- gold foil: thin metal flakes that tumble as they fall, so each one flashes as it turns to the light
  const N = small ? 70 : 170;
  const flakeGeo = new THREE.PlaneGeometry(1, 0.62);
  const flakeMat = new THREE.MeshStandardMaterial({ color: 0xf0c35a, metalness: 1, roughness: 0.28, side: THREE.DoubleSide, transparent: true });
  const foil = new THREE.InstancedMesh(flakeGeo, flakeMat, N);
  foil.frustumCulled = false;
  scene.add(foil);
  const rnd = (i: number, n: number) => {
    const v = Math.sin(i * 91.7 + n * 47.3) * 43758.5453;
    return v - Math.floor(v);
  };
  const dummy = new THREE.Object3D();

  const resize = () => {
    // the size of the canvas as drawn, not window.innerHeight: on iPhone the two differ while the toolbar is moving,
    // and the 11 would then be placed against a different height than the text it sits between
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // one world unit is one CSS pixel at z = 0
    camera.position.set(0, 0, H / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    camera.updateProjectionMatrix();
    const stack = W < H ? W * 0.062 : Math.min(W * 0.115, H * 0.24);
    const amp = THREE.MathUtils.clamp(W * 0.014, 9, 24);
    curtains.forEach((m) => {
      m.uniforms.uW.value = W;
      m.uniforms.uH.value = H;
      m.uniforms.uStack.value = stack;
      m.uniforms.uAmp.value = amp;
    });
    buildTies(stack, amp);
  };
  resize();

  let t = 0;
  const render = (dt: number) => {
    // follows the real canvas size even when the browser did not send a resize event (iPhone toolbar)
    if (canvas.clientHeight && (canvas.clientHeight !== H || canvas.clientWidth !== W)) resize();
    t += dt;
    curtains.forEach((m) => {
      m.uniforms.uTime.value = t;
      m.uniforms.uOpen.value = state.open;
      m.uniforms.uLight.value = state.light;
      m.uniforms.uSpot.value = state.spot;
    });

    const tied = THREE.MathUtils.smoothstep(state.open, 0.86, 1);
    ties.visible = tied > 0.01;
    ropeMat.opacity = tied;

    const el = slot();
    const box = el?.getBoundingClientRect();
    const org = canvas.getBoundingClientRect();
    eleven.visible = !!box && state.eleven > 0.001 && state.fade < 0.99;
    if (eleven.visible && box) {
      const e = state.eleven;
      const size = box.height * 0.94;
      eleven.scale.setScalar(size * (0.82 + 0.18 * e) * (1 + state.fade * 0.5));
      eleven.position.set(box.left - org.left + box.width / 2 - W / 2, H / 2 - (box.top - org.top + box.height / 2) - (1 - e) * size * 0.55, 0);
      eleven.rotation.y = (1 - e) * -1.9 + Math.sin(t * 0.6) * 0.17;
      eleven.rotation.x = (1 - e) * 0.5 - 0.04 + Math.sin(t * 0.43) * 0.035;
      goldMat.opacity = Math.min(1, e * 3) * (1 - state.fade);
    }
    glide.intensity = Math.sin(state.sweep * Math.PI) * 5;
    glide.position.set(-2 + state.sweep * 4, 0.3, 0.8);

    foil.visible = state.confetti > 0.001 && state.fade < 0.99;
    if (foil.visible) {
      flakeMat.opacity = state.confetti * (1 - state.fade);
      for (let i = 0; i < N; i++) {
        const fall = 38 + rnd(i, 1) * 70;
        const span = H * 1.35;
        const y = H * 0.66 - ((rnd(i, 2) * span + t * fall) % span);
        // more foil toward the sides, so the words stay clear
        const side = rnd(i, 3) < 0.5 ? -1 : 1;
        const x = side * (W / 2) * (1 - Math.pow(rnd(i, 4), 1.7) * 0.92) + Math.sin(t * (0.5 + rnd(i, 5)) + i) * 26;
        dummy.position.set(x, y, (rnd(i, 6) - 0.5) * 340);
        dummy.rotation.set(t * (1 + rnd(i, 7) * 2.4) + i, t * (0.6 + rnd(i, 8) * 1.8), i);
        dummy.scale.setScalar((small ? 6 : 8) + rnd(i, 9) * (small ? 5 : 9));
        dummy.updateMatrix();
        foil.setMatrixAt(i, dummy.matrix);
      }
      foil.instanceMatrix.needsUpdate = true;
    }
    renderer.render(scene, camera);
  };

  const dispose = () => {
    geo.dispose();
    oneGeo.dispose();
    flakeGeo.dispose();
    ropeGeos.forEach((g) => g.dispose());
    curtains.forEach((m) => m.dispose());
    goldMat.dispose();
    ropeMat.dispose();
    flakeMat.dispose();
    foil.dispose();
    env.dispose();
    room.dispose();
    pmrem.dispose();
    renderer.dispose();
  };

  /** fewer pixels, for a device that is dropping frames */
  const soften = () => {
    if (ratio <= 0.7) return;
    ratio = Math.max(0.7, ratio * 0.8);
    renderer.setPixelRatio(ratio);
    renderer.setSize(W, H, false);
  };

  /**
   * The 11, the foil and the tie-backs are first seen in the middle of the film, and the graphics card prepares each one
   * the first time it is drawn: a pause of a few hundred milliseconds, longest in Firefox. So they are all drawn once
   * here, behind the loading mark, and wiped before anyone sees them.
   */
  const warm = async () => {
    // compileAsync never reports "ready" in a browser without this extension (older Safari), so it is only used where it exists
    if (renderer.getContext().getExtension("KHR_parallel_shader_compile")) {
      await Promise.race([renderer.compileAsync(scene, camera).catch(() => undefined), new Promise((r) => setTimeout(r, 2500))]);
    }
    const shown = [eleven.visible, foil.visible, ties.visible];
    eleven.visible = foil.visible = ties.visible = true;
    eleven.scale.setScalar(H * 0.3);
    dummy.position.set(0, 0, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(8);
    dummy.updateMatrix();
    for (let i = 0; i < N; i++) foil.setMatrixAt(i, dummy.matrix);
    foil.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
    renderer.getContext().finish();
    [eleven.visible, foil.visible, ties.visible] = shown;
    renderer.clear();
  };

  return { render, resize, soften, warm, dispose };
}
