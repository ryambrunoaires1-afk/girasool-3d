import * as THREE from "three";

document.addEventListener("DOMContentLoaded", () => {
  initBgParticles();
  const bouquet = initBouquet3D();

  const playBtn = document.getElementById("play-btn");
  const introScreen = document.getElementById("intro-screen");
  const revealScreen = document.getElementById("reveal-screen");
  const dragHint = document.getElementById("drag-hint");
  let started = false;

  playBtn.addEventListener("click", () => {
    if (started) return;
    started = true;
    playBtn.disabled = true;

    introScreen.classList.remove("active");
    setTimeout(() => {
      revealScreen.classList.add("active");
      revealTextSmooth("Em homenagem à melhor namorada do mundo ❤️");
      bouquet.startReveal();
      setTimeout(() => dragHint.classList.add("visible"), 1200);
    }, 340);
  });
});

function revealTextSmooth(text) {
  const el = document.getElementById("dedication-text");
  el.innerHTML = "";
  const chars = Array.from(text);
  const spans = chars.map((ch) => {
    const s = document.createElement("span");
    s.className = "char-reveal";
    s.textContent = ch;
    el.appendChild(s);
    return s;
  });

  const step = Math.max(15, Math.min(26, Math.floor(850 / chars.length)));
  spans.forEach((span, i) => {
    setTimeout(() => span.classList.add("shown"), i * step);
  });
}

function initBgParticles() {
  const canvas = document.getElementById("particles-canvas");
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, dpr = 1;
  const list = [];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resize();
  window.addEventListener("resize", resize);

  const count = w < 460 ? 32 : 68;
  for (let i = 0; i < count; i++) {
    list.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.8 + 0.6,
      vx: (Math.random() - 0.5) * 0.2,
      vy: -(Math.random() * 0.32 + 0.1),
      p: Math.random() * Math.PI * 2,
      ps: Math.random() * 0.03 + 0.012,
      blue: Math.random() > 0.25
    });
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);
    for (const pt of list) {
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.p += pt.ps;
      if (pt.y < -12) { pt.y = h + 12; pt.x = Math.random() * w; }
      if (pt.x < -12) pt.x = w + 12;
      if (pt.x > w + 12) pt.x = -12;

      const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(pt.p));
      const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, pt.r * 4.2);
      if (pt.blue) {
        g.addColorStop(0, `rgba(130, 205, 255, ${a})`);
        g.addColorStop(0.5, `rgba(41, 121, 255, ${a * 0.35})`);
        g.addColorStop(1, "rgba(41, 121, 255, 0)");
      } else {
        g.addColorStop(0, `rgba(255, 224, 120, ${a * 0.7})`);
        g.addColorStop(1, "rgba(255, 200, 60, 0)");
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r * 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  tick();
}

