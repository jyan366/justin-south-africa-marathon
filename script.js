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
let hype = 0,
  boost = 0,
  mode = 0,
  drag = 0,
  angle = 0.43,
  time = 0,
  road = 0;
try {
  hype = Number(localStorage.getItem("jc-hype")) || 0;
} catch {}
$("output").value = hype;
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
  $("output").value = ++hype;
  try {
    localStorage.setItem("jc-hype", hype);
  } catch {}
  boost = 4;
  turbo = turbo < 1.5 ? 2 : Math.min(1e6, turbo * 1.6);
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
    r.onclick = () => {
      turbo = 1;
      showTurbo();
    };
    const host = $(".actions");
    host.style.position = "relative";
    host.append(r);
  }
  t.textContent = turbo > 1 ? `TURBO ×${turbo < 100 ? turbo.toFixed(1) : Math.round(turbo).toLocaleString()}` : "";
  $("#turbo-reset").style.display = turbo > 1 ? "block" : "none";
}
function telemetry() {
  const b = boost > 0 ? 1 : 0;
  [
    ((13.6 + Math.sin(time * 3)) * pace + b * 29).toFixed(1),
    Math.round(152 + 4 * Math.sin(time) + b * 39),
    Math.round(87 + 2 * Math.cos(time) - b * 68),
    4 + hype * 6,
  ].forEach(
    (v, i) =>
      (stats[i].innerHTML =
        `${v} <small>${["km/h", "bpm", "%", ""][i]}</small>`),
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
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  mobile = width <= 700;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
}
resize();
window.addEventListener("resize", resize);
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
  road += dt * (4.4 * pace + power * 8);
  if (!Number.isFinite(road) || road > 1e9) road = 0;
  // Legs speed up with every boost but on a log curve with a ceiling, so
  // the stride never strobes or looks frozen at absurd multipliers.
  const level = Math.log2(Math.max(1, pace));
  const gaitSpeed = Math.min(26, 4.4 * (1 + level * 0.75)) + power * 3;
  gait += dt * gaitSpeed;
  if (gait > 1e6) gait = 0;
  window.__judSpeed = { turbo, pace, road, gait, level };
  drawStreaks(dt, level);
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
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);
