import { asset } from "./platform";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import type { Mood } from "./comments";

export type Reaction = { serial: number; mood: Mood; speaking: boolean };
export function mountKalo(
  canvas: HTMLCanvasElement,
  current: () => Reaction,
  ready: (visible: boolean) => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.11;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-3, 3, 2, -2, 0.1, 40);
  camera.position.set(0, 1.95, 12);
  camera.lookAt(0, 0.13, 0);
  const hemi = new T.HemisphereLight(0xfafaff, 0xffddc2, 1.51);
  const key = new T.DirectionalLight(0xfffaf0, 2.05);
  key.position.set(-4, 6, 5);
  const rim = new T.DirectionalLight(0xfff9fa, 2.08);
  rim.position.set(2, 4, -4);
  const fill = new T.DirectionalLight(0xfffbfb, 0.61);
  fill.position.set(4, 2, 3);
  scene.add(hemi, key, rim, fill);
  // Soft studio reflections on the glazed bowl and wet ingredients.
  const studio = new T.Scene();
  const softbox = new T.MeshBasicMaterial({ color: new T.Color(5.8, 5.5, 5) });
  for (const x of [-4, 4]) {
    const box = new T.Mesh(new T.PlaneGeometry(x < 0 ? 1.6 : 0.65, 4), softbox);
    box.position.set(x, 1.7, 3.1);
    box.lookAt(0, 0, 0);
    studio.add(box);
  }
  const pmrem = new T.PMREMGenerator(renderer);
  const env = pmrem.fromScene(studio, 0.05, 0.1, 10, { size: 64 });
  scene.environment = env.texture;
  pmrem.dispose();
  release(studio);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = new T.Vector2();
  let gone = false,
    inside = false,
    frame = 0,
    last = 0,
    clock = 0,
    renderPose: ((time: number, dt: number) => void) | undefined;
  let waveAt = -10,
    spinAt = -10,
    serial = 0,
    trigger = -10;
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    const ratio = w / h;
    const height = Math.max(3.83, 5.73 / ratio);
    camera.top = height / 2;
    camera.bottom = -camera.top;
    camera.right = (height * ratio) / 2;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    paint();
  }
  function move(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      T.MathUtils.clamp(
        (e.clientX - rect.left - rect.width * 0.5) / rect.width,
        -1,
        1,
      ),
      T.MathUtils.clamp(
        (e.clientY - rect.top - rect.height * 0.5) / rect.height,
        -1,
        1,
      ),
    );
  }
  function wave() {
    if (reduce.matches || clock - spinAt < 1.12) return;
    waveAt = clock;
    spinAt = clock;
  }
  function paint() {
    if (!renderPose || gone) return;
    renderPose(clock, 0);
    renderer.render(scene, camera);
  }
  function tick(now: number) {
    frame = 0;
    if (gone || !inside || document.hidden || !renderPose) return;
    if (reduce.matches || now - last >= 1000 / 36) {
      const dt = Math.min(0.06, (now - last) / 1000);
      clock += dt;
      last = now;
      renderPose(clock, dt);
      renderer.render(scene, camera);
    }
    if (!reduce.matches) frame = requestAnimationFrame(tick);
  }
  function resume() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (inside && !document.hidden && renderPose)
      frame = requestAnimationFrame(tick);
  }
  const bounds = new ResizeObserver(resize);
  bounds.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    inside = entry.isIntersecting;
    resume();
  });
  visibility.observe(canvas);
  document.addEventListener("visibilitychange", resume);
  window.addEventListener("pointermove", move, { passive: true });
  canvas.addEventListener("pointerdown", wave);
  reduce.addEventListener("change", resume);
  function release(root: T.Object3D) {
    const materials = new Set<T.Material>(),
      geos = new Set<T.BufferGeometry>();
    root.traverse((child) => {
      if (child instanceof T.Mesh) {
        geos.add(child.geometry);
        for (const material of [child.material].flat()) materials.add(material);
      }
    });
    materials.forEach((m) => m.dispose());
    geos.forEach((g) => g.dispose());
  }
  new GLTFLoader().load(
    asset("/kalo.glb"),
    (gltf) => {
      const root = gltf.scene;
      if (gone) {
        release(root);
        return;
      }
      scene.add(root);
      const part = (name: string) => root.getObjectByName(name)!;
      const body = part("Kalo"),
        head = part("Head"),
        jaw = part("Mouth"),
        grip = part("Grip"),
        hand = part("Wave"),
        sprout = part("Sprout");
      const eyes = [part("EyeLeft"), part("EyeRight")];
      const leaves = [part("LeafLeft"), part("LeafRight")];
      const extras = ["Tomato", "Broccoli", "Egg"].map((name, i) => {
        const obj = part(name);
        return {
          obj,
          origin: obj.position.clone(),
          tilt: [0.31, -0.6, -0.32][i],
        };
      });
      let gazeX = 0,
        gazeY = 0,
        blink = 1.9,
        autoWave = 3.1;
      const { sin, cos, PI } = Math;
      renderPose = (time, dt) => {
        const frozen = reduce.matches,
          t = frozen ? 0 : time;
        const reaction = current();
        if (reaction.serial !== serial) {
          trigger = t;
          serial = reaction.serial;
          waveAt = t;
        }
        if (t > autoWave) {
          waveAt = t;
          autoWave = t + 5 + Math.random() * 4;
        }
        if (t > blink + 0.17) blink = t + 2.4 + Math.random() * 3.6;
        const elapsed = t - trigger;
        const turn = frozen ? 1 : T.MathUtils.smootherstep(t - spinAt, 0, 1.1);
        const hop = sin(PI * turn);
        const big = reaction.mood !== "pick";
        const jump = frozen
          ? 0
          : Math.max(0, sin(PI * Math.min(1, elapsed / (big ? 0.54 : 0.4)))) **
            1.25;
        const after = frozen
          ? 0
          : Math.sin(Math.min(PI, Math.max(0, elapsed - 0.54) * 10));
        const w = t - waveAt,
          wave = frozen ? 0 : sin(Math.min(1, Math.max(0, w / 1.52)) * PI);
        const targetX = pointer.x * 0.195 + 0.06 * sin(t * 1.9),
          targetY = pointer.y * 0.09;
        gazeX = T.MathUtils.damp(gazeX, targetX, 4, dt);
        gazeY = T.MathUtils.damp(gazeY, targetY, 4, dt);
        body.position.y =
          -0.048 +
          0.105 * hop +
          0.017 * sin(t * 2.35) +
          jump * (big ? 0.158 : 0.086) -
          after * 0.018;
        body.rotation.z =
          0.018 * sin(t * 2.2) +
          (reaction.mood === "tease" ? -0.15 : 0.09) * jump;
        body.rotation.y = 0.05 * sin(t * 1.25) + 0.44 * gazeX + 2 * PI * turn;
        head.rotation.set(
          -0.045 + gazeY + 0.035 * sin(2.28 * t) - jump * 0.075,
          gazeX,
          0.128 + 0.067 * sin(t * 1.54) + wave * 0.08,
        );
        head.scale.y = 1 + 0.013 * sin(t * 2.35) + jump * 0.01;
        hand.rotation.z =
          0.065 * sin(t * 2.6) - wave * (0.25 + 0.34 * sin(w * 14));
        hand.rotation.x = -0.11 * wave;
        grip.rotation.z = -0.011 + 0.047 * sin(t * 2.6) + jump * 0.17;
        sprout.rotation.z = 0.081 * sin(t * 2.56) - 0.21 * jump;
        leaves[0].rotation.z = -0.06 + 0.08 * sin(t * 3.1);
        leaves[1].rotation.z = 0.24 - 0.084 * sin(t * 3.1);
        const lid =
          t > blink && t < blink + 0.16 ? sin(((t - blink) / 0.16) * PI) : 0;
        eyes.forEach((e, i) => {
          const wink = i === 1 && reaction.mood === "tease" ? jump : 0;
          e.scale.y = 1 - 0.92 * Math.max(wink, lid);
        });
        jaw.scale.y = reaction.speaking
          ? 0.76 + 0.31 * sin(t * 26) + 0.08 * sin(t * 17)
          : 0.94 + 0.055 * sin(t * 2.35) + jump * 0.16;
        jaw.scale.x = 1 + jump * 0.07;
        extras.forEach(({ obj, origin, tilt }, i) => {
          const a = t * (1.46 + i * 0.27) + i * 2.3;
          obj.position.y = origin.y + 0.096 * sin(a) + jump * 0.125;
          obj.position.x =
            origin.x +
            0.074 * cos(a * 0.87) +
            (i === 0 ? -1 : 1) * 0.096 * jump;
          obj.rotation.set(
            (i === 2 ? -0.27 : 0) + 0.126 * cos(a),
            0.19 * sin(a * 0.75),
            tilt + 0.14 * sin(a) + jump * 0.3,
          );
        });
      };
      resize();
      ready(true);
      resume();
    },
    undefined,
    () => {
      if (!gone) ready(false);
    },
  );
  return () => {
    gone = true;
    cancelAnimationFrame(frame);
    bounds.disconnect();
    visibility.disconnect();
    window.removeEventListener("pointermove", move);
    canvas.removeEventListener("pointerdown", wave);
    document.removeEventListener("visibilitychange", resume);
    reduce.removeEventListener("change", resume);
    release(scene);
    env.dispose();
    renderer.dispose();
  };
}