// Textura realista das sementes (cor + relevo/bump) em espiral áurea
function createSeedTextures() {
  const size = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  const cx = size / 2;
  const cy = size / 2;

  const baseGrad = cCtx.createRadialGradient(cx, cy, 12, cx, cy, size * 0.5);
  baseGrad.addColorStop(0, "#1c0f06");
  baseGrad.addColorStop(0.42, "#2f1907");
  baseGrad.addColorStop(0.75, "#4c2708");
  baseGrad.addColorStop(1, "#703c0a");
  cCtx.fillStyle = baseGrad;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = "#202020";
  bCtx.fillRect(0, 0, size, size);

  const golden = 2.39996323;
  const total = 920;
  for (let i = 0; i < total; i++) {
    const t = i / total;
    const dist = Math.sqrt(t) * (size * 0.47);
    const angle = i * golden;
    const x = cx + Math.cos(angle) * dist;
    const y = cy + Math.sin(angle) * dist;
    const r = 2.4 + t * 4.1;

    // Anel externo mais dourado/pólen como em girassol real
    if (t > 0.72) {
      cCtx.fillStyle = i % 2 === 0 ? "#c4841c" : "#8f540e";
    } else if (t > 0.45) {
      cCtx.fillStyle = i % 2 === 0 ? "#5a3210" : "#381c08";
    } else {
      cCtx.fillStyle = i % 2 === 0 ? "#2e1708" : "#180b03";
    }

    cCtx.beginPath();
    cCtx.ellipse(x, y, r, r * 0.78, angle, 0, Math.PI * 2);
    cCtx.fill();

    // Brilho sutil de pólen na borda externa
    if (t > 0.76 && i % 3 === 0) {
      cCtx.fillStyle = "rgba(255, 206, 62, 0.55)";
      cCtx.beginPath();
      cCtx.arc(x, y, r * 0.35, 0, Math.PI * 2);
      cCtx.fill();
    }

    // Relevo para bumpMap
    bCtx.fillStyle = t > 0.7 ? "#d8d8d8" : "#9c9c9c";
    bCtx.beginPath();
    bCtx.arc(x, y, r * 0.85, 0, Math.PI * 2);
    bCtx.fill();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  return { map, bumpMap };
}

// Textura realista de pétala de girassol (gradiente âmbar→amarelo ouro + nervuras)
function createPetalTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 256, 0, 0);
  grad.addColorStop(0.0, "#a84e00");
  grad.addColorStop(0.18, "#d97a00");
  grad.addColorStop(0.45, "#f7a800");
  grad.addColorStop(0.78, "#ffcf26");
  grad.addColorStop(1.0, "#ffe466");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  // Nervuras longitudinais delicadas
  ctx.strokeStyle = "rgba(180, 92, 0, 0.24)";
  ctx.lineWidth = 1.6;
  for (let i = 1; i <= 7; i++) {
    const x = (128 / 8) * i;
    ctx.beginPath();
    ctx.moveTo(64 + (x - 64) * 0.35, 256);
    ctx.quadraticCurveTo(x, 128, 64 + (x - 64) * 0.25, 0);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Textura realista de folha verde com nervura central
function createLeafTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext("2d");

  const grad = ctx.createLinearGradient(0, 256, 0, 0);
  grad.addColorStop(0, "#1c3f14");
  grad.addColorStop(0.55, "#2f6b22");
  grad.addColorStop(1, "#4c8f36");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);

  ctx.strokeStyle = "rgba(140, 200, 110, 0.38)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, 256);
  ctx.lineTo(64, 8);
  ctx.stroke();

  ctx.lineWidth = 1.5;
  for (let y = 40; y < 230; y += 32) {
    ctx.beginPath();
    ctx.moveTo(64, y);
    ctx.quadraticCurveTo(36, y - 16, 12, y - 28);
    ctx.moveTo(64, y);
    ctx.quadraticCurveTo(92, y - 16, 116, y - 28);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPetalGeometry(length = 1.15, width = 0.31, curve = 0.28) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-width, length * 0.25, -width * 0.85, length * 0.72, 0, length);
  shape.bezierCurveTo(width * 0.85, length * 0.72, width, length * 0.25, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 12);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const ratio = Math.max(0, Math.min(1, y / length));
    // Curvatura natural + leve concavidade transversal
    const z = Math.sin(ratio * Math.PI) * curve - Math.pow(ratio, 2.3) * 0.16 - (x * x) * 0.45;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createLeafGeometry(length = 1.25, width = 0.46) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-width, length * 0.22, -width * 0.95, length * 0.75, 0, length);
  shape.bezierCurveTo(width * 0.95, length * 0.75, width, length * 0.22, 0, 0);
  const geo = new THREE.ShapeGeometry(shape, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const ratio = Math.max(0, Math.min(1, y / length));
    const z = Math.sin(ratio * Math.PI) * 0.22 - Math.abs(x) * 0.18;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function createSunflower3D(scale, seedTextures, petalTex, leafTex, petalGeo, leafGeo) {
  const flower = new THREE.Group();

  // Miolo convexo com textura e relevo de sementes
  const centerGeo = new THREE.SphereGeometry(0.47, 36, 26);
  centerGeo.scale(1, 1, 0.36);
  const centerMat = new THREE.MeshStandardMaterial({
    map: seedTextures.map,
    bumpMap: seedTextures.bumpMap,
    bumpScale: 0.055,
    roughness: 0.88,
    metalness: 0.02
  });
  const centerMesh = new THREE.Mesh(centerGeo, centerMat);
  centerMesh.position.z = 0.07;
  flower.add(centerMesh);

  // Receptáculo verde atrás do miolo (visual realista quando gira 360°)
  const backGeo = new THREE.SphereGeometry(0.48, 24, 16, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5);
  backGeo.rotateX(Math.PI * 0.5);
  backGeo.scale(1, 1, 0.42);
  const backMat = new THREE.MeshStandardMaterial({
    color: 0x26581b,
    roughness: 0.78
  });
  const backMesh = new THREE.Mesh(backGeo, backMat);
  backMesh.position.z = -0.02;
  flower.add(backMesh);

  // 3 camadas densas de pétalas reais com textura e nervuras
  const layers = [
    { count: 24, tilt: 1.32, lenScale: 1.05, color: 0xffe0b2, zOff: -0.06, phase: 0.12 },
    { count: 24, tilt: 1.08, lenScale: 0.96, color: 0xffffff, zOff: 0.0,   phase: 0.0 },
    { count: 18, tilt: 0.86, lenScale: 0.78, color: 0xfff5c0, zOff: 0.05,  phase: 0.2 }
  ];

  layers.forEach((layer) => {
    const mat = new THREE.MeshStandardMaterial({
      map: petalTex,
      color: layer.color,
      roughness: 0.52,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
    for (let i = 0; i < layer.count; i++) {
      const angle = (Math.PI * 2 / layer.count) * i + layer.phase;
      const pivot = new THREE.Group();
      pivot.rotation.z = angle;

      const petal = new THREE.Mesh(petalGeo, mat);
      const jitter = 0.91 + 0.16 * Math.sin(i * 2.7 + layer.phase * 5);
      petal.scale.set(0.95 + 0.08 * Math.cos(i * 3.1), layer.lenScale * jitter, 1);
      petal.position.set(0, 0.34, layer.zOff);
      petal.rotation.x = layer.tilt + (Math.sin(i * 4.2) * 0.06);

      pivot.add(petal);
      flower.add(pivot);
    }
  });

  // Sépalas verdes em volta da parte de trás da flor
  const leafMat = new THREE.MeshStandardMaterial({
    map: leafTex,
    roughness: 0.7,
    metalness: 0.01,
    side: THREE.DoubleSide
  });
  for (let i = 0; i < 8; i++) {
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.scale.setScalar(0.46);
    leaf.position.set(0, 0, -0.14);
    leaf.rotation.z = (Math.PI * 2 / 8) * i + 0.2;
    leaf.rotation.x = -0.82;
    flower.add(leaf);
  }

  flower.scale.setScalar(scale);
  return flower;
}

function createBlueRibbon3D() {
  const ribbon = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0x2274ff,
    emissive: 0x09225e,
    emissiveIntensity: 0.32,
    roughness: 0.3,
    metalness: 0.2,
    side: THREE.DoubleSide
  });

  const bandGeo = new THREE.CylinderGeometry(0.46, 0.49, 0.26, 28, 1, true);
  ribbon.add(new THREE.Mesh(bandGeo, mat));

  const loopGeo = new THREE.TorusGeometry(0.32, 0.09, 14, 24);
  const leftLoop = new THREE.Mesh(loopGeo, mat);
  leftLoop.scale.set(1.25, 0.72, 0.65);
  leftLoop.position.set(-0.42, 0.05, 0.26);
  leftLoop.rotation.y = 0.45;
  ribbon.add(leftLoop);

  const rightLoop = new THREE.Mesh(loopGeo, mat);
  rightLoop.scale.set(1.25, 0.72, 0.65);
  rightLoop.position.set(0.42, 0.05, 0.26);
  rightLoop.rotation.y = -0.45;
  ribbon.add(rightLoop);

  const knot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.22), mat);
  knot.position.set(0, 0.02, 0.44);
  ribbon.add(knot);

  const tailGeo = new THREE.PlaneGeometry(0.22, 1.05, 2, 8);
  const pos = tailGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    pos.setZ(i, Math.sin(y * 3.2) * 0.08);
  }
  tailGeo.computeVertexNormals();

  const tailL = new THREE.Mesh(tailGeo, mat);
  tailL.position.set(-0.18, -0.58, 0.36);
  tailL.rotation.set(0.18, 0.15, 0.24);
  ribbon.add(tailL);

  const tailR = new THREE.Mesh(tailGeo, mat);
  tailR.position.set(0.18, -0.58, 0.36);
  tailR.rotation.set(0.18, -0.15, -0.24);
  ribbon.add(tailR);

  return ribbon;
}

