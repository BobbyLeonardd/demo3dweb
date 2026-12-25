(function () {
  'use strict';

  /* Reveal on scroll */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 }) : null;
  document.querySelectorAll('.reveal').forEach(function (el) {
    if (io) io.observe(el); else el.classList.add('in');
  });

  /* Card tilt (desktop pointer only) */
  if (window.matchMedia('(pointer:fine)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(function (el) {
      var target = el.classList.contains('showcase') ? el.firstElementChild : el;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        target.style.transform = 'rotateY(' + (x * 9) + 'deg) rotateX(' + (-y * 9) + 'deg) translateY(-4px)';
      });
      el.addEventListener('pointerleave', function () { target.style.transform = ''; });
    });
  }

  /* 3D hero */
  var canvas = document.getElementById('scene');
  var fallback = document.querySelector('.stage-fallback');
  function fail() { if (fallback) fallback.hidden = false; if (canvas) canvas.style.display = 'none'; }
  if (!window.THREE || !canvas) { fail(); return; }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  } catch (e) { fail(); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(6.4, 4.2, 8.6);
  camera.lookAt(0, 1.1, 0);

  scene.add(new THREE.HemisphereLight(0xfff3d6, 0x1a1a22, 0.75));
  var sun = new THREE.DirectionalLight(0xffe9b8, 1.55);
  sun.position.set(6, 10, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -6; sun.shadow.camera.right = 6;
  sun.shadow.camera.top = 6; sun.shadow.camera.bottom = -6;
  sun.shadow.radius = 6;
  scene.add(sun);
  var rim = new THREE.PointLight(0xd4af37, 0.9, 30);
  rim.position.set(-7, 4, -5);
  scene.add(rim);
  var fill = new THREE.PointLight(0x8fb4ff, 0.35, 30);
  fill.position.set(-5, 3, 7);
  scene.add(fill);

  var world = new THREE.Group();
  scene.add(world);

  /* Floating island platform */
  var gold = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.28 });
  var darkStone = new THREE.MeshStandardMaterial({ color: 0x23232a, metalness: 0.25, roughness: 0.75 });
  var island = new THREE.Mesh(new THREE.CylinderGeometry(3.15, 2.35, 0.62, 48), darkStone);
  island.position.y = -0.32;
  island.receiveShadow = true;
  world.add(island);
  var lawn = new THREE.Mesh(
    new THREE.CylinderGeometry(3.02, 3.02, 0.1, 48),
    new THREE.MeshStandardMaterial({ color: 0x1e3a20, roughness: 0.95 })
  );
  lawn.position.y = 0.02;
  lawn.receiveShadow = true;
  world.add(lawn);
  var ring = new THREE.Mesh(new THREE.TorusGeometry(3.85, 0.035, 12, 128), gold);
  ring.rotation.x = Math.PI / 2.25;
  ring.position.y = 0.55;
  world.add(ring);
  var ring2 = new THREE.Mesh(new THREE.TorusGeometry(4.35, 0.018, 12, 128),
    new THREE.MeshStandardMaterial({ color: 0xf0d98c, metalness: 0.9, roughness: 0.2, transparent: true, opacity: 0.55 }));
  ring2.rotation.x = Math.PI / 1.85;
  ring2.position.y = 1.15;
  world.add(ring2);

  /* Orbiting gold orbs */
  var orbs = [];
  for (var i = 0; i < 7; i++) {
    var orb = new THREE.Mesh(new THREE.SphereGeometry(0.07 + (i % 3) * 0.03, 20, 20), gold);
    orb.userData = { a: (i / 7) * Math.PI * 2, r: 3.85, s: 0.35 + (i % 3) * 0.12, h: 0.55 + Math.sin(i * 2.1) * 0.5 };
    world.add(orb); orbs.push(orb);
  }

  /* Particles */
  var pGeo = new THREE.BufferGeometry();
  var N = 260, pos = new Float32Array(N * 3);
  for (var j = 0; j < N; j++) {
    var th = Math.random() * Math.PI * 2, rr = 3.4 + Math.random() * 3.4;
    pos[j * 3] = Math.cos(th) * rr;
    pos[j * 3 + 1] = Math.random() * 5.2 - 0.6;
    pos[j * 3 + 2] = Math.sin(th) * rr;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  var particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
    color: 0xf0d98c, size: 0.045, transparent: true, opacity: 0.75, depthWrite: false
  }));
  scene.add(particles);

  /* Soft ground shadow catcher */
  var shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.ShadowMaterial({ opacity: 0.34 })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.55;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  /* House model (Quaternius, CC0 via Poly Pizza) */
  var house = new THREE.Group();
  world.add(house);
  var loaded = false;
  if (THREE.GLTFLoader) {
    new THREE.GLTFLoader().load('models/house.glb', function (gltf) {
      var model = gltf.scene;
      var box = new THREE.Box3().setFromObject(model);
      var size = box.getSize(new THREE.Vector3());
      var center = box.getCenter(new THREE.Vector3());
      var scale = 3.55 / Math.max(size.x, size.z);
      model.scale.setScalar(scale);
      model.position.set(-center.x * scale, -box.min.y * scale + 0.07, -center.z * scale);
      model.traverse(function (o) {
        if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
      });
      house.add(model);
      loaded = true;
    }, undefined, function () { buildFallbackHouse(); });
  } else { buildFallbackHouse(); }

  function buildFallbackHouse() {
    var wall = new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.8 });
    var roofM = new THREE.MeshStandardMaterial({ color: 0x3a2c18, roughness: 0.7 });
    var body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.9, 2.6), wall);
    body.position.y = 1.02; body.castShadow = true; house.add(body);
    var roof = new THREE.Mesh(new THREE.ConeGeometry(2.75, 1.25, 4), roofM);
    roof.position.y = 2.6; roof.rotation.y = Math.PI / 4; roof.castShadow = true; house.add(roof);
    loaded = true;
  }

  /* Interaction: drag rotate + pinch/wheel zoom + parallax */
  var rotY = -0.55, rotX = 0.06, tRotY = rotY, tRotX = rotX, zoom = 13.2, tZoom = zoom;
  var dragging = false, px = 0, py = 0, pinchD = 0, idle = 0;
  canvas.addEventListener('pointerdown', function (e) { dragging = true; px = e.clientX; py = e.clientY; idle = 0; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    tRotY += (e.clientX - px) * 0.008;
    tRotX = Math.max(-0.12, Math.min(0.42, tRotX + (e.clientY - py) * 0.004));
    px = e.clientX; py = e.clientY; idle = 0;
  });
  ['pointerup', 'pointercancel'].forEach(function (ev) {
    canvas.addEventListener(ev, function () { dragging = false; });
  });
  canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
    tZoom = Math.max(7.5, Math.min(15, tZoom + e.deltaY * 0.01));
    idle = 0;
  }, { passive: false });
  canvas.addEventListener('touchmove', function (e) {
    if (e.touches.length === 2) {
      var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      if (pinchD) tZoom = Math.max(7.5, Math.min(15, tZoom - (d - pinchD) * 0.03));
      pinchD = d; idle = 0;
    }
  }, { passive: true });
  canvas.addEventListener('touchend', function () { pinchD = 0; });

  function resize() {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);
  resize();

  var clock = new THREE.Clock();
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tick() {
    requestAnimationFrame(tick);
    var t = clock.getElapsedTime();
    idle += 1;
    if (!dragging && idle > 140 && !reduced) tRotY += 0.0022;
    rotY += (tRotY - rotY) * 0.07;
    rotX += (tRotX - rotX) * 0.07;
    zoom += (tZoom - zoom) * 0.08;
    world.rotation.y = rotY;
    world.rotation.x = rotX;
    world.position.y = reduced ? 0 : Math.sin(t * 1.15) * 0.16;
    ring.rotation.z = t * 0.12;
    ring2.rotation.z = -t * 0.08;
    orbs.forEach(function (o) {
      var a = o.userData.a + t * o.userData.s;
      o.position.set(Math.cos(a) * o.userData.r, o.userData.h + Math.sin(t * 1.6 + o.userData.a) * 0.22, Math.sin(a) * o.userData.r * 0.62);
    });
    particles.rotation.y = t * 0.03;
    var ca = 0.62;
    camera.position.set(Math.sin(ca) * zoom, 3.4 + rotX * 3, Math.cos(ca) * zoom);
    camera.lookAt(0, 1.15, 0);
    renderer.render(scene, camera);
  }
  tick();
})();
