import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const $ = (s) => document.querySelector(s),
  canvas = $("canvas"),
  slider = $("input"),
  stats = document.querySelectorAll("#stats strong");
const race = Date.parse("2027-02-28T05:00:00+02:00");
function countdown() {
  let seconds = Math.max(0, Math.ceil((race - Date.now()) / 1000));
  $("#clock").innerHTML = ["Days", "Hours", "Mins", "Secs"]
    .map((unit, i) => {
      const size = [86400, 3600, 60, 1][i],
        n = Math.floor(seconds / size);
      seconds %= size;
      return `<div>${String(n).padStart(2, "0")}<label>${unit}</label></div>`;
    })
    .join("");
}
countdown();
setInterval(countdown, 1000);
const tiers = [5, 10, 20, 50, 100];
tiers.forEach((value, i) => {
  const button = document.createElement("button");
  button.innerHTML = `<strong>€${value}</strong>${["Puppy steps", "Tail wagger", "Pace setter", "Pack leader", "Top dog"][i]}`;
  button.onclick = () => {
    slider.value = value;
    pledge();
  };
  $("#tiers").append(button);
});
function pledge() {
  const value = +slider.value;
  slider.style.setProperty("--value", ((value - 5) / 245) * 100 + "%");
  $("#amount").textContent = `€${value} pledged`;
  $("#impact").innerHTML =
    `<div>€${(value / 42.2).toFixed(2)}<label>Per kilometre</label></div><div>${((1381 + value) / 15).toFixed(1)}%<label>Funded with your gift</label></div><div>€${Math.max(0, 119 - value)}<label>Left to goal</label></div>`;
  $("#pledge").textContent = `Donate €${value} on Eventmaster ↗`;
  Array.from($("#tiers").children).forEach((el, i) =>
    el.setAttribute("aria-pressed", tiers[i] === value),
  );
}
slider.oninput = pledge;
pledge();
const heels = [];
let hype = 0,
  boost = 0,
  mode = 0,
  drag = 0,
  angle = 0.43,
  time = 0,
  road = 0;
try {
  hype = 0;
} catch {}

const quotes = [
  "Wwweeeeehhhayyyyyyyyy ya bolx — Rory Linnane",
  "🫡 — Jay",
  "Good luck Justin!! — Aoife Duane",
  "Both knees have left the group chat.",
  "Someone said WALKIES at kilometre 30.",
  "Personal best for the entire postal district.",
];
$("#boost").onclick = () => {
  $("#dispatch").textContent = quotes[hype % quotes.length];
  ++hype;
  try {
    localStorage.setItem("jc-hype", hype);
  } catch {}
  boost = 4;
  turbo = Math.min(1e7, turbo * 1.8);
  showTurbo();
  $("#hero").classList.add("turbo");
  burst();
  telemetry();
};
let turbo = 1,
  pace = 1,
  gait = 0;
const streaks = document.createElement("canvas");
streaks.style.cssText =
  "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1";
canvas.after(streaks);
const sctx = streaks.getContext("2d");
const lines = Array.from({ length: 160 }, () => ({
  y: Math.random(),
  x: Math.random(),
  l: 0.3 + Math.random(),
}));
function drawStreaks(dt, level) {
  const w = (streaks.width = streaks.clientWidth),
    h = (streaks.height = streaks.clientHeight);
  if (level <= 0 || !w) return;
  const n = Math.min(lines.length, Math.round(level * 22));
  sctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const L = lines[i];
    L.x -= dt * (0.8 + level * 1.4) * L.l;
    if (L.x < -0.5) {
      L.x = 1 + Math.random() * 0.3;
      L.y = Math.random();
    }
    const len = w * L.l * Math.min(0.6, 0.05 + level * 0.08);
    sctx.strokeStyle = `rgba(255,250,235,${Math.min(0.55, 0.08 + level * 0.07)})`;
    sctx.lineWidth = 1 + (i % 3);
    sctx.beginPath();
    sctx.moveTo(L.x * w, L.y * h);
    sctx.lineTo(L.x * w + len, L.y * h);
    sctx.stroke();
  }
}
function showTurbo() {
  let t = $("#turbo-level");
  if (!t) {
    t = document.createElement("small");
    t.id = "turbo-level";
    t.style.cssText = "display:block;font-size:.7em;opacity:.85;margin-top:2px";
    $("#boost").append(t);
    const r = document.createElement("button");
    r.id = "turbo-reset";
    r.type = "button";
    r.textContent = "reset speed";
    r.style.cssText = "display:none;position:absolute;left:8px;bottom:-22px;z-index:3;height:auto;flex:none;box-shadow:none;transform:none;padding:0;background:none;border:0;color:inherit;opacity:.6;font-size:12px;text-decoration:underline;cursor:pointer";
    r.onclick = () => returnToEarth();
    const host = $(".actions");
    host.style.position = "relative";
    host.append(r);
  }
  t.textContent = space.on ? "IN ORBIT" : turbo > 1 ? `TURBO ×${turbo < 100 ? turbo.toFixed(1) : Math.round(turbo).toLocaleString()}` : "";
  $("#turbo-reset").style.display = turbo > 1 ? "block" : "none";
}
function kmh() {
  return (42.195 / 5.75) * pace;
}
function etaText() {
  const sec = (42.195 / kmh()) * 3600,
    label = $("#eta-label");
  if (sec < 1) {
    if (label) label.textContent = "Marathons/sec";
    if (stats[3]) stats[3].style.color = "#2fdc8f";
    const m = 1 / sec;
    return `${m < 10 ? m.toFixed(1) : Math.round(m).toLocaleString()}`;
  }
  if (label) label.textContent = "Marathon ETA";
  if (stats[3]) stats[3].style.color = sec >= 5 * 3600 ? "#ff4d4d" : "#2fdc8f";
  if (sec < 60) return `${sec.toFixed(1)}s`;
  if (sec < 3600) return `${Math.floor(sec / 60)}m ${String(Math.round(sec % 60)).padStart(2, "0")}s`;
  return `${Math.floor(sec / 3600)}h ${String(Math.round((sec % 3600) / 60)).padStart(2, "0")}m`;
}
function telemetry() {
  const b = boost > 0 ? 1 : 0;
  [
    (kmh() + 0.3 * Math.sin(time * 3) * pace).toFixed(1),
    Math.round(152 + 4 * Math.sin(time) + b * 39),
    Math.round(87 + 2 * Math.cos(time) - b * 68),
    etaText(),
  ].forEach(
    (v, i) =>
      (stats[i].innerHTML =
        `${i === 0 ? Number(v).toLocaleString("en", { maximumFractionDigits: 1 }) : v} <small>${["km/h", "bpm", "%", ""][i]}</small>`),
  );
}
telemetry();
setInterval(telemetry, 250);
const buttons = document.querySelectorAll("nav button");
buttons.forEach((button, i) => {
  button.onclick = () => {
    if (i === 2) orbit = angle;
    mode = i;
    drag = 0;
    buttons.forEach((b) => b.setAttribute("aria-pressed", b === button));
  };
});
let pointer;
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  pointer = e.clientX;
};
canvas.onpointermove = (e) => {
  if (pointer != null) {
    drag += ((pointer - e.clientX) * 5) / canvas.clientWidth;
    pointer = e.clientX;
  }
};
canvas.onlostpointercapture = () => (pointer = null);
function burst() {
  for (let i = 0; i < 52; i++) {
    const bit = document.createElement("div");
    bit.className = "bit";
    bit.style.color = i % 2 ? "#ffda24" : "#32f3a5";
    bit.innerHTML = i % 5 ? "<b></b>" : '<svg><use href="#paw"/></svg>';
    $("#hero").append(bit);
    const x = (Math.random() - 0.5) * 140;
    bit.animate(
      [
        { transform: "scale(0)" },
        {
          transform: `translate(${x * 0.6}vw,-${Math.random() * 65}vh) rotate(190deg)`,
          opacity: 1,
          offset: 0.46,
        },
        { transform: `translate(${x}vw,35vh) rotate(570deg)`, opacity: 0 },
      ],
      1000 + Math.random() * 900,
    ).onfinish = () => bit.remove();
  }
}

const scene = new THREE.Scene(),
  camera = new THREE.PerspectiveCamera(36, 1, 0.05, 220);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
scene.fog = new THREE.FogExp2(0xffaf65, 0.019);
const { sin, cos, PI } = Math,
  sides = [-1, 1],
  white = 0xfffaf0,
  ink = 0x211522,
  gold = 0xffba04,
  green = 0x009859,
  skin = 0xffac7c,
  hair = 0xe79b42;
const materials = new Map(),
  sphere = new THREE.SphereGeometry(1, 24, 16),
  rock = new THREE.DodecahedronGeometry(1),
  cube = new THREE.BoxGeometry(),
  cylinder = new THREE.CylinderGeometry(1, 1, 1, 24);
