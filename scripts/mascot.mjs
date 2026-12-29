// Kalo is authored in metres, looking towards +Z. Every animated node is
// positioned at its pivot so the same rig can be posed outside the website.
import * as T from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { writeFile } from "node:fs/promises";

const { PI, sin, cos, pow, sqrt } = Math,
  tau = 2 * PI;
const V = (...p) => new T.Vector3(...p);
const scene = new T.Scene();
function place(parent, obj, name, x = 0, y = 0, z = 0) {
  obj.name = name;
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}
const group = (parent, ...args) => place(parent, new T.Group(), ...args);
const mesh = (parent, geometry, material, ...args) =>
  place(parent, new T.Mesh(geometry, material), ...args);
const mat = (color, roughness = 0.42, options = {}) =>
  new T.MeshStandardMaterial({ color, roughness, ...options });
const porcelain = mat(0xff5706, 0.23),
  rice = mat(0xfff6eb, 0.44),
  grain = mat(0xfff8ea, 0.29);
const eye = mat(0x190f0f, 0.29),
  shine = new T.MeshBasicMaterial({ color: 0xfffcf7 });
const sprout = mat(0x6ca805, 0.36),
  vein = mat(0xa6d028, 0.4);
const sphere = new T.SphereGeometry(1, 32, 20),
  small = new T.SphereGeometry(1, 12, 8),
  bud = new T.SphereGeometry(1, 6, 4);