function initBouquet3D() {
  const container = document.getElementById("bouquet-3d");
  const scene = new THREE.Scene();

  // Câmera mais afastada para visualizar todo o buquê com folga
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0.4, 11.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xdceaff, 0.9));

  const keyLight = new THREE.DirectionalLight(0xfff1c4, 2.35);
  keyLight.position.set(4, 7, 6);
  scene.add(keyLight);

  const blueRim = new THREE.DirectionalLight(0x4d9bff, 1.35);
  blueRim.position.set(-5, 2, -4);
  scene.add(blueRim);

  const warmFill = new THREE.PointLight(0xffbe2e, 1.15, 18);
  warmFill.position.set(0, 2.4, 3.6);
  scene.add(warmFill);

  const bouquetGroup = new THREE.Group();
  bouquetGroup.position.y = -0.3;
  scene.add(bouquetGroup);

  const seedTextures = createSeedTextures();
  const petalTex = createPetalTexture();
  const leafTex = createLeafTexture();
  const petalGeo = createPetalGeometry(1.12, 0.31, 0.28);
  const leafGeo = createLeafGeometry(1.3, 0.45);

  const stemMat = new THREE.MeshStandardMaterial({ color: 0x2b621f, roughness: 0.75 });
  const configs = [
    { pos: [0, 2.45, -0.35], rot: [-0.25, 0, 0], scale: 0.88, delay: 0.18 },
    { pos: [-1.15, 2.0, -0.45], rot: [-0.22, 0.32, 0.36], scale: 0.82, delay: 0.26 },
    { pos: [1.15, 2.0, -0.45], rot: [-0.22, -0.32, -0.36], scale: 0.82, delay: 0.34 },
    { pos: [-1.65, 1.05, 0.05], rot: [-0.14, 0.42, 0.54], scale: 0.9, delay: 0.44 },
    { pos: [1.65, 1.05, 0.05], rot: [-0.14, -0.42, -0.54], scale: 0.9, delay: 0.5 },
    { pos: [-0.68, 1.18, 0.55], rot: [-0.12, 0.18, 0.18], scale: 0.98, delay: 0.58 },
    { pos: [0.68, 1.16, 0.55], rot: [-0.12, -0.18, -0.18], scale: 0.98, delay: 0.64 }
  ];

  const animatedFlowers = [];
  configs.forEach((cfg) => {
    const start = new THREE.Vector3(cfg.pos[0] * 0.22, -1.55, cfg.pos[2] * 0.25);
    const end = new THREE.Vector3(...cfg.pos);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cfg.pos[0] * 0.12, -2.55, 0),
      new THREE.Vector3(cfg.pos[0] * 0.45, -0.95, cfg.pos[2] * 0.45),
      end
    ]);

    const stemGeo = new THREE.TubeGeometry(curve, 18, 0.085, 8, false);
    const stem = new THREE.Mesh(stemGeo, stemMat);
    stem.scale.setScalar(0.001);
    bouquetGroup.add(stem);

    const flower = createSunflower3D(cfg.scale, seedTextures, petalTex, leafTex, petalGeo, leafGeo);
    flower.position.copy(start);
    flower.rotation.set(...cfg.rot);
    flower.scale.setScalar(0.001);
    bouquetGroup.add(flower);

    animatedFlowers.push({ flower, stem, start, end, targetScale: cfg.scale, delay: cfg.delay });
  });

  const extraLeafMat = new THREE.MeshStandardMaterial({ map: leafTex, roughness: 0.68, side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 / 6) * i;
    const leaf = new THREE.Mesh(leafGeo, extraLeafMat);
    leaf.position.set(Math.cos(a) * 0.65, -0.35, Math.sin(a) * 0.65);
    leaf.rotation.set(-0.9, -a, a);
    leaf.scale.setScalar(0.85);
    bouquetGroup.add(leaf);
  }

  const ribbon = createBlueRibbon3D();
  ribbon.position.set(0, -1.15, 0);
  ribbon.scale.setScalar(0.001);
  bouquetGroup.add(ribbon);

  const sparkCount = 90;
  const sparkPositions = new Float32Array(sparkCount * 3);
  for (let i = 0; i < sparkCount; i++) {
    const r = 1.8 + Math.random() * 2.5;
    const theta = Math.random() * Math.PI * 2;
    const phi = (Math.random() - 0.35) * Math.PI * 0.7;
    sparkPositions[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
    sparkPositions[i * 3 + 1] = Math.sin(phi) * r + 1.2;
    sparkPositions[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPositions, 3));
  const sparkMat = new THREE.PointsMaterial({ color: 0x8fd2ff, size: 0.09, transparent: true, opacity: 0.85 });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  bouquetGroup.add(sparks);

  // Sensibilidade bem mais baixa e suave ao girar com o dedo
  let dragging = false;
  let lastX = 0, lastY = 0;
  let velY = 0, velX = 0;
  let rotY = 0, rotX = 0.08;

  function onPointerDown(e) {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    velY = 0;
    velX = 0;
  }

  function onPointerMove(e) {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    // Sensibilidade reduzida (~3x mais controlada)
    velY = dx * 0.004;
    velX = dy * 0.0028;
    rotY += velY;
    rotX = Math.max(-0.48, Math.min(0.55, rotX + velX));
  }

  function onPointerUp() {
    dragging = false;
  }

  container.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);

  function resize() {
    const rect = container.getBoundingClientRect();
    const w = Math.max(240, rect.width);
    const h = Math.max(300, rect.height);
    camera.aspect = w / h;
    // Mais distante no celular (12.2) e no desktop (10.8) para enquadrar tudo com folga
    camera.position.z = w < 460 ? 12.2 : 10.8;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  window.addEventListener("resize", resize);

  let active = false;
  let startTime = 0;

  function animate(now) {
    const t = now * 0.001;
    const elapsed = active ? (now - startTime) * 0.001 : 0;

    if (active) {
      animatedFlowers.forEach((item) => {
        const p = Math.max(0, Math.min(1, (elapsed - item.delay) / 0.65));
        const eased = 1 - Math.pow(1 - p, 3);
        item.flower.position.lerpVectors(item.start, item.end, eased);
        const s = Math.max(0.001, item.targetScale * eased);
        item.flower.scale.setScalar(s);
        item.stem.scale.set(1, Math.max(0.001, eased), 1);
      });

      const rp = Math.max(0, Math.min(1, (elapsed - 0.55) / 0.45));
      ribbon.scale.setScalar(Math.max(0.001, rp));
    }

    if (!dragging) {
      // Giro automático bem sutil + amortecimento suave
      rotY += velY + 0.0022;
      rotX += velX;
      velY *= 0.9;
      velX *= 0.88;
      rotX = Math.max(-0.42, Math.min(0.48, rotX));
    }

    bouquetGroup.rotation.y = rotY;
    bouquetGroup.rotation.x = rotX + Math.sin(t * 1.1) * 0.015;
    sparks.rotation.y = -t * 0.06;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  return {
    startReveal() {
      active = true;
      startTime = performance.now();
    }
  };
}