function place(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
function group(parent, ...xyz) {
  return place(parent, new THREE.Group(), ...xyz);
}
function mesh(p, geo, color, x, y, z, w = 1, h = 1, d = 1) {
  if (typeof color === "number") {
    if (!materials.has(color))
      materials.set(
        color,
        new THREE.MeshStandardMaterial({ color, roughness: 0.72 }),
      );
    color = materials.get(color);
  }
  const obj = place(p, new THREE.Mesh(geo, color), x, y, z);
  obj.scale.set(w, h, d);
  return obj;
}
const oval = (p, c, ...a) => mesh(p, sphere, c, ...a),
  box = (p, c, ...a) => mesh(p, cube, c, ...a),
  low = (p, c, ...a) => mesh(p, rock, c, ...a);
function stroke(p, c, r, ...points) {
  return mesh(
    p,
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(points.map((v) => new THREE.Vector3(...v))),
      16,
      r,
      8,
    ),
    c,
    0,
    0,
    0,
  );
}
function paint(w, h, draw) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  draw(el.getContext("2d"));
  const map = new THREE.CanvasTexture(el);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map, transparent: true });
}
const shade = paint(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "#1c0814ed");
  g.addColorStop(0.6, "#28132880");
  g.addColorStop(1, "#29122800");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
function shadow(p, w, d) {
  mesh(p, new THREE.PlaneGeometry(w, d), shade, 0, 0.012, 0).rotation.x =
    -PI / 2;
}
scene.add(new THREE.HemisphereLight(0xfff2eb, 0xffa690, 1.55));
place(scene, new THREE.DirectionalLight(0xffefd8, 1.9), 4, 7, 5);
// Low, warm backlight from the setting sun, with a softer edge on the chase side.
place(scene, new THREE.DirectionalLight(0xffaa45, 4.8), -1.5, 1.7, -6);
place(scene, new THREE.DirectionalLight(0xffbf79, 1.15), -5, 2, 3);
const gleam = new THREE.MeshBasicMaterial({ color: 0xffffff }),
  dark = new THREE.MeshStandardMaterial({ color: 0x160e1b, roughness: 0.28 });
function eye(p, x, y, z, size) {
  const e = group(p, x, y, z);
  e.scale.setScalar(size);
  oval(e, white, 0, 0, 0, 0.106, 0.133, 0.071);
  oval(e, 0x684030, 0.005, 0, 0.037, 0.083, 0.111, 0.058);
  oval(e, dark, 0.007, 0.004, 0.064, 0.067, 0.092, 0.043);
  oval(e, gleam, 0.03, 0.046, 0.104, 0.022, 0.023, 0.009);
  oval(e, gleam, -0.023, -0.026, 0.105, 0.009, 0.009, 0.006);
  return e;
}
// Justin faces +Z. Each limb pivots at the joint above it.
const thighLength = 0.48,
  shinLength = 0.47;
const runner = group(scene),
  body = group(runner),
  head = group(body, 0, 1.17, 0.09),
  limbs = [];
shadow(scene, 1.55, 2.1);
body.rotation.x = 0.13;
head.rotation.x = -0.14;
head.rotation.y = 0.19;
oval(body, ink, 0, 0, 0, 0.337, 0.228, 0.255);
mesh(
  body,
  new THREE.CylinderGeometry(0.36, 0.29, 0.69, 32),
  green,
  0,
  0.41,
  0,
  1,
  1,
  0.72,
);
oval(body, green, 0, 0.71, 0, 0.36, 0.15, 0.25);
oval(body, gold, 0, 0.79, 0, 0.226, 0.083, 0.211);
oval(body, skin, 0, 0.85, 0, 0.186, 0.17, 0.182);
const bib = paint(512, 320, (c) => {
  c.fillStyle = "#fffcf0";
  c.fillRect(0, 0, 512, 320);
  c.fillStyle = "#07241a";
  c.font = "1000 149px sans-serif";
  c.textAlign = "center";
  c.fillText("JC 42.2", 256, 213, 470);
  for (let x of [23, 489])
    for (let y of [23, 297]) {
      c.beginPath();
      c.arc(x, y, 9, 0, 7);
      c.fill();
    }
});
mesh(
  body,
  new THREE.PlaneGeometry(0.556, 0.341),
  bib,
  0,
  0.433,
  0.266,
).rotation.x = 0.075;
oval(head, skin, 0, 0.185, 0, 0.605, 0.621, 0.557);
oval(head, skin, 0, -0.013, 0.051, 0.562, 0.44, 0.511);
const eyes = [];
for (const s of sides) {
  oval(head, skin, s * 0.58, 0.078, 0, 0.116, 0.156, 0.085);
  oval(head, 0xe9785c, s * 0.614, 0.083, 0.067, 0.057, 0.091, 0.022);
  oval(
    head,
    0xf78768,
    s * 0.355,
    -0.031,
    0.422,
    0.112,
    0.059,
    0.026,
  ).rotation.y = s * 0.68;
  eyes.push(eye(head, s * 0.216, 0.16, 0.504, 1.22));
  stroke(
    head,
    0x99501c,
    0.031,
    [s * 0.102, 0.368, 0.52],
    [s * 0.23, 0.426, 0.47],
    [s * 0.352, 0.38, 0.394],
  );
  oval(head, 0xb9773c, s * 0.51, 0.357, -0.09, 0.098, 0.216, 0.295);
  const arm = group(body, s * 0.365, 0.703, 0),
    elbow = group(arm, 0, -0.375, 0),
    thigh = group(runner, s * 0.175, 0, 0),
    knee = group(thigh, 0, -thighLength, 0);
  arm.rotation.z = s * 0.24;
  elbow.rotation.x = -1.42;
  oval(body, gold, s * 0.323, 0.674, 0, 0.112, 0.168, 0.184);
  oval(arm, skin, 0, -0.159, 0, 0.116, 0.305, 0.123);
  oval(elbow, skin, 0, -0.14, 0, 0.107, 0.253, 0.107);
  oval(elbow, skin, 0, -0.404, 0, 0.137, 0.157, 0.142);
  oval(elbow, skin, -s * 0.104, -0.355, 0.075, 0.065, 0.09, 0.069);
  if (s === 1) {
    mesh(elbow, cylinder, 0x10111b, 0, -0.249, 0, 0.125, 0.11, 0.125);
    oval(elbow, ink, 0.103, -0.24, 0, 0.053, 0.105, 0.106);
    oval(elbow, 0x44fdd2, 0.15, -0.24, 0, 0.009, 0.065, 0.069);
  }
  oval(thigh, skin, 0, -0.324, 0, 0.132, 0.276, 0.138);
  mesh(thigh, cylinder, 0x181831, 0, -0.135, 0, 0.18, 0.31, 0.195);
  box(thigh, gold, s * 0.179, -0.131, 0, 0.012, 0.3, 0.037);
  oval(knee, skin, 0, -0.166, 0, 0.11, 0.288, 0.119);
  mesh(knee, cylinder, white, 0, -0.358, 0, 0.106, 0.185, 0.107);
  const ankle = group(knee, 0, -shinLength, 0),
    shoe = group(ankle, 0, 0, 0.062);
  heels.push(shoe);
  limbs.push({ s, arm, thigh, knee, ankle });
  oval(shoe, gold, 0, 0, 0.024, 0.17, 0.151, 0.3);
  oval(shoe, white, 0, -0.075, 0.035, 0.18, 0.091, 0.321);
  for (let j = 0; j < 3; j++)
    oval(
      shoe,
      white,
      0,
      0.129 - j * 0.017,
      0.067 + j * 0.055,
      0.104,
      0.019,
      0.016,
    );
}
oval(head, 0xff9a69, 0, 0.024, 0.565, 0.103, 0.08, 0.094);
const grin = group(head, 0, -0.109, 0.559);
function smile(c, top, bottom, z, width) {
  // Vertical strips keep the teeth and mouth on concentric curved surfaces.
  const geo = new THREE.PlaneGeometry(2, 1, 40, 1);
  const v = geo.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const u = v.getX(i),
      x = u * width;
    const y = (1 - u * u) * (v.getY(i) > 0 ? top * 0.5 : bottom * 0.75);
    v.setXYZ(i, x, y, -x * x * 0.97 + y * 0.27);
  }
  mesh(
    grin,
    geo,
    new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }),
    0,
    0,
    z,
  );
}
smile(0x58182a, -0.105, -0.273, 0, 0.313);
smile(0xfffcef, -0.12, -0.151, 0.009, 0.292);
oval(grin, 0xf75b76, 0, -0.17, -0.041, 0.118, 0.032, 0.011);
oval(head, 0xb26b2b, 0, 0.58, -0.106, 0.617, 0.426, 0.56);
mesh(head, cylinder, green, 0, 0.523, 0, 0.605, 0.135, 0.553);
mesh(head, cylinder, gold, 0, 0.494, 0, 0.607, 0.021, 0.556);
for (let i = 0; i < 10; i++) {
  const x = (i - 4.5) * 0.109,
    y = 0.745 + 0.115 * cos(i * 0.54 - 1.6),
    z = 0.34 - 0.85 * x * x;
  oval(
    head,
    [hair, 0xf6b452, 0xd99035][i % 3],
    x,
    y,
    z,
    0.179,
    0.269,
    0.217,
  ).rotation.z = -0.83 + 0.24 * sin(i);
  oval(
    head,
    0xffc465,
    x - 0.044,
    y + 0.051,
    z + 0.157,
    0.071,
    0.202,
    0.064,
  ).rotation.z = -0.94;
}
const pack = [];
function dog(i, x, z, fan = false) {
  const coat = [0xf29a34, white, 0x743921, 0x536183][i % 4],
    ear = [0xb55719, ink, 0x462021, 0x30374c][i % 4],
    fur = [0xffd686, white, 0xab6336, white][i % 4];
  const root = group(scene, x, 0, z),
    dog = group(root),
    face = group(dog, 0, 0.32, 0.382),
    tail = group(dog, 0, 0.05, -0.35),
    legs = [],
    ears = [];
  pack.push({ root, dog, tail, face, legs, ears, fan, z });
  shadow(root, 1.04, 1.73);
  oval(dog, coat, 0, 0, 0, 0.265, 0.288, 0.539);
  oval(dog, fur, 0, 0.011, 0.296, 0.24, 0.254, 0.251);
  oval(tail, coat, 0, 0.144, -0.151, 0.074, 0.248, 0.082).rotation.x = -0.81;
  oval(tail, fur, 0, 0.294, -0.31, 0.069, 0.101, 0.082);
  oval(face, coat, 0, 0, 0, 0.362, 0.322, 0.314);
  oval(face, green, 0, -0.271, -0.04, 0.321, 0.104, 0.29);
  mesh(
    face,
    new THREE.ConeGeometry(0.192, 0.254, 4),
    green,
    0,
    -0.409,
    0.141,
    1,
    1,
    0.5,
  ).rotation.z = PI;
  oval(face, gold, 0, -0.406, 0.238, 0.049, 0.049, 0.019);
  oval(face, ink, 0, -0.168, 0.275, 0.146, 0.114, 0.079);
  oval(face, 0xff617c, 0, -0.244, 0.337, 0.078, 0.099, 0.039);
  for (const s of sides) {
    if (i % 4 === 3) {
      mesh(
        face,
        new THREE.ConeGeometry(0.146, 0.33, 5),
        ear,
        s * 0.219,
        0.291,
        0,
      ).rotation.z = -s * 0.275;
      oval(face, fur, s * 0.15, 0.028, 0.212, 0.158, 0.186, 0.08);
    } else {
      const pivot = group(face, s * 0.279, 0.195, 0);
      oval(pivot, ear, 0, -0.18, 0, 0.138, 0.26, 0.159);
      ears.push({ pivot, s });
    }
    if (i % 4 === 1) {
      oval(face, ink, -0.138, 0.096, 0.226, 0.139, 0.161, 0.071);
      for (let j = 0; j < 3; j++)
        oval(
          dog,
          ink,
          s * 0.242,
          0.065 * sin(j * 4),
          j * 0.19 - 0.22,
          0.028,
          0.074,
          0.089,
        );
    }
    eye(face, s * 0.137, 0.062, 0.28, 0.742);
    oval(face, fur, s * 0.066, -0.103, 0.312, 0.126, 0.099, 0.101);
    for (const dir of sides) {
      const leg = group(root, s * 0.159, 0, dir * 0.283),
        shin = oval(leg, coat, 0, -0.123, 0, 0.081, 0.224, 0.091),
        paw = group(leg, 0, -0.312, 0);
      oval(paw, fur, 0, 0, 0.032, 0.093, 0.081, 0.134);
      legs.push({ leg, shin, paw, s, dir });
    }
  }
  oval(face, dark, 0, -0.038, 0.403, 0.098, 0.073, 0.065);
  oval(face, gleam, 0.025, -0.014, 0.463, 0.024, 0.012, 0.008);
  if (fan) root.rotation.y = -Math.sign(x) * 1.12;
}
dog(0, -1.02, 0.37);
dog(1, 1.08, 0.38);
dog(2, -2.14, -0.25);
dog(3, 1.96, -0.55);
for (let i = 0; i < 10; i++)
  dog(
    i,
    (i % 2 ? 1 : -1) * 4.51,
    i < 4 ? i * 14 - 24 : (i - 4) * 2.65 - 11,
    true,
  );