function oval(parent, name, m, x, y, z, a, b = a, c = a, geo = sphere) {
  const node = mesh(parent, geo, m, name, x, y, z);
  node.scale.set(a, b, c);
  return node;
}
function stem(parent, m, start, end, r1, r2 = r1) {
  const a = V(...start),
    b = V(...end),
    d = b.clone().sub(a);
  const obj = mesh(
    parent,
    new T.CylinderGeometry(r2, r1, d.length(), 16),
    m,
    "Stem",
    ...a.lerp(b, 0.5).toArray(),
  );
  obj.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  return obj;
}
function surface(rows, cols, sample) {
  const coords = [],
    idx = [];
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= cols; j++) {
      coords.push(...sample(i / rows, j / cols));
      const k = i * (cols + 1) + j;
      if (i && j)
        idx.push(k - cols - 2, k - cols - 1, k, k - cols - 2, k, k - 1);
    }
  const geom = new T.BufferGeometry();
  geom.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  geom.setIndex(idx);
  geom.computeVertexNormals();
  return geom;
}
function paint(geo, shade) {
  const p = geo.attributes.position,
    colors = [];
  for (let i = 0; i < p.count; i++)
    colors.push(...shade(p.getX(i), p.getY(i), p.getZ(i)).toArray());
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  return geo;
}
// Bake repeated small details together to keep draw calls low on phones.
function batch(g) {
  const parts = new Map();
  for (const child of [...g.children]) {
    if (!child.isMesh) continue;
    child.updateMatrix();
    const geo = child.geometry.clone().applyMatrix4(child.matrix);
    geo.deleteAttribute("uv");
    if (!parts.has(child.material)) parts.set(child.material, []);
    parts.get(child.material).push(geo);
    g.remove(child);
  }
  for (const [m, geos] of parts)
    mesh(g, mergeGeometries(geos), m, g.name + "Detail");
}
const hero = group(scene, "Kalo");
const bowl = group(hero, "Bowl");
const profile = [
  [0.01, -1.4],
  [0.52, -1.4],
  [0.57, -1.39],
  [0.58, -1.36],
  [0.565, -1.31],
  [0.53, -1.29],
  [0.57, -1.28],
  [0.7, -1.22],
  [0.83, -1.13],
  [0.965, -1.01],
  [1.07, -0.87],
  [1.16, -0.68],
  [1.225, -0.48],
  [1.247, -0.36],
  [1.247, -0.314],
  [1.254, -0.292],
  [1.25, -0.267],
  [1.225, -0.25],
  [1.197, -0.256],
  [1.176, -0.285],
  [1.167, -0.34],
  [1.13, -0.54],
  [1.01, -0.81],
  [0.81, -1.03],
  [0.55, -1.19],
  [0.01, -1.2],
];
const shell = surface(profile.length - 1, 176, (u, v) => {
  const [radius, y] = profile[Math.round(u * (profile.length - 1))],
    a = tau * v;
  const flute =
    u > 0.24 && u < 0.57 ? 0.008 * pow(0.5 + 0.5 * cos(a * 32), 3) : 0;
  return [(radius + flute) * sin(a), y, (radius + flute) * cos(a)];
});
const glaze = mat(0xffffff, 0.245, { vertexColors: true });
mesh(
  bowl,
  paint(shell, (x, y, z) =>
    new T.Color(0xff5301)
      .lerp(new T.Color(0xff7608), Math.max(0, y + 1.28))
      .multiplyScalar(z < 0 ? 0.76 : 1),
  ),
  glaze,
  "FlutedCeramic",
);
const head = group(hero, "Head", 0, 0.045, 0);
head.rotation.z = 0.155;
const faceGeometry = new T.SphereGeometry(1, 72, 48);
faceGeometry.scale(1.115, 1.01, 0.99);
const skin = mat(0xffffff, 0.48, { vertexColors: true });
mesh(
  head,
  paint(faceGeometry, (x, y, z) => {
    const d = ((Math.abs(x) - 0.735) / 0.158) ** 2 + ((y - 0.014) / 0.098) ** 2;
    return new T.Color(0xfff6eb)
      .lerp(new T.Color(0xff8876), z > 0 ? 0.94 * Math.exp(-d * 0.69) : 0)
      .lerp(
        new T.Color(0xffb755),
        Math.min(0.58, Math.max(0, -y - 0.12) * 1.8),
      );
  }),
  skin,
  "Mochi",
);
for (const s of [-1, 1]) {
  const socket = group(
    head,
    s < 0 ? "EyeLeft" : "EyeRight",
    s * 0.465,
    0.203,
    0.881,
  );
  socket.rotation.y = s * 0.32;
  oval(socket, "Iris", eye, 0, 0, 0, 0.145, 0.19, 0.088);
  oval(
    socket,
    "Catchlight",
    shine,
    -0.035,
    0.061,
    0.083,
    0.044,
    0.049,
    0.018,
    small,
  );
  oval(socket, "Spark", shine, 0.048, -0.054, 0.071, 0.014, 0.014, 0.01, small);
  batch(socket);
}
// A curved smile follows the surface of the face, with its own jaw pivot.
const mouth = group(head, "Mouth", 0, -0.047, 1);
function smilePiece(name, shape, color, depth) {
  const geo = new T.ShapeGeometry(shape, 22);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i);
    p.setZ(i, depth - 0.35 * x * x - 0.35 * y * y);
  }
  geo.computeVertexNormals();
  mesh(mouth, geo, mat(color, 0.63, { side: T.DoubleSide }), name);
}
const smile = new T.Shape();
smile.moveTo(-0.292, 0.112);
smile.bezierCurveTo(-0.295, 0.174, -0.256, 0.209, -0.199, 0.165);
smile.quadraticCurveTo(0, 0.091, 0.199, 0.165);
smile.bezierCurveTo(0.256, 0.209, 0.295, 0.174, 0.292, 0.112);
smile.bezierCurveTo(0.27, -0.27, -0.27, -0.27, -0.292, 0.112);
smilePiece("Smile", smile, 0x4c1014, 0.052);
const tongue = new T.Shape();
tongue.moveTo(-0.188, -0.083);
tongue.bezierCurveTo(-0.14, 0.031, 0.14, 0.031, 0.188, -0.083);
tongue.bezierCurveTo(0.088, -0.205, -0.088, -0.205, -0.188, -0.083);
smilePiece("Tongue", tongue, 0xff6969, 0.069);
const crown = group(head, "RiceGrains");
for (let i = 0; i < 25; i++) {
  const a = i * 2.4,
    r = 0.27 + 0.56 * sqrt(i / 25),
    x = r * sin(a),
    z = r * cos(a);
  const y = 1.01 * sqrt(1 - (x / 1.115) ** 2 - (z / 0.99) ** 2);
  const seed = oval(
    crown,
    "Kernel",
    grain,
    x,
    y - 0.037,
    z,
    0.071,
    0.064,
    0.143,
    small,
  );
  seed.quaternion.setFromUnitVectors(V(0, 1, 0), V(x / 1.24, y, z).normalize());
  seed.rotateY(1.2 * i);
}
batch(crown);
const shoot = group(head, "Sprout", 0, 0.946, 0);
stem(shoot, sprout, [0, 0, 0], [0.014, 0.25, 0.016], 0.041, 0.026);
for (const side of [-1, 1]) {
  const leaf = group(shoot, side < 0 ? "LeafLeft" : "LeafRight", 0, 0.15, 0);
  leaf.rotation.z = side < 0 ? -0.06 : 0.24;
  const mid = (t) => [
    side * 0.82 * t,
    0.19 * Math.sin(PI * t) + 0.22 * t,
    0.02 + 0.18 * t,
  ];
  const blade = surface(26, 16, (u, v) => {
    const [x, y, z] = mid(u),
      w = (2 * v - 1) * 0.25 * pow(sin(PI * u), 0.74);
    return [x - side * w * 0.25, y + w * 0.78 - w * w * 1.3, z - w * 0.64];
  });
  mesh(
    leaf,
    paint(blade, (x, y, z) =>
      new T.Color(0x589208).lerp(new T.Color(0x9aca12), Math.abs(x)),
    ),
    mat(0xffffff, 0.36, { side: T.DoubleSide, vertexColors: true }),
    "Blade",
  );
  const curve = new T.CatmullRomCurve3(
    Array.from({ length: 12 }, (_, i) => V(...mid(i / 12))),
  );
  mesh(leaf, new T.TubeGeometry(curve, 18, 0.009, 5), vein, "Midrib");
}
const arm = group(hero, "Wave", -0.78, -0.235, 0.719);
oval(arm, "Wrist", rice, -0.206, 0.222, 0.05, 0.155, 0.402, 0.153).rotation.z =
  0.74;
