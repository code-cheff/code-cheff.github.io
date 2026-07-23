/* ===================== Loader ===================== */
window.addEventListener('load', () => {
  const fill = document.getElementById('loaderFill');
  const loader = document.getElementById('loader');
  let p = 0;
  const t = setInterval(() => {
    p += Math.random() * 18;
    if (p >= 100) {
      p = 100;
      clearInterval(t);
      setTimeout(() => loader.classList.add('done'), 250);
    }
    fill.style.width = p + '%';
  }, 120);
});

/* ===================== Custom cursor ===================== */
const cursorDot = document.getElementById('cursorDot');
const cursorRing = document.getElementById('cursorRing');
let mx = window.innerWidth / 2, my = window.innerHeight / 2;
let rx = mx, ry = my;

window.addEventListener('mousemove', (e) => {
  mx = e.clientX; my = e.clientY;
  cursorDot.style.left = mx + 'px';
  cursorDot.style.top = my + 'px';
});

function animateCursor() {
  rx += (mx - rx) * 0.15;
  ry += (my - ry) * 0.15;
  cursorRing.style.left = rx + 'px';
  cursorRing.style.top = ry + 'px';
  requestAnimationFrame(animateCursor);
}
animateCursor();

document.querySelectorAll('a, button, .project-card, .chip').forEach(el => {
  el.addEventListener('mouseenter', () => cursorRing.classList.add('hover'));
  el.addEventListener('mouseleave', () => cursorRing.classList.remove('hover'));
});

/* ===================== Mobile nav ===================== */
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
navToggle.addEventListener('click', () => {
  navToggle.classList.toggle('open');
  navLinks.classList.toggle('open');
});
navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navToggle.classList.remove('open');
    navLinks.classList.remove('open');
  });
});

/* ===================== Active nav link on scroll ===================== */
const sections = document.querySelectorAll('.section');
const navAnchors = document.querySelectorAll('.nav-links a');
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.getAttribute('id');
      navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
    }
  });
}, { rootMargin: '-45% 0px -45% 0px' });
sections.forEach(s => navObserver.observe(s));

/* ===================== Coffee counter ===================== */
(function initCoffeeCounter() {
  const el = document.getElementById('coffeeStat');
  const countEl = document.getElementById('coffeeCount');
  if (!el || !countEl) return;
  const BASE = 214; // starting estimate, because obviously it wasn't zero
  let count = parseInt(localStorage.getItem('coffeeCount'), 10);
  if (isNaN(count)) count = BASE;
  countEl.textContent = count;
  el.addEventListener('click', () => {
    count += 1;
    localStorage.setItem('coffeeCount', count);
    countEl.textContent = count;
    countEl.style.transform = 'scale(1.3)';
    setTimeout(() => { countEl.style.transform = 'scale(1)'; }, 150);
  });
})();

/* ===================== Confession booth ===================== */
(function initConfessForm() {
  const form = document.getElementById('confessForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const type = document.getElementById('confessType').value;
    const name = document.getElementById('confessName').value.trim() || 'Anonymous';
    const msg = document.getElementById('confessMsg').value.trim();
    const subject = encodeURIComponent(`[Portfolio ${type}] from ${name}`);
    const body = encodeURIComponent(`${msg}\n\n— ${name}`);
    window.location.href = `mailto:sambhav170205@gmail.com?subject=${subject}&body=${body}`;
  });
})();