const dust = [],
  sweat = [];
for (let i = 0; i < 20; i++)
  dust.push(low(scene, [0xe1a57c, 0xffcc89, 0xe98e56][i % 3], 0, 0, 0));
for (let i = 0; i < 6; i++) sweat.push(oval(head, 0x5cdcff, 0, 0, 0));
const sky = mesh(
  scene,
  new THREE.SphereGeometry(160, 48, 32),
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader:
      "varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec3 dir;
 void main(){
 vec3 n=normalize(dir);
 float h=n.y;
 vec3 c=mix(vec3(1.,.75,.28),vec3(1.,.36,.26),smoothstep(.0,.19,h));
 c=mix(c,vec3(.17,.115,.39),smoothstep(.13,.43,h));
 float r=distance(n,normalize(vec3(-.25,.134,-1.)));
 c+=vec3(.44,.35,.08)*exp(-6.*r);
 c=mix(c,vec3(1.,.99,.65),1.-smoothstep(.091,.093,r));
 gl_FragColor=vec4(c,1.);
 }`,
  }),
  0,
  0,
  0,
);
sky.renderOrder = -2;
box(scene, 0xcf6533, 0, -0.105, 0, 190, 0.18, 190);
// Stretch the asphalt grain along the direction of travel.
const asphalt = paint(512, 512, (c) => {
  c.fillStyle = "#484254";
  c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 12000; i++) {
    c.fillStyle = i % 2 ? "#fff5dc13" : "#180b271c";
    c.fillRect(
      Math.random() * 512,
      Math.random() * 512,
      1 + Math.random() * 2,
      Math.random() * 6,
    );
  }
  for (let x of [73, 170, 325, 422]) {
    c.fillStyle = "#190c2116";
    c.fillRect(x, 0, 17, 512);
  }
}).map;
asphalt.wrapT = THREE.RepeatWrapping;
const roadLength = 176;
asphalt.repeat.y = 22;
asphalt.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
mesh(
  scene,
  new THREE.PlaneGeometry(8, roadLength),
  new THREE.MeshStandardMaterial({ map: asphalt }),
  0,
  0,
  0,
).rotation.x = -PI / 2;

for (const s of sides) {
  box(scene, 0xffefb8, s * 3.86, 0.003, 0, 0.105, 0.005, 178);
  for (let i = 0; i < 40; i++) {
    let a = (i * PI) / 20;
    low(
      scene,
      s === 1 ? 0x8e4160 : 0x502f54,
      cos(a) * (48 + s * 11),
      -2,
      sin(a) * (48 + s * 11),
      7 + Math.random() * 10,
      3 + Math.random() * (s === 1 ? 8 : 4),
      9,
    );
  }
}
const stretch = 56,
  track = group(scene);
function acacia(x, z) {
  const tree = group(track, x, 0, z);
  tree.scale.setScalar(0.52 + Math.random() * 0.59);
  const bark = 0x422038;
  mesh(tree, cylinder, bark, 0, 1.32, 0, 0.14, 2.7, 0.141).rotation.z = 0.12;
  for (let i = 0; i < 5; i++) {
    let a = i * 2.51,
      r = i ? 1.49 : 0,
      h = i ? 3 + Math.random() * 0.6 : 3.98;
    const b = group(tree, -0.22, 1.76, 0);
    b.rotation.y = a;
    stroke(b, bark, 0.097, [0, 0, 0], [r * 0.4, 0.47, 0], [r, h - 1.76, 0]);
    low(b, 0x34302b, r, h - 1.76, 0, 1.85, 0.54, 1.55);
    low(b, 0x777024, r, h - 1.563, 0, 1.76, 0.385, 1.52);
  }
}
for (const s of sides) {
  for (let i = 0; i < 14; i++)
    box(track, gold, s * 2.79, 0.005, i * 4 - 28, 0.119, 0.009, 2);
  for (let i = 0; i < 7; i++) acacia(s * (6 + Math.random() * 9), i * 8 - 28);
  for (let i = 0; i < 130; i++) {
    let x = s * (4 + Math.random() * 10),
      z = Math.random() * stretch - 28,
      h = Math.random() ** 3;
    low(
      track,
      i % 3 ? 0xffab29 : 0x943622,
      x,
      0,
      z,
      0.12 + h * 0.55,
      h * 0.45 + 0.06,
      0.19 + h * 0.6,
    );
  }
}
// Batch the roadside grass into a single draw call.
const grass = new THREE.InstancedMesh(
  new THREE.ConeGeometry(1, 1, 3),
  new THREE.MeshStandardMaterial(),
  1440,
);
const blade = new THREE.Object3D();
for (let i = 0; i < grass.count; i += 4) {
  const x = (i % 8 ? 1 : -1) * (4.1 + Math.random() * 6),
    z = Math.random() * stretch - 28;
  for (let j = 0; j < 4; j++) {
    const h = 0.14 + Math.random() * 0.42;
    blade.position.set(x + j * 0.08, h * 0.32, z);
    blade.scale.set(0.061, h, 0.065);
    blade.rotation.z = 0.87 - j * 0.56;
    blade.updateMatrix();
    grass.setMatrixAt(i + j, blade.matrix);
    grass.setColorAt(
      i + j,
      new THREE.Color([0xffb636, 0xe88d21, 0xffcb50, 0xb85d20][j]),
    );
  }
}
scene.add(grass);
const verge = grass.clone(),
  rearVerge = grass.clone();
scene.add(verge, rearVerge);
const gates = [
  "1K",
  "5K",
  "10K",
  "21.1K HALF",
  "30K THE WALL",
  "42.2K PIETERMARITZBURG!",
];
const banners = gates.map(
  (label) =>
    paint(1536, 192, (c) => {
      c.fillStyle = "#063c31";
      c.fillRect(0, 0, 1536, 192);
      c.fillStyle = "#fffbcf";
      c.textAlign = "center";
      c.font = "900 144px sans-serif";
      c.fillText(label, 768, 150, 1460);
    }).map,
);
// Keep the departing and approaching gates alive together. Recycle only
// beyond the fade distance, so either side is readable throughout an orbit.
const firstGate = 47,
  gateSpacing = 72;
const arches = [0, 1].map(() => {
  const arch = group(scene),
    post = new THREE.MeshStandardMaterial({ color: green, transparent: true }),
    glow = new THREE.MeshBasicMaterial({ color: gold, transparent: true }),
    sign = new THREE.MeshBasicMaterial({ map: banners[0], transparent: true });
  for (const s of sides) {
    box(arch, post, s * 3.61, 2.25, 0, 0.32, 4.5, 0.4);
    box(arch, glow, s * 3.4, 2.25, 0, 0.075, 4.5, 0.42);
    const panel = mesh(
      arch,
      new THREE.PlaneGeometry(7.43, 0.95),
      sign,
      0,
      4.35,
      s * 0.21,
    );
    if (s < 0) panel.rotation.y = PI;
  }
  box(arch, glow, 0, 4.35, 0, 7.56, 1.09, 0.4);
  return { arch, post, glow, sign };
});
const flash = place(scene, new THREE.PointLight(0xffcc33, 0, 9), 0, 3, 0);
let width, height, mobile;
function resize() {
  const w = canvas.clientWidth || hero.clientWidth || window.innerWidth;
  const h = canvas.clientHeight || hero.clientHeight || window.innerHeight;
  if (!w || !h) return;
  width = w;
  height = h;
  mobile = width <= 700;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
resize();
window.addEventListener("resize", resize);
window.addEventListener("orientationchange", () => setTimeout(resize, 150));
if (window.visualViewport) window.visualViewport.addEventListener("resize", resize);
if (typeof ResizeObserver !== "undefined") {
  new ResizeObserver(resize).observe(canvas);
}
const forward = new THREE.Vector3();
let orbit = 0,
  altitude = -0.03,
  span,
  targetAngle = angle,
  targetAltitude = altitude,
  targetSpan,
  prev = performance.now(),
  visible = true;
new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(
  canvas,
);
// Phase zero is mid-stance. A planted foot travels exactly -1 unit per
// unit of road. During flight, ease it forward by one whole stride before
// touchdown, matching the ground velocity at both ends of the swing.
const runnerStep = 0.44,
  dogStep = 0.36,
  stance = 0.27;
function footPath(a, step, halfContact, kick) {
  const stride = 2 * PI * step,
    d = (a % (2 * PI)) * step,
    u = THREE.MathUtils.clamp(
      (d - halfContact) / (stride - 2 * halfContact),
      0,
      1,
    ),
    swing = u * u * (3 - 2 * u - kick * (1 - u) ** 2);
  return {
    z: stride * swing - d,
    lift: 1 - cos(PI * u) ** 6,
    swingPhase: 2 * PI * u,
  };
}
function run(phase) {
  runner.position.y = 0.99 + 0.11 * sin(phase) ** 2;
  for (const { s, arm, thigh, knee, ankle } of limbs) {
    const a = phase + (s < 0 ? PI : 0),
      { z, lift, swingPhase } = footPath(a, runnerStep, stance, 1.6),
      down = runner.position.y - 0.166 - lift * (0.32 + 0.14 * sin(swingPhase));
    // Solve the two rigid links to the ankle. A positive X rotation
    // sends a downward-pointing leg toward -Z, with the knee flexing back.
    const bend = Math.acos(
      THREE.MathUtils.clamp(
        (down * down + z * z - thighLength ** 2 - shinLength ** 2) /
          (2 * thighLength * shinLength),
        -1,
        1,
      ),
    );
    thigh.rotation.x =
      Math.atan2(-z, down) -
      Math.atan2(shinLength * sin(bend), thighLength + shinLength * cos(bend));
    knee.rotation.x = bend;
    ankle.rotation.x =
      lift * (0.37 + 0.51 * sin(swingPhase)) - thigh.rotation.x - bend;
    arm.rotation.x = 0.49 + 0.88 * cos(a + 0.85);
  }
  // Each half of the pool follows one shoe's last contact patch.
  dust.forEach((m, i) => {
    const s = i % 2 ? 1 : -1,
      a = phase + (s < 0 ? PI : 0),
      travelled = ((a + stance / runnerStep) % (2 * PI)) * runnerStep,
      age = travelled / (1.4 + (i % 5) * 0.18);
    m.visible = age < 1;
    if (!m.visible) return;
    const size = (0.054 + 0.009 * (i % 7)) * sin(PI * Math.sqrt(age));
    m.position.set(
      s * (0.175 + age * (0.14 + 0.48 * sin(i * 4.7))),
      0.025 + size + age * (0.08 + 0.24 * cos(i) ** 2),
      stance - 0.09 - travelled - age * 0.38 * sin(i * 2.4),
    );
    m.scale.set(size, size * 0.78, size);
  });
}
function gallop({ root, dog, tail, legs, ears, face, fan, z }, i) {
  const drift = fan ? 0 : 0.173 * sin(time * 2 + i);
  // A dog's forward surge adds to the ground speed under its paws.
  const t = (fan ? time * 8 : (gait + drift) / dogStep) + i * 1.87 + 1.15;
  if (!fan) root.position.z = z + drift;
  const bounce = sin(t) ** 2;
  dog.position.y = fan ? 0.448 + 0.32 * bounce : 0.408 + 0.074 * bounce;
  const stretchY = 0.955 + 0.09 * bounce;
  dog.scale.set(1 / Math.sqrt(stretchY), stretchY, 1 / Math.sqrt(stretchY));
  face.rotation.z = 0.107 * sin(t);
  tail.rotation.y = sin(t * 2) * 1.28;
  for (const { pivot, s } of ears) {
    pivot.rotation.x = 0.38 + 0.24 * sin(2 * t - 0.8);
    pivot.rotation.z = s * (0.4 + 0.19 * cos(2 * t - 0.6 + s * 0.13));
  }
  for (const { leg, shin, paw, s, dir } of legs) {
    leg.position.y = dog.position.y - 0.05;
    if (fan) {
      leg.rotation.x = dir > 0 ? -2.3 + 0.32 * sin(t) : 0.13 * sin(t);
      continue;
    }
    const a = t + (dir < 0 ? PI : 0) + s * 0.21,
      foot = footPath(a, dogStep, 0.15, 0),
      // Fold the paw toward its own end of the body during recovery.
      reach = THREE.MathUtils.lerp(foot.z, dir * 0.31, 0.4 * foot.lift),
      down = leg.position.y - 0.081 - 0.125 * foot.lift,
      length = Math.hypot(down, reach);
    leg.rotation.x = Math.atan2(-reach, down);
    shin.scale.y = (0.224 * length) / 0.312;
    shin.position.y = (-0.123 * length) / 0.312;
    paw.position.y = -length;
    paw.rotation.x = -leg.rotation.x;
  }
}
function scrollCourse(power) {
  // Plane rotated -PI/2: v = 0.5 - z / roadLength. Keep the sampled
  // repeat*v + offset constant as a mark travels from z to z - road.
  const tile = roadLength / asphalt.repeat.y;
  asphalt.offset.y = -(road % tile) / tile;
  track.position.z = -(road % stretch);
  for (const item of track.children) {
    const worldZ = item.position.z + track.position.z;
    if (worldZ < -stretch / 2 || worldZ >= stretch / 2)
      item.position.z -=
        Math.floor((worldZ + stretch / 2) / stretch) * stretch;
  }
  grass.position.z = stretch / 2 - ((road + stretch / 2) % stretch);
  verge.position.z = grass.position.z + stretch;
  rearVerge.position.z = grass.position.z - stretch;
  pack.forEach(({ root, fan, z }, i) => {
    if (!fan) return;
    const loop = i < 8 ? stretch : 16;
    root.visible = i < 8 || power > 0;
    root.position.z = loop / 2 - ((road - z + loop / 2) % loop);
  });
  flash.intensity = 0;
  let nearestZ = Infinity;
  arches.forEach(({ arch, sign, glow }, i) => {
    const first = firstGate + i * gateSpacing,
      laps = Math.max(
        0,
        Math.floor((road - first + gateSpacing) / (2 * gateSpacing)),
      ),
      index = 2 * laps + i;
    arch.position.z = first + 2 * laps * gateSpacing - road;
    if (Math.abs(arch.position.z) < Math.abs(nearestZ))
      nearestZ = arch.position.z;
    sign.map = banners[index % gates.length];
    const light = Math.max(0, 1 - Math.abs(arch.position.z) * 1.6);
    flash.intensity += light * 64;
    glow.color.set(gold).lerp(gleam.color, light);
  });
  return nearestZ;
}
function frame(now) {
  if (canvas.clientWidth && canvas.clientHeight && (canvas.clientWidth !== width || canvas.clientHeight !== height)) resize();
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, Math.max(0, (now - prev) / 1000));
  prev = now;
  if (!visible) return;
  time += dt;
  if (boost > 0 && (boost -= dt) <= 0) {
    $("#hero").classList.remove("turbo");
    $("#dispatch").textContent = "";
  }
  const power = Math.min(1, Math.max(0, boost) * 2);
  pace += (turbo - pace) * Math.min(1, dt * 1.5);
  // 1 world unit = 1 m, so signs and markings pass at his real speed.
  road += (dt * kmh()) / 3.6;
  if (!Number.isFinite(road) || road > 1e9) road = 0;
  // Legs speed up with every boost but on a log curve with a ceiling, so
  // the stride never strobes or looks frozen at absurd multipliers.
  const level = Math.log2(Math.max(1, pace));
  const gaitSpeed = Math.min(26, 2.6 * (1 + level * 0.8));
  gait += dt * gaitSpeed;
  if (gait > 1e6) gait = 0;
  window.__judSpeed = { turbo, pace, road, gait, level };
  heelFire(dt);
  const phase = 0.95 + gait / runnerStep;
  run(phase);
  body.rotation.y = 0.172 * sin(phase);
  head.rotation.y = 0.214 - body.rotation.y * 0.68;
  head.rotation.z = 0.049 * cos(phase);
  grin.scale.y = 1 + 0.38 * power;
  eyes.forEach((e) => (e.scale.y = 1.22 * (time % 3.8 > 3.68 ? 0.13 : 1)));
  sweat.forEach((m, i) => {
    const a = (phase * 0.18 + i / 6) % 1;
    m.position.set(
      (i % 2 ? 1 : -1) * (0.62 + a * 0.554),
      0.288 + 0.262 * sin(4 * a),
      -0.56 * a,
    );
    m.scale.set(0.038, 0.088, 0.038).multiplyScalar(sin(a * PI));
    m.rotation.z = i % 2 ? -1 : 1;
  });
  body.rotation.x = 0.13 + Math.min(0.4, level * 0.05);
  pack.forEach(gallop);
  const gateZ = scrollCourse(power);
  // Two stages of damping ease into and out of a cut, including mid-turn
  // reversals. Follow the short arc across the angle wrap.
  const ease = 1 - Math.exp(-dt * 6.6);
  if (mode === 2) orbit += dt * 0.46;
  // Pull back briefly as the banner comes into the side camera's view.
  // Leave manual orbits alone and keep the normal hero framing between gates.
  const reveal =
    mode === 0 && !drag
      ? 1 - THREE.MathUtils.smoothstep(Math.abs(gateZ + 1), 5, 14)
      : 0;
  const sideAngle = 0.43 - reveal * (mobile ? 0.38 : 0.26);
  const delta = [sideAngle, PI + 0.08, orbit][mode] + drag - targetAngle;
  targetAngle += Math.atan2(sin(delta), cos(delta)) * ease;
  targetAltitude +=
    ([-0.03 + reveal * (mobile ? 0.18 : 0.08), 0.17, 0.632][mode] -
      targetAltitude) *
    ease;
  angle += (targetAngle - angle) * ease;
  altitude += (targetAltitude - altitude) * ease;
  const framing = mobile
    ? Math.max(9.4, (5.25 * height) / width)
    : Math.max(5.23, (7.25 * height) / width);
  if (span == null) span = targetSpan = framing;
  targetSpan +=
    (framing + [reveal * (mobile ? 3.1 : 1.9), 1.95, 3.8][mode] - targetSpan) *
    ease;
  span += (targetSpan - span) * ease;
  const fov = mobile ? 52 : 36;
  const distance = span / (2 * Math.tan((fov * PI) / 360));
  camera.fov = fov + power * 4 + Math.min(22, level * 3);
  camera.position.set(
    distance * sin(angle) * cos(altitude),
    1.57 + distance * sin(altitude),
    distance * cos(angle) * cos(altitude),
  );
  if (level > 2) {
    const k = Math.min(0.06, (level - 2) * 0.008);
    camera.position.x += (Math.random() - 0.5) * k;
    camera.position.y += (Math.random() - 0.5) * k;
  }
  camera.lookAt(0, 1.57, 0);
  sky.position.copy(camera.position);
  sky.rotation.y = mobile ? 0.064 : 0;
  // Cull foreground props as they pass between the tracking camera and the pack.
  forward.set(sin(angle), 0, cos(angle));
  for (const item of track.children) {
    item.visible =
      Math.abs(item.position.x) < 4 ||
      forward.dot(item.position) + track.position.z * forward.z < 3.6;
  }
  for (const { root, fan } of pack)
    if (fan && forward.dot(root.position) > 3.45) root.visible = false;
  for (const { arch, glow, post, sign } of arches) {
    const z = arch.position.z;
    const opacity =
      (1 - THREE.MathUtils.smoothstep(Math.abs(z), 48, 69)) *
      (1 -
        THREE.MathUtils.smoothstep(
          z * forward.z,
          1,
          Math.max(5.5, Math.abs(z) * 0.9),
        ));
    arch.visible = opacity > 0;
    glow.opacity = post.opacity = sign.opacity = opacity;
  }

  camera.setViewOffset(
    width,
    height,
    width * ((mobile ? 0 : -0.177) + power * 0.004 * sin(phase)),
    height * ((mobile ? 0.012 : 0.088) + power * 0.003 * cos(phase)),
    width,
    height,
  );
  if (!spaceFrame(dt)) renderer.render(scene, camera);
}
requestAnimationFrame(frame);

// ---------- Escape velocity + space game ----------
const ESCAPE_KMH = 40270;
const space = { on: false, launch: 0, game: false, over: false, score: 0, lives: 3, hit: 0, x: 0, y: 0, tx: 0, ty: 0, speed: 40 };
let best = 0;
try { best = Number(localStorage.getItem("jud-best")) || 0; } catch {}
const gScene = new THREE.Scene();
gScene.background = new THREE.Color(0x02030a);
const gCam = new THREE.PerspectiveCamera(62, 1, 0.1, 600);
gScene.add(new THREE.HemisphereLight(0xffffff, 0x334466, 1.9));
const sunLight = new THREE.DirectionalLight(0xfff1d0, 2.2);
sunLight.position.set(4, 6, 8);
gScene.add(sunLight);
// Starfield
const starGeo = new THREE.BufferGeometry(), STARS = 1600, starPos = new Float32Array(STARS * 3);
for (let i = 0; i < STARS; i++) {
  starPos[i * 3] = (Math.random() - 0.5) * 160;
  starPos[i * 3 + 1] = (Math.random() - 0.5) * 110;
  starPos[i * 3 + 2] = -Math.random() * 300;
}
starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.35, sizeAttenuation: true });
gScene.add(new THREE.Points(starGeo, starMat));
// Earth, atmosphere, moon, ringed planet
const earth = new THREE.Mesh(new THREE.SphereGeometry(60, 48, 32), new THREE.MeshStandardMaterial({ color: 0x1f6fd6, emissive: 0x0a2a66, roughness: 0.8 }));
earth.position.set(0, -92, -70);
gScene.add(earth);
const atmo = new THREE.Mesh(new THREE.SphereGeometry(63, 48, 32), new THREE.MeshBasicMaterial({ color: 0x66ccff, transparent: true, opacity: 0.22, side: THREE.BackSide, blending: THREE.AdditiveBlending }));
atmo.position.copy(earth.position);
gScene.add(atmo);
for (let i = 0; i < 14; i++) {
  const land = new THREE.Mesh(new THREE.SphereGeometry(5 + Math.random() * 6, 10, 8), new THREE.MeshStandardMaterial({ color: 0x3f9a4a, roughness: 1 }));
  const a = Math.random() * PI * 2, b = Math.random() * PI * 0.5;
  land.position.set(60 * cos(a) * sin(b), 60 * cos(b), 60 * sin(a) * sin(b)).multiplyScalar(0.97);
  land.scale.set(1, 0.25, 1);
  land.lookAt(0, 0, 0);
  earth.add(land);
}
const moon = new THREE.Mesh(new THREE.SphereGeometry(7, 32, 24), new THREE.MeshStandardMaterial({ color: 0xd9d4c7, emissive: 0x222222 }));
moon.position.set(48, 26, -230);
gScene.add(moon);
const ringed = new THREE.Group();
ringed.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), new THREE.MeshStandardMaterial({ color: 0xe0a35a, emissive: 0x331a00 })));
const ring = new THREE.Mesh(new THREE.RingGeometry(14, 21, 48), new THREE.MeshBasicMaterial({ color: 0xf5d29a, side: THREE.DoubleSide, transparent: true, opacity: 0.7 }));
ring.rotation.x = 1.2;
ringed.add(ring);
ringed.position.set(-70, 30, -280);
gScene.add(ringed);
// The Justin-rocket
const std = (c, e = 0) => new THREE.MeshStandardMaterial({ color: c, emissive: e, roughness: 0.5 });
const rocket = new THREE.Group();
gScene.add(rocket);
const hull = new THREE.Group();
hull.rotation.x = -PI / 2;
rocket.add(hull);
const fuse = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.5, 2.6, 24), std(0x169b62));
hull.add(fuse);
const band = new THREE.Mesh(new THREE.CylinderGeometry(0.635, 0.6, 0.4, 24), std(0xff8a1f));
band.position.y = -0.55;
hull.add(band);
const bibTex = new THREE.CanvasTexture((() => {
  const c = document.createElement("canvas"); c.width = 256; c.height = 160;
  const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 256, 160);
  x.fillStyle = "#111"; x.font = "bold 92px sans-serif"; x.textAlign = "center"; x.fillText("JUD", 128, 112);
  return c;
})());
bibTex.colorSpace = THREE.SRGBColorSpace;
const bibPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshBasicMaterial({ map: bibTex }));
bibPlane.position.set(0, 0.25, 0.63);
bibPlane.rotation.x = 0;
// bib faces up (toward chase camera) after hull rotation
bibPlane.position.set(0, 0.2, 0.0);
const bibHolder = new THREE.Group();
bibHolder.add(bibPlane);
bibPlane.position.set(0, 0, 0.64);
hull.add(bibHolder);
bibHolder.rotation.y = 0;
for (let i = 0; i < 3; i++) {
  const fin = new THREE.Group();
  fin.rotation.y = (i * 2 * PI) / 3;
  const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.9, 0.7), std(0xffc21a));
  shoe.position.set(0, -1.05, 0.72);
  shoe.rotation.x = 0.5;
  fin.add(shoe);
  hull.add(fin);
}
const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 0.4, 20), std(0x333344));
nozzle.position.y = -1.5;
hull.add(nozzle);
const flameMat = new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
const flame = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.2, 18, 1, true), flameMat);
flame.rotation.x = PI;
flame.position.y = -2.7;
hull.add(flame);
const core = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.3, 14), new THREE.MeshBasicMaterial({ color: 0xfff3b0, blending: THREE.AdditiveBlending, transparent: true }));
core.rotation.x = PI;
core.position.y = -2.2;
hull.add(core);
// Justin's head as the cockpit, looking back at the player
const pilot = head.clone(true);
pilot.position.set(0, 0.25, -1.2);
pilot.rotation.set(-0.15, 0, 0);
pilot.traverse((o) => { if (o.material && o.material.color && o.material.color.getHex() === 0x5cdcff) o.visible = false; });
pilot.scale.setScalar(1.05);
rocket.add(pilot);
const domeMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0, depthWrite: false });
const dome = new THREE.Mesh(new THREE.SphereGeometry(0.95, 24, 18), domeMat);
dome.position.set(0, 0.85, -1.2);
rocket.add(dome);
// Space dogs: clones of the actual pack, in helmets, on little jetpacks
const crew = pack.filter((d) => !d.fan).slice(0, 6).map((d, i) => {
  const g = new THREE.Group();
  const body = d.dog.clone(true);
  body.position.set(0, 0, 0);
  body.rotation.y = PI;
  g.add(body);
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14), domeMat);
  helm.position.set(0, 0.35, -0.38);
  g.add(helm);
  const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.45, 10), std(0x9aa6b8));
  pod.rotation.x = PI / 2;
  pod.position.set(0, 0.25, 0.35);
  g.add(pod);
  const jet = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.8, 10, 1, true), flameMat);
  jet.rotation.x = -PI / 2;
  jet.position.set(0, 0.25, 0.95);
  g.add(jet);
  g.scale.setScalar(1.15);
  const side = i % 2 ? 1 : -1, row = Math.floor(i / 2);
  const off = new THREE.Vector3(side * (1.9 + row * 0.9), -0.5 + row * 0.75 * (row === 1 ? 1 : -0.6), 1.2 + row * 1.1);
  g.position.copy(off);
  gScene.add(g);
  return { g, off, jet, spin: 0 };
});
// Collectibles + obstacles
const things = [];
function bone() {
  const g = new THREE.Group(), m = std(0xffd54a, 0x6b4a00);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1, 10), m);
  shaft.rotation.z = PI / 2;
  g.add(shaft);
  for (const x of [-0.55, 0.55]) for (const y of [-0.15, 0.15]) {
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), m);
    k.position.set(x, y, 0);
    g.add(k);
  }
  return g;
}
function shamrock() {
  const g = new THREE.Group(), m = std(0x2fdc6b, 0x0a5a20);
  for (let i = 0; i < 3; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), m);
    const a = (i * 2 * PI) / 3 + PI / 2;
    leaf.position.set(cos(a) * 0.3, sin(a) * 0.3, 0);
    leaf.scale.set(1, 1, 0.4);
    g.add(leaf);
  }
  return g;
}
function charityRing() {
  return new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.13, 10, 28), new THREE.MeshStandardMaterial({ color: 0x2fdc8f, emissive: 0x2fdc8f, emissiveIntensity: 0.8 }));
}
function megaShamrock() {
  const g = shamrock();
  g.scale.setScalar(1.6);
  g.children.forEach((c) => (c.material = std(0xffd23f, 0xb08000)));
  return g;
}
function asteroid() {
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0x8a7f78, roughness: 1, flatShading: true }));
  m.scale.set(0.9 + Math.random() * 0.8, 0.8 + Math.random() * 0.6, 0.9 + Math.random() * 0.7);
  return m;
}
function satellite() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.9), std(0xcccccc)));
  for (const x of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.6), std(0x2848a8, 0x0a1844));
    p.position.x = x * 0.95;
    g.add(p);
  }
  return g;
}
const LANE_X = 7, LANE_Y = 4.2;
function respawn(t, z) {
  const tight = Math.min(1, (space.t || 0) / 90);
  const spread = t.kind === "bad" ? 0.55 + 0.45 * tight : 1;
  t.mesh.position.set((Math.random() * 2 - 1) * LANE_X * spread, (Math.random() * 2 - 1) * LANE_Y * spread, z);
  if (t.kind === "bad" && Math.random() < 0.35 + 0.3 * Math.min(1, (space.t || 0) / 60)) {
    // Some rocks fly straight at where Justin is, so sitting still gets punished.
    t.mesh.position.x = THREE.MathUtils.clamp(space.x + (Math.random() * 2 - 1) * 1.6, -LANE_X, LANE_X);
    t.mesh.position.y = THREE.MathUtils.clamp(space.y + (Math.random() * 2 - 1) * 1.2, -LANE_Y, LANE_Y);
  }
  t.mesh.visible = true;
  t.hitDone = false;
  t.prevZ = z;
  t.near = false;
}
for (let i = 0; i < 30; i++) {
  const kind = i % 10 < 4 ? "good" : "bad";
  const value = kind === "good" ? (i % 6 === 0 ? 500 : i % 2 ? 100 : 250) : 0;
  const mesh = kind === "good" ? (value === 500 ? megaShamrock() : value === 100 ? bone() : charityRing()) : i % 3 ? asteroid() : satellite();
  const t = { mesh, kind, value, rx: Math.random() * 2, ry: Math.random() * 2 };
  gScene.add(mesh);
  respawn(t, -20 - i * 7);
  things.push(t);
}
// HUD
const hud = document.createElement("div");
hud.id = "space-hud";
hud.innerHTML = '<div class="sh-top"><div><b id="sh-score">0</b><small>SCORE</small></div><div><b id="sh-best">0</b><small>BEST</small></div><div><b id="sh-mult">×1</b><small>COMBO</small></div><div><b id="sh-lives">❤❤❤</b><small>LIVES</small></div><div><b id="sh-speed">0</b><small>MARATHONS/SEC</small></div></div>' +
  '<div id="sh-banner">ESCAPE VELOCITY REACHED!<span>Justin &amp; the dogs have left Earth</span></div>' +
  '<div id="sh-hint">👆 Drag to steer · grab bones &amp; shamrocks · dodge rocks</div>' +
  '<div id="sh-over"><h3>MISSION OVER</h3><div id="sh-new">🏆 NEW HIGH SCORE!</div><div class="sh-big"><small>SCORE</small><b id="sh-final">0</b></div><p>Best <b id="sh-fbest">0</b></p><p id="sh-rank"></p><div id="sh-fund"><div class="sh-fund-row"><span>🐾 <b id="sh-raised">€90</b> raised of the $500</span></div><div class="sh-fund-bar"><i id="sh-raised-bar" style="width:18%"></i></div><small>Once he reaches $500, he’ll actually go to Africa ✈️</small></div><button id="sh-again">TRY AGAIN</button><button id="sh-share">📤 Share score</button><button id="sh-home">Back to Earth</button></div>' +
  '<button id="sh-earth">🌍 Back to Earth</button>';
$("#hero").append(hud);
const flashEl = document.createElement("div");
flashEl.id = "sh-flash";
$("#hero").append(flashEl);
$("#sh-earth").onclick = $("#sh-home").onclick = () => returnToEarth();
$("#sh-again").onclick = () => startGame();
$("#sh-share").onclick = async () => {
  const text = `I scored ${space.score.toLocaleString()} flying Justin & the dogs through space 🚀🐕 Justin has raised €${fundRaised.toLocaleString()} of the $500 he needs to actually go to Africa ✈️ Help Irish Dogs for the Disabled get him there. Beat me: https://judruns.com`;
  const btn = $("#sh-share");
  try {
    if (navigator.share) await navigator.share({ text, url: "https://judruns.com" });
    else { await navigator.clipboard.writeText(text); btn.textContent = "Copied!"; setTimeout(() => (btn.textContent = "📤 Share score"), 1500); }
  } catch {}
};
// Live raised total. Reads raised.json from GitHub (raw, CORS-enabled, fresher than the Pages cache),
// falling back to the copy on this site. A scheduled check keeps raised.json in sync with Eventmaster.
let fundRaised = 90;
const RAISED_SOURCES = [
  "https://raw.githubusercontent.com/jyan366/justin-south-africa-marathon/main/raised.json",
  "./raised.json",
];
async function loadRaised() {
  for (const src of RAISED_SOURCES) {
    try {
      const r = await fetch(src + "?t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) continue;
      const d = await r.json();
      if (typeof d.raised === "number" && isFinite(d.raised) && d.raised >= 0) { fundRaised = d.raised; break; }
    } catch {}
  }
  const el = document.getElementById("sh-raised");
  if (el) el.textContent = "€" + fundRaised.toLocaleString();
  const bar = document.getElementById("sh-raised-bar");
  const pct = Math.round((fundRaised / 500) * 100);
  document.querySelectorAll(".africa-pct").forEach((e) => (e.textContent = pct + "%"));
  if (bar) bar.style.width = Math.max(2, Math.min(100, (fundRaised / 500) * 100)) + "%";
}
loadRaised();
setInterval(loadRaised, 5 * 60 * 1000);
function startGame() {
  Object.assign(space, { game: true, over: false, streak: 0, newBest: false, t: 0, score: 0, lives: 3, hit: 0, x: 0, y: 0, tx: 0, ty: 0, speed: 40 });
  things.forEach((t, i) => respawn(t, -60 - i * 7));
  document.body.classList.remove("sh-gameover");
  updateHud();
}
function updateHud() {
  $("#sh-score").textContent = space.score.toLocaleString();
  $("#sh-best").textContent = Math.max(best, space.score).toLocaleString();
  $("#sh-mult").textContent = "×" + Math.max(1, space.streak);
  $("#sh-mult").parentElement.classList.toggle("hot", space.streak > 1);
  $("#sh-lives").textContent = "❤".repeat(space.lives) + "♡".repeat(3 - space.lives);
  const mps = kmh() / 3600 / 42.195;
  $("#sh-speed").textContent = mps < 10 ? mps.toFixed(1) : Math.round(mps).toLocaleString();
}
// Steering: drag anywhere (touch first), plus keys
const keys = {};
addEventListener("keydown", (e) => {
  if (!space.game) return;
  keys[e.key.toLowerCase()] = true;
  if (e.key.startsWith("Arrow") || e.key === " ") e.preventDefault();
});
addEventListener("keyup", (e) => (keys[e.key.toLowerCase()] = false));
let steer = null;
const hero = $("#hero");
function toTarget(e) {
  const r = hero.getBoundingClientRect();
  if (steer) {
    // Relative drag: the rocket follows your thumb's movement, so it never sits under it.
    space.tx = THREE.MathUtils.clamp(steer.x + ((e.clientX - steer.cx) / r.width) * LANE_X * 3.2, -LANE_X, LANE_X);
    space.ty = THREE.MathUtils.clamp(steer.y - ((e.clientY - steer.cy) / r.height) * LANE_Y * 3.2, -LANE_Y, LANE_Y);
  }
}
hero.addEventListener("pointerdown", (e) => {
  if (!space.game || e.target.closest("button")) return;
  steer = { cx: e.clientX, cy: e.clientY, x: space.tx, y: space.ty };
  document.body.classList.add("sh-touched");
  try { hero.setPointerCapture(e.pointerId); } catch {}
  e.preventDefault();
}, { passive: false });
hero.addEventListener("pointermove", (e) => { if (space.game && steer) { toTarget(e); e.preventDefault(); } }, { passive: false });
const endSteer = () => (steer = null);
hero.addEventListener("pointerup", endSteer);
hero.addEventListener("pointercancel", endSteer);
hero.addEventListener("touchmove", (e) => { if (space.game) e.preventDefault(); }, { passive: false });
function launch() {
  space.on = true;
  space.launch = 0;
  document.body.classList.add("space-launch");
  $("#dispatch").textContent = "ESCAPE VELOCITY! 11.19 km/s. Dogs, hold on!";
  showTurbo();
}
function playGame() {
  if (space.game) return;
  space.on = true;
  space.launch = 2;
  document.body.classList.add("space-launch", "space-game");
  $("#dispatch").textContent = "";
  resize();
  startGame();
}
$("#play").onclick = () => playGame();
function returnToEarth() {
  turbo = 1;
  pace = 1;
  boost = 0;
  Object.assign(space, { on: false, launch: 0, game: false, over: false });
  steer = null;
  document.body.classList.remove("space-launch", "space-game", "sh-gameover", "sh-touched");
  scene.fog.density = 0.019;
  $("#hero").classList.remove("turbo");
  $("#dispatch").textContent = "";
  showTurbo();
  telemetry();
}
window.__judSpace = space;
window.__judReturn = returnToEarth;
const tmp = new THREE.Vector3();
function rank(n) {
  return n < 500 ? "Rank: Parkrun Tourist" : n < 1500 ? "Rank: Couch-to-5K Graduate" : n < 3000 ? "Rank: Sub-3 Strava Menace" : n < 6000 ? "Rank: Orbital Dog Lord" : "Rank: Galactic Marathon God";
}
function popup(text, color, big) {
  const el = document.createElement("div");
  el.className = "sh-pop" + (big ? " big" : "");
  el.textContent = text;
  el.style.color = color;
  const v = rocket.position.clone().project(gCam);
  el.style.left = ((v.x + 1) / 2) * 100 + "%";
  el.style.top = ((1 - v.y) / 2) * 100 - (big ? 16 : 8) + "%";
  hud.append(el);
  setTimeout(() => el.remove(), 900);
  updateHud();
}
// Heel fire: flames billow off both sneakers once he's properly flying.
const fireMat = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
const fireCols = [0xfff07a, 0xffb22e, 0xff6a1a, 0xff2a10].map(fireMat);
const fireGeo = new THREE.SphereGeometry(1, 8, 6);
const flames = Array.from({ length: 140 }, () => {
  const m = new THREE.Mesh(fireGeo, fireCols[0].clone());
  m.visible = false;
  scene.add(m);
  return { m, life: 0, max: 1, vx: 0, vy: 0, vz: 0, s: 0 };
});
let flameIdx = 0, flameAcc = 0;
const heelPos = new THREE.Vector3();
function emitFlame(pos, heat, small) {
  const f = flames[flameIdx++ % flames.length];
  f.m.position.copy(pos);
  f.life = 0;
  f.max = 0.25 + Math.random() * 0.25 + heat * 0.05;
  f.s = (small ? 0.06 : 0.13) * (1 + heat * 0.4) * (0.7 + Math.random() * 0.6);
  f.vx = (Math.random() - 0.5) * 0.6;
  f.vy = 0.6 + Math.random() * (0.8 + heat * 0.3);
  f.vz = -(2 + heat * 1.4) * (0.6 + Math.random() * 0.6);
  f.m.visible = true;
}
function heelFire(dt) {
  const heat = Math.log(Math.max(1, pace)) / Math.log(1.8) - 2.5; // starts after ~3 clicks
  if (heat > 0 && !space.game) {
    flameAcc += dt * Math.min(160, 20 + heat * 14);
    while (flameAcc > 1) {
      flameAcc -= 1;
      const shoe = heels[flameIdx % heels.length];
      shoe.getWorldPosition(heelPos);
      heelPos.z -= 0.15;
      emitFlame(heelPos, heat);
      if (heat > 4 && Math.random() < 0.35) {
        const d = pack.filter((p) => !p.fan)[flameIdx % 6];
        if (d) { d.root.getWorldPosition(heelPos); heelPos.y += 0.1; emitFlame(heelPos, heat * 0.6, true); }
      }
    }
  }
  for (const f of flames) {
    if (!f.m.visible) continue;
    f.life += dt;
    const a = f.life / f.max;
    if (a >= 1 || space.game) { f.m.visible = false; continue; }
    f.m.position.x += f.vx * dt;
    f.m.position.y += f.vy * dt;
    f.m.position.z += f.vz * dt;
    f.m.scale.setScalar(f.s * (1 + a * 1.8));
    f.m.material.color.copy(fireCols[Math.min(3, Math.floor(a * 4))].color);
    f.m.material.opacity = 1 - a;
  }
}
function spaceFrame(dt) {
  if (!space.on && kmh() >= ESCAPE_KMH) launch();
  if (!space.on) return false;
  space.launch += dt;
  const L = space.launch;
  if (!space.game) {
    // Liftoff on the road: Justin and every dog pitch up and blast off together.
    const lift = L * L * 2.2;
    runner.position.y += lift;
    runner.rotation.x = -Math.min(0.9, L * 0.6);
    pack.forEach(({ root, fan }, i) => {
      if (fan) return;
      root.position.y = lift * (0.9 + (i % 4) * 0.08) + 0.3 * sin(time * 9 + i);
      root.rotation.x = -Math.min(0.8, L * 0.55);
    });
    scene.fog.density = 0.019 * Math.max(0, 1 - L / 1.6);
    if (L > 1.8) {
      runner.rotation.x = 0;
      pack.forEach(({ root }) => { root.position.y = 0; root.rotation.x = 0; });
      document.body.classList.add("space-game");
      startGame();
    }
    return false;
  }
  // ---- game ----
  const w = hero.clientWidth, h = hero.clientHeight;
  gCam.aspect = w / h;
  gCam.fov = w < h ? 78 : 62;
  gCam.updateProjectionMatrix();
  renderer.setViewOffset ? 0 : 0;
  camera.clearViewOffset && 0;
  const kx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0),
    ky = (keys.arrowup || keys.w ? 1 : 0) - (keys.arrowdown || keys.s ? 1 : 0);
  if (kx || ky) {
    space.tx = THREE.MathUtils.clamp(space.tx + kx * dt * 12, -LANE_X, LANE_X);
    space.ty = THREE.MathUtils.clamp(space.ty + ky * dt * 9, -LANE_Y, LANE_Y);
  }
  const e = 1 - Math.exp(-dt * 12);
  const px = space.x, py = space.y;
  space.x += (space.tx - space.x) * e;
  space.y += (space.ty - space.y) * e;
  const vx = (space.x - px) / Math.max(dt, 1e-3), vy = (space.y - py) / Math.max(dt, 1e-3);
  rocket.position.set(space.x, space.y, 0);
  rocket.rotation.z = THREE.MathUtils.clamp(-vx * 0.05, -0.6, 0.6);
  rocket.rotation.x = 0.45 + THREE.MathUtils.clamp(vy * 0.03, -0.4, 0.4);
  const fl = 1 + 0.25 * sin(time * 40) + Math.min(1, Math.log2(Math.max(1, pace)) / 14);
  flame.scale.set(1, fl, 1);
  core.scale.set(1, fl, 1);
  // Dogs follow in formation with a springy lag and paddle in zero-G
  crew.forEach((c, i) => {
    tmp.copy(c.off).add(rocket.position);
    const k = 1 - Math.exp(-dt * (5 - i * 0.4));
    c.g.position.lerp(tmp, k);
    c.g.position.y += 0.012 * sin(time * 5 + i);
    c.spin = Math.max(0, c.spin - dt);
    c.g.rotation.set(0.15 * sin(time * 3 + i), c.spin * 12, 0.2 * sin(time * 2 + i));
    c.jet.scale.y = 0.8 + 0.4 * sin(time * 50 + i);
  });
  pack.forEach((d, i) => { if (!d.fan) {} });
  // World speed grows gently with score and with extra turbo clicks
  const extra = Math.log2(Math.max(1, pace / 3000));
  space.t = (space.t || 0) + dt;
  // Welcoming start, then faster and tighter: high scores are earned.
  space.speed = Math.min(140, 34 + space.t * 1.8 + extra * 5);
  const v = space.speed * dt;
  const p = starGeo.attributes.position.array;
  for (let i = 0; i < STARS; i++) {
    p[i * 3 + 2] += v * 2.2;
    if (p[i * 3 + 2] > 8) p[i * 3 + 2] -= 308;
  }
  starGeo.attributes.position.needsUpdate = true;
  starMat.size = 0.3 + Math.min(0.5, space.speed / 220);
  earth.rotation.y += dt * 0.03;
  ringed.rotation.y += dt * 0.1;
  for (const t of things) {
    t.mesh.position.z += v;
    t.mesh.rotation.x += dt * t.rx;
    t.mesh.rotation.y += dt * (t.kind === "good" ? 3 : t.ry);
    const m = t.mesh.position;
    const prevZ = t.prevZ ?? m.z;
    t.prevZ = m.z;
    // Swept check: did the object pass Justin's plane (z = 0) since last frame?
    // A thin window missed fast rocks on slow phone frames, so they floated through.
    const passed = prevZ < 0.6 && m.z >= -0.6 && (prevZ < 0 || m.z >= 0 || Math.abs(m.z) < 1.2);
    if (!space.over && !t.hitDone && passed) {
      const dx = m.x - space.x, dy = m.y - space.y;
      const d2 = dx * dx + dy * dy;
      const size = t.kind === "bad" ? Math.max(t.mesh.scale.x || 1, 1) : 1;
      const r = t.kind === "good" ? 1.9 : 1.35 + 0.75 * size;
      if (d2 < r * r) {
        if (t.kind === "bad" && space.hit > 0) {
          // Still blinking from the last hit: the rock smashes apart instead of sliding through.
          t.hitDone = true;
          t.mesh.visible = false;
        } else {
        t.hitDone = true;
        t.mesh.visible = false;
        if (t.kind === "good") {
          space.streak = Math.min(5, space.streak + 1);
          const pts = t.value * space.streak;
          space.score += pts;
          popup("+" + pts, t.value === 500 ? "#ffd23f" : t.value === 250 ? "#7dffb2" : "#fff3b0");
          if (space.streak > 1) setTimeout(() => popup("×" + space.streak + "!", "#ff9a3c", 1), 120);
          crew.forEach((c) => (c.spin = 0.5));
          flashEl.className = "good";
        } else {
          space.lives -= 1;
          space.streak = 0;
          popup("BONK!", "#ff6b6b");
          space.hit = 1.2;
          flashEl.className = "bad";
          if (space.lives <= 0) {
            space.over = true;
            space.newBest = space.score > best;
            best = Math.max(best, space.score);
            try { localStorage.setItem("jud-best", best); } catch {}
            $("#sh-final").textContent = space.score.toLocaleString();
            $("#sh-fbest").textContent = best.toLocaleString();
            $("#sh-rank").textContent = rank(space.score);
            $("#sh-new").style.display = space.newBest ? "block" : "none";
            document.body.classList.add("sh-gameover");
            loadRaised();
          }
        }
        void flashEl.offsetWidth;
        flashEl.classList.add("on");
        setTimeout(() => flashEl.classList.remove("on"), 160);
        }
      } else if (t.kind === "bad" && d2 < (r + 1.1) * (r + 1.1) && space.hit <= 0) {
        // Near miss: reward a close dodge.
        space.score += 50;
        popup("CLOSE! +50", "#7fd8ff");
      }
    }
    if (m.z > 10) respawn(t, -150 - Math.random() * 30);
  }
  if (!space.over) {
    space.dist = (space.dist || 0) + dt * space.speed * 0.4;
    const whole = Math.floor(space.dist);
    if (whole) { space.score += whole; space.dist -= whole; }
  }
  space.hit = Math.max(0, space.hit - dt);
  const shake = Math.max(0, space.hit - 1.05) * 1.2;
  rocket.visible = space.hit <= 0 || Math.floor(space.hit * 12) % 2 === 0;
  gCam.position.set(space.x * 0.6 + (Math.random() - 0.5) * shake, space.y * 0.6 + 3.2 + (Math.random() - 0.5) * shake, w < h ? 15 : 12.5);
  gCam.lookAt(space.x * 0.7, space.y * 0.7, -6);
  if (Math.round(time * 4) % 2 === 0) updateHud();
  renderer.render(gScene, gCam);
  return true;
}