oval(arm, "Palm", rice, -0.44, 0.456, 0.08, 0.197, 0.19, 0.151);
for (let i = 0; i < 4; i++) {
  const a = 0.18 + i * 0.52;
  oval(
    arm,
    "Finger",
    rice,
    -0.44 - 0.204 * cos(a),
    0.456 + 0.204 * sin(a),
    0.082,
    0.123,
    0.061,
    0.062,
    small,
  ).rotation.z = -a;
}
oval(
  arm,
  "Thumb",
  rice,
  -0.29,
  0.53,
  0.117,
  0.068,
  0.13,
  0.066,
  small,
).rotation.z = -0.4;
batch(arm);
const grip = group(hero, "Grip", 0.78, -0.24, 0.71);
oval(
  grip,
  "Forearm",
  rice,
  0.188,
  0.151,
  0.039,
  0.178,
  0.351,
  0.173,
).rotation.z = -0.78;
oval(grip, "Fist", rice, 0.413, 0.358, 0.077, 0.197, 0.173, 0.149);
const wood = mat(0xd88442, 0.43),
  band = mat(0x9d4b1e);
for (const i of [0, 1]) {
  const start = [0.075 + 0.041 * i, -0.041, 0.244],
    end = [0.76 + 0.2 * i, 1.552 - 0.07 * i, 0.161];
  stem(grip, wood, start, end, 0.019, 0.056);
  oval(grip, "Tip", wood, ...end, 0.055, 0.038, 0.056, small);
  stem(
    grip,
    band,
    V(...start)
      .lerp(V(...end), 0.916)
      .toArray(),
    V(...start)
      .lerp(V(...end), 0.937)
      .toArray(),
    0.0545,
    0.055,
  );
}
for (let i = 0; i < 3; i++)
  oval(
    grip,
    "Knuckle",
    rice,
    0.389 + i * 0.069,
    0.438 - i * 0.061,
    0.222,
    0.085,
    0.083,
    0.068,
  );
