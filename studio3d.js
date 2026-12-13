/* ============================================================
   F. Junior Photography — interactive 3D studio scene (Three.js)
   ============================================================ */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const container = document.getElementById("scene");

if (container) {
  try {
    initStudio(container);
  } catch (error) {
    console.warn("3D studio unavailable:", error);
    container.classList.add("scene--fallback");
  }
}

function initStudio(root) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ── Renderer ─────────────────────────────────────────── */
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(root.clientWidth, root.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute("aria-hidden", "true");
  root.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x08080b, 0.012);
  scene.environmentIntensity = 0.4;

  const camera = new THREE.PerspectiveCamera(
    40,
    root.clientWidth / Math.max(root.clientHeight, 1),
    0.1,
    140
  );
  camera.position.set(9.2, 5.6, 13.4);

  /* ── Environment for believable metals ────────────────── */
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  /* ── Controls ─────────────────────────────────────────── */
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0.4, 2.6, -1.4);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.rotateSpeed = 0.45;
  controls.minPolarAngle = 0.72;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.autoRotate = !reducedMotion && finePointer;
  controls.autoRotateSpeed = 0.32;
  controls.update();

  if (!finePointer) controls.enabled = false;

  controls.addEventListener("start", () => {
    controls.autoRotate = false;
  });

  const homePosition = camera.position.clone();
  const homeTarget = controls.target.clone();

  /* ── Materials ────────────────────────────────────────── */
  const matFloor = new THREE.MeshStandardMaterial({
    color: 0x141419,
    roughness: 0.38,
    metalness: 0.45,
  });
  const matOuterWall = new THREE.MeshStandardMaterial({
    color: 0x0b0b0e,
    roughness: 1,
    side: THREE.BackSide,
  });
  const matCove = new THREE.MeshStandardMaterial({
    color: 0x6d655b,
    roughness: 0.95,
    metalness: 0,
    side: THREE.BackSide,
  });
  const matBlack = new THREE.MeshStandardMaterial({
    color: 0x111114,
    roughness: 0.5,
    metalness: 0.5,
  });
  const matMetal = new THREE.MeshStandardMaterial({
    color: 0x2a2a2f,
    roughness: 0.3,
    metalness: 0.92,
  });
  const matWood = new THREE.MeshStandardMaterial({
    color: 0x5b4029,
    roughness: 0.72,
    metalness: 0.05,
  });
  const matGold = new THREE.MeshStandardMaterial({
    color: 0xd8a45d,
    roughness: 0.34,
    metalness: 0.85,
  });
  const matTape = new THREE.MeshStandardMaterial({
    color: 0xc69a54,
    roughness: 0.7,
    metalness: 0.1,
    emissive: 0x241804,
  });
  const matPanelWarm = new THREE.MeshStandardMaterial({
    color: 0xfff6e4,
    emissive: 0xffe3b3,
    emissiveIntensity: 2.7,
    roughness: 0.55,
  });
  const matPanelCool = new THREE.MeshStandardMaterial({
    color: 0xf4f7ff,
    emissive: 0xbdd3ff,
    emissiveIntensity: 2.1,
    roughness: 0.55,
  });
  const matPaper = new THREE.MeshStandardMaterial({
    color: 0xb3a48d,
    roughness: 0.94,
    metalness: 0,
  });

  /* ── Room shell ───────────────────────────────────────── */
  const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 72), matFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const outerWall = new THREE.Mesh(
    new THREE.CylinderGeometry(30, 30, 18, 72, 1, true),
    matOuterWall
  );
  outerWall.position.y = 9;
  outerWall.receiveShadow = true;
  scene.add(outerWall);

  /* Wrapped infinity cove behind the subject */
  const cove = new THREE.Mesh(
    new THREE.CylinderGeometry(
      10.4,
      10.4,
      9.6,
      64,
      1,
      true,
      Math.PI * 0.5,
      Math.PI
    ),
    matCove
  );
  cove.position.set(0, 4.8, 0);
  cove.receiveShadow = true;
  scene.add(cove);

  /* Small skirt where cove meets the floor */
  const skirt = new THREE.Mesh(
    new THREE.RingGeometry(10.2, 10.5, 64, 1, 0, Math.PI),
    new THREE.MeshStandardMaterial({
      color: 0x2c2824,
      roughness: 1,
      side: THREE.DoubleSide,
    })
  );
  skirt.rotation.x = -Math.PI / 2;
  skirt.position.y = 0.015;
  scene.add(skirt);

  /* ── Lights ───────────────────────────────────────────── */
  const hemi = new THREE.HemisphereLight(0x9fb4d8, 0x1a1109, 0.45);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xffdfb6, 3.1);
  key.position.set(7, 11, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -15;
  key.shadow.camera.right = 15;
  key.shadow.camera.top = 15;
  key.shadow.camera.bottom = -15;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 45;
  key.shadow.bias = -0.0004;
  key.shadow.radius = 3;
  key.shadow.camera.updateProjectionMatrix();
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x89aaff, 1.3);
  rim.position.set(-9, 6, -10);
  scene.add(rim);

  const coveGlow = new THREE.PointLight(0xffc98d, 26, 22, 2);
  coveGlow.position.set(0, 4.4, -7.5);
  coveGlow.userData.baseIntensity = 26;
  scene.add(coveGlow);

  /* ── Light pool on the floor (fake bounce) ────────────── */
  const poolTexture = makeRadialTexture();
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 18),
    new THREE.MeshBasicMaterial({
      map: poolTexture,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(0, 0.02, -2);
  scene.add(pool);

  /* ── Softboxes ────────────────────────────────────────── */
  const softboxLights = [];

  function makeStand(x, z, height) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.045, height, 10),
      matMetal
    );
    pole.position.y = height / 2;
    pole.castShadow = true;
    group.add(pole);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.16, 12), matMetal);
    hub.position.y = 0.42;
    group.add(hub);

    for (let i = 0; i < 3; i += 1) {
      const angle = (i / 3) * Math.PI * 2 + 0.4;
      const foot = new THREE.Vector3(Math.cos(angle) * 0.62, 0, Math.sin(angle) * 0.62);
      const top = new THREE.Vector3(0, 0.5, 0);
      const dir = new THREE.Vector3().subVectors(top, foot);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, dir.length(), 8), matMetal);
      leg.position.copy(foot).add(top).multiplyScalar(0.5);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      group.add(leg);
    }

    const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), matBlack);
    clamp.position.y = height;
    group.add(clamp);

    scene.add(group);
    return group;
  }

  function makeSoftbox(position, target, options = {}) {
    const { width = 1.9, height = 1.5, cool = false, intensity = 26 } = options;

    const group = new THREE.Group();
    group.position.copy(position);

    const box = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.5), matBlack);
    box.castShadow = true;
    group.add(box);

    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(width * 0.92, height * 0.9),
      cool ? matPanelCool : matPanelWarm
    );
    panel.position.z = 0.257;
    group.add(panel);

    /* rim detail */
    const rimBar = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.98, 0.04, 0.52),
      matMetal
    );
    rimBar.position.y = height / 2;
    group.add(rimBar);

    group.lookAt(target);
    scene.add(group);

    /* Stand drops straight from the modifier to the floor. */
    makeStand(position.x, position.z, Math.max(position.y - height / 2, 0.4));

    const lightPosition = new THREE.Vector3()
      .subVectors(target, position)
      .normalize()
      .multiplyScalar(0.9)
      .add(position);

    const light = new THREE.PointLight(cool ? 0xcfe0ff : 0xffd8a6, intensity, 16, 2);
    light.position.copy(lightPosition);
    light.userData.baseIntensity = intensity;
    softboxLights.push(light);
    scene.add(light);

    return group;
  }

  const subjectPoint = new THREE.Vector3(0, 2.1, -3.2);
  makeSoftbox(new THREE.Vector3(-4.9, 3.7, 0.6), subjectPoint, {
    width: 2.1,
    height: 1.7,
    intensity: 30,
  });
  makeSoftbox(new THREE.Vector3(4.9, 3.1, -0.6), subjectPoint, {
    width: 1.6,
    height: 1.3,
    cool: true,
    intensity: 20,
  });

  /* Rim softbox, angled so its glowing face catches the view */
  makeSoftbox(new THREE.Vector3(4.5, 4.0, -6.5), subjectPoint, {
    width: 1.9,
    height: 1.55,
    intensity: 17,
  });

  /* Practical LED tube behind the subject */
  const tubeX = 0.8;
  const tubeZ = -8.4;
  makeStand(tubeX, tubeZ, 2.25);

  const tubeMaterial = new THREE.MeshStandardMaterial({
    color: 0xfff4e2,
    emissive: 0xffdcae,
    emissiveIntensity: 2.4,
    roughness: 0.4,
  });
  const tube = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 2.05, 8, 16), tubeMaterial);
  tube.position.set(tubeX, 3.35, tubeZ);
  scene.add(tube);

  const tubeLight = new THREE.PointLight(0xffcf96, 16, 12, 2);
  tubeLight.position.set(tubeX, 3.4, tubeZ + 0.7);
  tubeLight.userData.baseIntensity = 16;
  scene.add(tubeLight);

  /* ── Tripod & camera ──────────────────────────────────── */
  function makeTripod(x, z, height = 2.3) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const topPoint = new THREE.Vector3(0, height, 0);
    for (let i = 0; i < 3; i += 1) {
      const angle = (i / 3) * Math.PI * 2 + 0.7;
      const foot = new THREE.Vector3(Math.cos(angle) * 1.05, 0, Math.sin(angle) * 1.05);
      const dir = new THREE.Vector3().subVectors(topPoint, foot);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, dir.length(), 10), matMetal);
      leg.position.copy(foot).add(topPoint).multiplyScalar(0.5);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      leg.castShadow = true;
      group.add(leg);
    }

    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 10), matMetal);
    column.position.y = height - 0.35;
    group.add(column);

    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.14, 16), matMetal);
    head.position.y = height + 0.04;
    head.castShadow = true;
    group.add(head);

    scene.add(group);
    return group;
  }

  const cameraRig = { x: 1.9, z: 1.4, height: 2.3 };
  makeTripod(cameraRig.x, cameraRig.z, cameraRig.height);

  const cameraBody = new THREE.Group();
  cameraBody.position.set(cameraRig.x, cameraRig.height + 0.32, cameraRig.z);
  cameraBody.rotation.y = Math.atan2(
    -(subjectPoint.x - cameraRig.x),
    -(subjectPoint.z - cameraRig.z)
  );

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.56, 0.44), matBlack);
  body.castShadow = true;
  cameraBody.add(body);

  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.52), matBlack);
  grip.position.set(0.4, 0, 0.03);
  grip.castShadow = true;
  cameraBody.add(grip);

  const hump = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 0.32), matBlack);
  hump.position.set(0, 0.35, 0);
  cameraBody.add(hump);

  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, 0.56, 26), matMetal);
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, 0, -0.46);
  lens.castShadow = true;
  cameraBody.add(lens);

  const hood = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.245, 0.18, 26, 1, true),
    matBlack
  );
  hood.rotation.x = Math.PI / 2;
  hood.position.set(0, 0, -0.76);
  hood.castShadow = true;
  cameraBody.add(hood);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.014, 10, 30), matGold);
  ring.position.set(0, 0, -0.69);
  cameraBody.add(ring);

  const glass = new THREE.Mesh(
    new THREE.CircleGeometry(0.185, 26),
    new THREE.MeshStandardMaterial({
      color: 0x0d1a2c,
      roughness: 0.12,
      metalness: 1,
      emissive: 0x0a1424,
      emissiveIntensity: 0.7,
    })
  );
  glass.rotation.y = Math.PI;
  glass.position.set(0, 0, -0.855);
  cameraBody.add(glass);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 0.33),
    new THREE.MeshBasicMaterial({ color: 0x33465f })
  );
  screen.position.set(-0.03, 0.01, 0.221);
  cameraBody.add(screen);

  scene.add(cameraBody);

  /* ── Subject stool / apple box ────────────────────────── */
  function makeAppleBox(x, z, rotation, stack = 0) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = rotation;

    for (let i = 0; i <= stack; i += 1) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.42, 0.78), matWood);
      box.position.y = 0.21 + i * 0.42;
      box.castShadow = true;
      box.receiveShadow = true;
      group.add(box);

      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.09, 0.02), matBlack);
      slot.position.set(0, 0.21 + i * 0.42, 0.4);
      group.add(slot);
    }

    scene.add(group);
    return group;
  }

  makeAppleBox(0, -3.2, 0.2, 1);
  makeAppleBox(-1.9, -2.2, -0.35, 0);

  /* ── Seamless paper roll ──────────────────────────────── */
  const rollGroup = new THREE.Group();
  rollGroup.position.set(6.5, 2.2, -2.8);
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.5, 26), matPaper);
  roll.rotation.z = Math.PI / 2;
  roll.castShadow = true;
  rollGroup.add(roll);
  const core = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13, 0.13, 2.6, 16),
    matBlack
  );
  core.rotation.z = Math.PI / 2;
  rollGroup.add(core);
  scene.add(rollGroup);

  makeStand(6.5 - 1.35, -2.8, 2.2);
  makeStand(6.5 + 1.35, -2.8, 2.2);

  /* ── Sandbags ─────────────────────────────────────────── */
  const matSandbag = new THREE.MeshStandardMaterial({ color: 0x191a1d, roughness: 1 });
  function makeSandbag(x, z, rotation = 0) {
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.22, 0.34), matSandbag);
    bag.position.set(x, 0.11, z);
    bag.rotation.y = rotation;
    bag.castShadow = true;
    bag.receiveShadow = true;
    scene.add(bag);
  }

  makeSandbag(2.7, 2.15, 0.35);
  makeSandbag(-4.35, 1.25, -0.2);
  makeSandbag(5.55, 0.15, 0.25);
  makeSandbag(4.5, -5.6, 0.1);

  /* ── C-stand silhouette ───────────────────────────────── */
  function makeCStand(x, z) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 3.2, 10), matMetal);
    pole.position.y = 1.6;
    pole.castShadow = true;
    group.add(pole);

    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 8), matMetal);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(0.7, 3.1, 0);
    group.add(arm);

    const gripHead = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), matBlack);
    gripHead.position.set(1.4, 3.1, 0);
    group.add(gripHead);

    const flag = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.85, 0.035), matBlack);
    flag.position.set(1.4, 2.62, 0);
    flag.castShadow = true;
    group.add(flag);

    for (let i = 0; i < 3; i += 1) {
      const angle = (i / 3) * Math.PI * 2 + 0.2;
      const foot = new THREE.Vector3(Math.cos(angle) * 0.7, 0, Math.sin(angle) * 0.7);
      const top = new THREE.Vector3(0, 0.25, 0);
      const dir = new THREE.Vector3().subVectors(top, foot);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, dir.length(), 8), matMetal);
      leg.position.copy(foot).add(top).multiplyScalar(0.5);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      group.add(leg);
    }

    scene.add(group);
  }

  makeCStand(-6.4, -4.4);

  /* ── Floor marks ──────────────────────────────────────── */
  const mark = new THREE.Group();
  const markGeo = new THREE.BoxGeometry(1.7, 0.012, 0.055);
  const stripA = new THREE.Mesh(markGeo, matTape);
  stripA.rotation.y = Math.PI / 4;
  const stripB = new THREE.Mesh(markGeo, matTape);
  stripB.rotation.y = -Math.PI / 4;
  mark.add(stripA, stripB);
  mark.position.set(0.2, 0.025, -1.35);
  scene.add(mark);

  /* ── Dust motes ───────────────────────────────────────── */
  const DUST_COUNT = 240;
  const dustGeometry = new THREE.BufferGeometry();
  const dustPositions = new Float32Array(DUST_COUNT * 3);
  for (let i = 0; i < DUST_COUNT; i += 1) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 26;
    dustPositions[i * 3 + 1] = Math.random() * 9 + 0.2;
    dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 22 - 2;
  }
  dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
  const dustMaterial = new THREE.PointsMaterial({
    color: 0xffd9a4,
    size: 0.042,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const dust = new THREE.Points(dustGeometry, dustMaterial);
  scene.add(dust);

  /* ── Lighting modes ───────────────────────────────────── */
  let lightMix = 0;
  let lightMixTarget = 0;

  const warmKey = new THREE.Color(0xffdfb6);
  const dayKey = new THREE.Color(0xf4f6ff);
  const coveDark = new THREE.Color(0x6d655b);
  const coveDay = new THREE.Color(0xc4bcae);
  const floorDark = new THREE.Color(0x141419);
  const floorDay = new THREE.Color(0x2d2d33);
  const modeButtons = Array.from(document.querySelectorAll(".mode-switch [data-mode]"));

  modeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      lightMixTarget = button.dataset.mode === "daylight" ? 1 : 0;
      modeButtons.forEach((other) => {
        const active = other === button;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });
    });
  });

  function applyLightMix(mix) {
    hemi.intensity = 0.45 + mix * 1.65;
    key.intensity = 3.1 - mix * 1.2;
    rim.intensity = 1.3 - mix * 0.4;
    key.color.copy(warmKey).lerp(dayKey, mix * 0.88);
    scene.environmentIntensity = 0.4 + mix * 0.5;
    renderer.toneMappingExposure = 1.16 + mix * 0.2;

    coveGlow.intensity = coveGlow.userData.baseIntensity * (1 - mix * 0.82);
    tubeLight.intensity = tubeLight.userData.baseIntensity * (1 - mix * 0.85);
    softboxLights.forEach((light) => {
      light.intensity = light.userData.baseIntensity * (1 - mix * 0.72);
    });

    matPanelWarm.emissiveIntensity = 2.7 * (1 - mix * 0.6);
    matPanelCool.emissiveIntensity = 2.1 * (1 - mix * 0.6);
    tubeMaterial.emissiveIntensity = 2.4 * (1 - mix * 0.88);

    cove.material.color.copy(coveDark).lerp(coveDay, mix);
    floor.material.color.copy(floorDark).lerp(floorDay, mix);
    pool.material.opacity = 0.6 * (1 - mix * 0.75);
  }

  /* ── Reset view ───────────────────────────────────────── */
  let resetTween = null;

  document.getElementById("sceneReset")?.addEventListener("click", () => {
    resetTween = {
      t: 0,
      fromPos: camera.position.clone(),
      fromTarget: controls.target.clone(),
    };
    controls.autoRotate = false;
  });

  controls.addEventListener("start", () => {
    resetTween = null;
  });

  /* ── Resize ───────────────────────────────────────────── */
  function resize() {
    const width = root.clientWidth;
    const height = root.clientHeight;
    if (!width || !height) return;

    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = width / height < 0.9 ? 54 : 40;
    camera.updateProjectionMatrix();
  }

  if ("ResizeObserver" in window) {
    new ResizeObserver(resize).observe(root);
  } else {
    window.addEventListener("resize", resize);
  }
  resize();

  /* ── Visibility / render loop ─────────────────────────── */
  let onScreen = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        onScreen = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    ).observe(root);
  }

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    if (!onScreen || document.hidden) return;

    if (!reducedMotion) {
      dust.rotation.y += delta * 0.008;
      dust.position.y = Math.sin(clock.elapsedTime * 0.12) * 0.16;
    }

    if (lightMix !== lightMixTarget) {
      lightMix += (lightMixTarget - lightMix) * Math.min(1, delta * 4.5);
      if (Math.abs(lightMixTarget - lightMix) < 0.002) lightMix = lightMixTarget;
      applyLightMix(lightMix);
    }

    if (resetTween) {
      resetTween.t = Math.min(1, resetTween.t + delta / 0.9);
      const ease = 1 - Math.pow(1 - resetTween.t, 3);
      camera.position.lerpVectors(resetTween.fromPos, homePosition, ease);
      controls.target.lerpVectors(resetTween.fromTarget, homeTarget, ease);

      if (resetTween.t >= 1) resetTween = null;
    }

    controls.update();
    renderer.render(scene, camera);
  }

  animate();

  /* ── Helpers ──────────────────────────────────────────── */
  function makeRadialTexture() {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const gradient = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    gradient.addColorStop(0, "rgba(255, 208, 148, 0.5)");
    gradient.addColorStop(0.45, "rgba(255, 190, 120, 0.18)");
    gradient.addColorStop(1, "rgba(255, 190, 120, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }
}