/* ===================== Reveal on scroll ===================== */
document.querySelectorAll(
  '.about-text, .about-card, .skill-block, .project-card, .timeline-item, .contact-info, .contact-visual, .section-title, .confess-info, .confess-form'
).forEach(el => el.classList.add('reveal'));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      if (entry.target.classList.contains('skill-block')) {
        entry.target.querySelectorAll('.bar').forEach(b => b.classList.add('in'));
      }
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ===================== Three.js particle field ===================== */
(function initThree() {
  const canvas = document.getElementById('bg-canvas');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 6;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);

  // Particle field
  const COUNT = window.innerWidth < 700 ? 400 : 900;
  const positions = new Float32Array(COUNT * 3);
  const speeds = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
    speeds[i] = 0.2 + Math.random() * 0.6;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const colorA = new THREE.Color(0x5eead4);
  const colorB = new THREE.Color(0x7c8cff);
  const colorC = new THREE.Color(0xff5ec4);
  const colors = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const c = [colorA, colorB, colorC][i % 3];
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.035,
    vertexColors: true,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  // "Swara" neural core — a sphere of nodes wired together like a small brain
  const NODES = window.innerWidth < 700 ? 55 : 90;
  const RADIUS = 1.9;
  const nodePositions = [];
  for (let i = 0; i < NODES; i++) {
    // fibonacci sphere distribution
    const phi = Math.acos(1 - (2 * (i + 0.5)) / NODES);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const x = RADIUS * Math.sin(phi) * Math.cos(theta);
    const y = RADIUS * Math.sin(phi) * Math.sin(theta);
    const z = RADIUS * Math.cos(phi);
    nodePositions.push(new THREE.Vector3(x, y, z));
  }

  const nodeGeo = new THREE.BufferGeometry();
  const nodeArr = new Float32Array(NODES * 3);
  nodePositions.forEach((v, i) => { nodeArr[i*3] = v.x; nodeArr[i*3+1] = v.y; nodeArr[i*3+2] = v.z; });
  nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodeArr, 3));
  const nodeMat = new THREE.PointsMaterial({
    size: 0.11,
    color: 0x5eead4,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });
  const nodeCloud = new THREE.Points(nodeGeo, nodeMat);

  // connect each node to its nearest few neighbors — a sparse neural network look
  const linePts = [];
  const NEIGHBORS = 3;
  for (let i = 0; i < NODES; i++) {
    const dists = [];
    for (let j = 0; j < NODES; j++) {
      if (i === j) continue;
      dists.push([nodePositions[i].distanceTo(nodePositions[j]), j]);
    }
    dists.sort((a, b) => a[0] - b[0]);
    for (let k = 0; k < NEIGHBORS; k++) {
      const j = dists[k][1];
      if (j > i) linePts.push(nodePositions[i], nodePositions[j]);
    }
  }
  const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
  const lineMat = new THREE.LineBasicMaterial({ color: 0x7c8cff, transparent: true, opacity: 0.12 });
  const lines = new THREE.LineSegments(lineGeo, lineMat);

  const neuralCore = new THREE.Group();
  neuralCore.add(lines);
  neuralCore.add(nodeCloud);
  scene.add(neuralCore);

  // pulsing glow core representing Swara
  const coreGeo = new THREE.IcosahedronGeometry(0.14, 2);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xff5ec4, transparent: true, opacity: 0.4,
    depthWrite: false, blending: THREE.AdditiveBlending
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  scene.add(core);

  // highlight marker — lights up whichever node is currently hovered/tapped
  const highlightGeo = new THREE.SphereGeometry(0.16, 12, 12);
  const highlightMat = new THREE.MeshBasicMaterial({
    color: 0xffffff, transparent: true, opacity: 0.95,
    depthWrite: false, blending: THREE.AdditiveBlending
  });
  const highlightMesh = new THREE.Mesh(highlightGeo, highlightMat);
  highlightMesh.visible = false;
  scene.add(highlightMesh);

  let targetX = 0, targetY = 0;
  window.addEventListener('mousemove', (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // ===== Node facts: hover/tap a neural node to learn something about Sambhav =====
  const FACTS = [
    "I'm an AI/ML Engineer studying Computer Science at Manipal University Jaipur.",
    "My personal AI assistant Swara automates my study workflow — and secretly runs this site.",
    "I'm building E-mali, an app that helps farmers detect plant diseases from a photo.",
    "I once built a home security system just because I could.",
    "Python is my most fluent language — 95% and counting.",
    "I also write C/C++, Kotlin, and Java.",
    "My go-to ML stack is PyTorch and TensorFlow.",
    "I play chess — badly, but with a lot of confidence.",
    "Gardening is basically how I debug my brain.",
    "I sketch things I never finish. It's a whole personality trait.",
    "Dancing is my other rotation matrix.",
    "I graduate in 2026 — allegedly.",
    "Ask me about localized AI models sometime, I won't stop talking.",
    "I built Swara because repeating myself got exhausting.",
    "This neural sphere is just nodes and lines, no actual neurons. Yet.",
    "I believe in problem solving over panicking.",
    "Active listening is a skill I had to learn the hard way.",
    "Before Manipal, I was at Alwar Public School.",
    "The coffee counter in the About section is not fictional. Go check it.",
    "OpenCV taught me a level of patience I didn't know I needed."
  ];
  const nodeFacts = nodePositions.map((_, i) => FACTS[i % FACTS.length]);

  const raycaster = new THREE.Raycaster();
  raycaster.params.Points.threshold = 0.4;
  const ndc = new THREE.Vector2(-99, -99);
  const tooltip = document.getElementById('nodeTooltip');
  let hoveredIndex = -1;
  let pointerX = 0, pointerY = 0;

  function updateNdc(clientX, clientY) {
    ndc.x = (clientX / window.innerWidth) * 2 - 1;
    ndc.y = -(clientY / window.innerHeight) * 2 + 1;
    pointerX = clientX;
    pointerY = clientY;
  }

  function checkNodeHover() {
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObject(nodeCloud);
    if (hits.length) {
      const idx = hits[0].index;
      if (idx !== hoveredIndex) {
        hoveredIndex = idx;
        tooltip.textContent = nodeFacts[idx];
        tooltip.classList.add('show');
        highlightMesh.visible = true;
      }
      const wp = nodePositions[idx].clone();
      nodeCloud.localToWorld(wp);
      highlightMesh.position.copy(wp);
      tooltip.style.left = pointerX + 'px';
      tooltip.style.top = pointerY + 'px';
    } else if (hoveredIndex !== -1) {
      hoveredIndex = -1;
      tooltip.classList.remove('show');
      highlightMesh.visible = false;
    }
  }

  window.addEventListener('mousemove', (e) => {
    updateNdc(e.clientX, e.clientY);
  });
  window.addEventListener('mouseleave', () => {
    ndc.set(-99, -99);
    hoveredIndex = -1;
    tooltip.classList.remove('show');
  });

  // tap support for touch devices
  window.addEventListener('touchstart', (e) => {
    if (!e.touches.length) return;
    const touch = e.touches[0];
    updateNdc(touch.clientX, touch.clientY);
    checkNodeHover();
    if (hoveredIndex !== -1) {
      clearTimeout(window.__nodeTooltipTimer);
      window.__nodeTooltipTimer = setTimeout(() => {
        hoveredIndex = -1;
        tooltip.classList.remove('show');
      }, 3000);
    }
  }, { passive: true });

  const clock = new THREE.Clock();
  function tick() {
    const t = clock.getElapsedTime();

    points.rotation.y = t * 0.02 + targetX * 0.15;
    points.rotation.x = t * 0.01 + targetY * 0.1;

    neuralCore.rotation.y = t * 0.09 + targetX * 0.1;
    neuralCore.rotation.x = t * 0.04 + targetY * 0.06;

    const pulse = 1 + Math.sin(t * 2) * 0.15;
    core.scale.setScalar(pulse);
    core.rotation.y = t * 0.3;

    camera.position.x += (targetX * 0.6 - camera.position.x) * 0.04;
    camera.position.y += (-targetY * 0.4 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);

    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    checkNodeHover();

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();