oval(grip, "Thumb", rice, 0.327, 0.348, 0.235, 0.086, 0.123, 0.077).rotation.z =
  -0.88;
batch(grip);
// Edible satellites.
const tomato = group(scene, "Tomato", -1.978, 0.598, 0.16);
const red = mat(0xf9290a, 0.22),
  green = mat(0x43860b);
oval(tomato, "Fruit", red, 0, 0, 0, 0.335, 0.331, 0.325);
stem(tomato, green, [0, 0.31, 0], [-0.077, 0.47, 0], 0.026, 0.018);
for (let i = 0; i < 6; i++) {
  const a = (i * tau) / 6;
  const part = oval(
    tomato,
    "Sepal",
    green,
    0.119 * sin(a),
    0.306,
    0.119 * cos(a),
    0.046,
    0.021,
    0.146,
    small,
  );
  part.rotation.order = "YXZ";
  part.rotation.y = a;
  part.rotation.x = 0.34;
}
batch(tomato);
const broccoli = group(scene, "Broccoli", 2.245, 0.63, 0.06);
const stalk = mat(0x9bca44);
stem(broccoli, stalk, [0, -0.39, 0], [0, 0.1, 0], 0.108, 0.076);
const greens = [0x196210, 0x347d07, 0x44860c, 0x558c12].map((c) =>
  mat(c, 0.56),
);
for (let i = 0; i < 8; i++) {
  const a = (i * tau) / 7,
    x = i === 7 ? 0 : 0.19 * cos(a),
    z = i === 7 ? 0 : 0.167 * sin(a),
    y = i === 7 ? 0.249 : 0.107 + 0.032 * sin(i * 5);
  stem(broccoli, stalk, [0, -0.23, 0], [x, y, z], 0.047, 0.065);
  oval(broccoli, "Floret", greens[i % 4], x, y, z, 0.173, 0.161, 0.174, small);
  for (let k = 0; k < 25; k++) {
    const b = k * 2.399,
      r = 0.148 * sqrt(k / 25);
    oval(
      broccoli,
      "Bud",
      greens[(i + k) % 4],
      x + r * sin(b),
      y + sqrt(0.0225 - r * r),
      z + r * cos(b),
      0.049,
      0.047,
      0.048,
      bud,
    );
  }
}
batch(broccoli);
const egg = group(scene, "Egg", 2.015, -0.42, 0.3);
const white = surface(16, 60, (u, v) => {
  const a = tau * v,
    rad = sin(PI * u) * (1 + 0.064 * sin(5 * a) + 0.056 * cos(3 * a));
  return [0.42 * rad * cos(a), 0.318 * rad * sin(a), -0.079 * cos(u * PI)];
});
mesh(egg, white, mat(0xfff5d9, 0.44, { side: T.DoubleSide }), "White");
oval(egg, "Yolk", mat(0xffaf00, 0.225), 0.02, 0.009, 0.055, 0.183, 0.18, 0.124);
batch(egg);
const idle = new T.AnimationClip("Hello", 2.4, [
  new T.QuaternionKeyframeTrack(
    "Wave.quaternion",
    [0, 0.32, 0.57, 0.82, 1.12, 2.4],
    [0, -0.48, 0.14, -0.38, 0, 0].flatMap((a) =>
      new T.Quaternion().setFromAxisAngle(V(0, 0, 1), a).toArray(),
    ),
  ),
]);
// Three's exporter needs this subset of the browser FileReader API on Node.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
scene.traverse((obj) => {
  // Singularities at the poles of parametric surfaces have no face normal.
  const n = obj.geometry?.attributes.normal;
  if (!n) return;
  for (let i = 0; i < n.count; i++)
    if (n.getX(i) === 0 && n.getY(i) === 0 && n.getZ(i) === 0)
      n.setXYZ(i, 0, 1, 0);
});
const binary = await new GLTFExporter().parseAsync(scene, {
  binary: true,
  animations: [idle],
});
await writeFile(
  new URL("../client/public/kalo.glb", import.meta.url),
  new Uint8Array(binary),
);
console.log("kalo.glb", binary.byteLength, "bytes");
