import { makeGardener } from './gardener';
import { localFacePaint } from './face';
import { portrait } from './portraits';
import * as T from 'three';
import { buildVillage } from './village';
import { makeGaellry, makeGroot } from './companions';

async function start() {
  const facePaint = await localFacePaint();
  const world = document.querySelector<HTMLElement>('#world')!;
  const goal = document.querySelector('#goal')!;
  const action = document.querySelector<HTMLButtonElement>('#action')!;
  const label = action.querySelector('span')!;
  const marker = document.querySelector<HTMLElement>('#marker')!;
  const pad = document.querySelector<HTMLElement>('#pad')!;
  const knob = pad.querySelector('i')!;
  function createRenderer() {
    try {
      return new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch (error) {
      goal.textContent = 'Aktifkan WebGL untuk membuka halaman rumah.';
      throw error;
    }
  }
  const renderer = createRenderer();
  world.append(renderer.domElement);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  scene.background = new T.Color(0xdce7e0);
  scene.fog = new T.FogExp2(0xdbe5db, 0.017);
  scene.add(new T.HemisphereLight(0xf8f4eb, 0xb3b8aa, 1.55));
  const sun = new T.DirectionalLight(0xffefce, 1.95);
  sun.position.set(-7, 11, 6);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.023;
  sun.shadow.bias = -0.0003;
  scene.add(sun);
  buildVillage(scene);
  const girl = makeGaellry(scene, facePaint),
    dog = makeGroot(scene);
  girl.root.position.set(-1.15, 0, 2.06);
  girl.root.rotation.y = 0.66;
  dog.root.position.set(0.9, 0, 1.55);
  dog.root.rotation.y = -0.93;
  // Static scenery shares a baked-on-first-frame shadow. Soft contact shadows travel with the two actors.
  const shadeCanvas = document.createElement('canvas');
  shadeCanvas.width = shadeCanvas.height = 64;
  const brush = shadeCanvas.getContext('2d')!,
    gradient = brush.createRadialGradient(32, 32, 2, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(51,47,37,.53)');
  gradient.addColorStop(0.55, 'rgba(53,50,38,.22)');
  gradient.addColorStop(1, 'rgba(52,49,38,0)');
  brush.fillStyle = gradient;
  brush.fillRect(0, 0, 64, 64);
  const shadowMaterial = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(shadeCanvas),
    transparent: true,
    depthWrite: false,
  });
  for (const [actor, w, d] of [
    [girl.root, 0.98, 0.6],
    [dog.root, 0.8, 1.1],
  ] as const) {
    const contact = new T.Mesh(new T.PlaneGeometry(w, d), shadowMaterial);
    contact.rotation.x = -Math.PI / 2;
    contact.position.y = 0.069;
    actor.add(contact);
  }
  const helper = makeGardener(scene);
  const door = new T.Vector3(-2.65, 0, -1.98);
  const rest = dog.root.position.clone();
  const faces = {
    girl: portrait(renderer, girl.root, 1.67, 0.36, -0.12),
    dog: portrait(renderer, dog.root, 0.77, 0.4, -0.32),
    helper: portrait(renderer, helper, 1.4, 0.36, -0.16),
  };
  document.querySelector<HTMLImageElement>('#avatar')!.src = faces.girl;
  const camera = new T.OrthographicCamera(-6, 6, 3, -3, 0.1, 100);
  const focus = new T.Vector3(-0.25, 1.89, 0.36),
    offset = new T.Vector3(3.15, 4.22, 12.2);
  function resize() {
    const w = world.clientWidth,
      h = world.clientHeight;
    renderer.setSize(w, h);
    const half = Math.max(3.55, (1.96 * h) / w);
    Object.assign(camera, { top: half, bottom: -half, left: (-half * w) / h, right: (half * w) / h });
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();
  const keys = new Set<string>(),
    stick = new T.Vector2(),
    movement = new T.Vector2();
  let pointer: number | null = null;
  function releaseStick() {
    stick.set(0, 0);
    knob.style.transform = '';
    pointer = null;
  }
  function reset() {
    keys.clear();
    releaseStick();
  }
  function drag(e: PointerEvent) {
    if (e.pointerId !== pointer) return;
    const r = pad.getBoundingClientRect(),
      radius = r.width * 0.37;
    stick
      .set((e.clientX - r.left - r.width / 2) / radius, (e.clientY - r.top - r.height / 2) / radius)
      .clampLength(0, 1);
    knob.style.transform = 'translate(' + stick.x * radius * 0.74 + 'px,' + stick.y * radius * 0.74 + 'px)';
  }
  pad.onpointerdown = (e) => {
    if (phase !== 'walk' || pointer !== null) return;
    pointer = e.pointerId;
    pad.setPointerCapture(pointer);
    drag(e);
  };
  pad.onpointermove = drag;
  pad.onlostpointercapture =
    pad.onpointercancel =
    pad.onpointerup =
      (e) => {
        if (e.pointerId === pointer) releaseStick();
      };
  addEventListener('blur', reset);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) reset();
  });
  type Target = 'dog' | 'helper' | 'door';
  type Phase = 'walk' | 'greeting' | 'choice' | 'petting' | 'release' | 'talk';
  let target: Target | null = null,
    phase: Phase = 'walk',
    clock = 0,
    greeted = false,
    petted = false,
    repeat = false;
  let waypoint: 'door' | 'helper' | 'garden' = 'door';
  const panel = document.querySelector<HTMLElement>('#encounter')!;
  const pet = document.querySelector<HTMLButtonElement>('#pet')!;
  const leave = document.querySelector<HTMLButtonElement>('#leave')!;
  const photo = document.querySelector<HTMLImageElement>('#speaker-art')!;
  const names = { dog: 'Groot', helper: 'Penjaga kebun', door: 'Pintu cottage' };
  function display() {
    const walking = phase === 'walk',
      choosing = phase === 'choice',
      talking = phase === 'talk';
    document.body.classList.toggle('engaged', !walking);
    panel.hidden = !(choosing || talking);
    pet.hidden = !choosing;
    action.hidden = !walking || !target;
    label.textContent =
      target === 'helper'
        ? 'Bicara'
        : target === 'door'
          ? 'Periksa pintu'
          : greeted
            ? 'Sapa lagi'
            : 'Sapa Groot';
    goal.textContent = !greeted
      ? target === 'dog'
        ? 'Sapa Groot'
        : 'Hampiri Groot'
      : waypoint === 'door'
        ? 'Periksa pintu cottage'
        : waypoint === 'helper'
          ? 'Temui penjaga kebun'
          : 'Jelajahi halaman';
    if (!panel.hidden) {
      const isDoor = target === 'door';
      document.querySelector('#speaker')!.textContent = isDoor ? 'Gaellry' : names[target!];
      document.querySelector('#line')!.textContent = choosing
        ? petted
          ? 'Groot mendekat lagi, ekornya bergoyang.'
          : 'Groot mendongak ke arahmu.'
        : isDoor
          ? 'Pintunya terkunci. Mungkin penjaga kebun tahu di mana kuncinya.'
          : 'Tadi Groot mengendus di dekat bunga-bunga putih. Coba lihat ke sana.';
      photo.src = choosing ? faces.dog : isDoor ? faces.girl : faces.helper;
      (choosing ? pet : leave).focus({ preventScroll: true });
    }
  }
  function change(next: Phase) {
    phase = next;
    clock = 0;
    reset();
    display();
  }
  function interact() {
    if (!target || phase !== 'walk') return;
    if (target === 'dog') {
      repeat = greeted;
      greeted = true;
      change('greeting');
      return;
    }
    if (greeted && target === 'door' && waypoint === 'door') waypoint = 'helper';
    if (greeted && target === 'helper' && waypoint === 'helper') waypoint = 'garden';
    change('talk');
  }
  function resume() {
    if (phase === 'choice') {
      change('release');
      return;
    }
    if (phase === 'talk') {
      change('walk');
      action.focus({ preventScroll: true });
    }
  }
  action.onclick = interact;
  leave.onclick = resume;
  pet.onclick = () => {
    if (phase === 'choice') {
      petted = true;
      change('petting');
    }
  };
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (phase !== 'walk') {
      if (k === 'escape') {
        e.preventDefault();
        resume();
      }
      if (!panel.hidden && (k === 'tab' || k === 'arrowright' || k === 'arrowleft')) {
        e.preventDefault();
        (phase === 'choice' && document.activeElement !== pet ? pet : leave).focus();
      }
      if (e.repeat && (k === 'enter' || k === ' ')) e.preventDefault();
      return;
    }
    if (k.startsWith('arrow')) e.preventDefault();
    if (e.repeat && !keys.has(k)) return;
    keys.add(k);
    if (k === 'e' && !e.repeat) interact();
  });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  const obstacles = [
    [-4.85, -0.4, -5.72, -1.97],
    [-0.03, 6.52, -2.5, -0.97],
    [-6.8, -6, -3.6, -2.8],
    [4.2, 5.2, -5.4, -4.4],
  ];
  function free(x: number, z: number) {
    return (
      Math.abs(x) < 6.6 &&
      Math.abs(z) < 5.1 &&
      !obstacles.some(([l, r, b, t]) => x > l && x < r && z > b && z < t) &&
      Math.hypot(x - dog.root.position.x, z - dog.root.position.z) > 0.58 &&
      Math.hypot(x - helper.position.x, z - helper.position.z) > 0.44
    );
  }
  const origin = new T.Vector2();
  const cameraYaw = Math.atan2(offset.x, offset.z);
  const projected = new T.Vector3();
  const strokeTarget = new T.Vector3(),
    strokeDirection = new T.Vector3(),
    reachRotation = new T.Quaternion();
  const restHand = new T.Vector3(0.062, -0.435, 0.037).normalize();
  let viewYaw = cameraYaw;
  let last = performance.now(),
    steps = 0;
  const down = (...list: string[]) => Number(list.some((k) => keys.has(k)));
  function turn(from: number, to: number, amount: number) {
    return from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * amount;
  }
  renderer.setAnimationLoop((now: number) => {
    const elapsed = Math.max(0, (now - last) / 1000),
      dt = Math.min(elapsed, 0.1);
    last = now;
    movement
      .set(
        stick.x + down('d', 'arrowright') - down('a', 'arrowleft'),
        stick.y + down('s', 'arrowdown') - down('w', 'arrowup'),
      )
      .clampLength(0, 1);
    movement.rotateAround(origin, -cameraYaw);
    const p = girl.root.position;
    clock += Math.min(elapsed, 0.35);
    if (phase === 'walk' && movement.lengthSq() > 0.008) {
      const x = p.x + movement.x * 2.8 * dt,
        z = p.z + movement.y * 2.8 * dt;
      if (free(x, p.z)) p.x = x;
      if (free(p.x, z)) p.z = z;
      girl.root.rotation.y = turn(
        girl.root.rotation.y,
        Math.atan2(movement.x, movement.y),
        1 - Math.exp(-18 * dt),
      );
      steps += dt * 11;
    } else steps = 0;
    const stride = Math.sin(steps);
    girl.legs.forEach((leg, i) => (leg.rotation.x = stride * 0.42 * (i ? 1 : -1)));
    girl.arms.forEach((arm, i) => (arm.rotation.x = stride * 0.25 * (i ? -1 : 1)));
    girl.body.position.y = Math.abs(stride) * 0.027;
    const follow = 1 - Math.exp(-5 * dt);
    const dp = dog.root.position,
      dist = p.distanceTo(dp);
    if (phase === 'walk') {
      let nearest: Target | null = null,
        best = Infinity;
      for (const kind of ['dog', 'door', 'helper'] as const) {
        const place = kind === 'dog' ? dp : kind === 'door' ? door : helper.position;
        const gap = p.distanceTo(place);
        if (kind === 'helper' && p.z < -0.95) continue;
        if (kind === 'door' && p.z < door.z) continue;
        if (gap < (kind === target ? 1.55 : 1.35) && gap < best) {
          nearest = kind;
          best = gap;
        }
      }
      if (nearest !== target) {
        target = nearest;
        display();
      }
    }
    const withDog = phase !== 'walk' && phase !== 'talk';
    let lean = 0;
    if (withDog) {
      const yaw = Math.atan2(p.x - dp.x, p.z - dp.z);
      dog.root.rotation.y = turn(dog.root.rotation.y, yaw, follow);
      girl.root.rotation.y = turn(girl.root.rotation.y, yaw + Math.PI, follow);
      if (phase === 'greeting') {
        const step = T.MathUtils.clamp(dist - 0.85, -dt * 0.55, dt * 0.72);
        dp.x += Math.sin(yaw) * step;
        dp.z += Math.cos(yaw) * step;
        dog.paws.forEach(
          (leg, i) =>
            (leg.rotation.x =
              Math.sin(clock * 14) * 0.25 * (i === 0 || i === 3 ? 1 : -1) * Math.min(1, Math.abs(step) * 60)),
        );
        if (clock > (repeat ? 0.62 : 1.05)) change('choice');
      } else dog.paws.forEach((leg) => (leg.rotation.x *= 1 - follow));
      if (phase === 'petting') {
        lean = Math.min(1, clock / 0.4, (2.15 - clock) / 0.4);
        lean = T.MathUtils.clamp(lean, 0, 1);
        if (clock >= 2.15) change('release');
      }
      if (phase === 'release') {
        dp.lerp(rest, 1 - Math.exp(-9 * dt));
        if (clock > 0.52) {
          dp.copy(rest);
          change('walk');
          if (!action.hidden) action.focus({ preventScroll: true });
        }
      }
    } else if (phase === 'talk') {
      const other = target === 'helper' ? helper.position : door;
      girl.root.rotation.y = turn(girl.root.rotation.y, Math.atan2(other.x - p.x, other.z - p.z), follow);
      if (target === 'helper')
        helper.rotation.y = turn(helper.rotation.y, Math.atan2(p.x - other.x, p.z - other.z), follow);
    }
    const watching = target === 'dog' || withDog;
    const lensSide = Math.sin(viewYaw - dog.root.rotation.y);
    const headYaw = Math.atan2(p.x - dp.x, p.z - dp.z) - dog.root.rotation.y
      + (withDog ? lensSide * .40 : 0);
    girl.head.rotation.x += ((withDog ? .27 - lean * .18 : 0) - girl.head.rotation.x) * follow;
    girl.head.rotation.y += ((withDog ? Math.sin(viewYaw-girl.root.rotation.y)*.26 : 0) - girl.head.rotation.y) * follow;
    dog.head.rotation.y = turn(
      dog.head.rotation.y,
      watching ? T.MathUtils.clamp(Math.atan2(Math.sin(headYaw), Math.cos(headYaw)), -0.85, 0.85) : 0,
      follow,
    );
    dog.head.rotation.x += ((watching ? -0.19 : 0) - dog.head.rotation.x) * follow;
    dog.head.rotation.z += (lean * 0.23 - dog.head.rotation.z) * follow;
    dog.tail.rotation.z = (watching ? 0.39 : 0.12) * Math.sin(now * (watching ? 0.012 : 0.004));
    girl.body.rotation.x = 0.43 * lean;
    girl.body.position.z = -0.71 * Math.sin(girl.body.rotation.x);
    girl.body.position.y += 0.71 * (1 - Math.cos(girl.body.rotation.x));
    const petArm = girl.arms[1];
    petArm.rotation.y = 0;
    petArm.rotation.z = 0;
    if (lean > 0) {
      // Track the crown in shoulder space so contact follows the dog's head at every approach angle.
      dog.head.localToWorld(strokeTarget.set(0.045, 0.184, 0.034 + 0.048 * Math.cos(clock * 12)));
      girl.body.worldToLocal(strokeTarget);
      strokeDirection.copy(strokeTarget).sub(petArm.position).normalize();
      reachRotation.setFromUnitVectors(restHand, strokeDirection);
      petArm.quaternion.slerp(reachRotation, lean);
    }
    const close = withDog && phase !== 'release';
    const zoom = close ? Math.min(2.35, Math.max(1.48, (world.clientWidth / world.clientHeight) * 2.2)) : 1;
    camera.zoom += (zoom - camera.zoom) * follow;
    camera.updateProjectionMatrix();
    const cx = close ? (p.x + dp.x) * 0.5 : T.MathUtils.clamp(p.x * 0.65 + 0.5, -3.7, 4);
    const cz = close ? (p.z + dp.z) * 0.5 : T.MathUtils.clamp(p.z * 0.66 - 0.99, -3.25, 2.5);
    focus.x += (cx - focus.x) * follow;
    focus.z += (cz - focus.z) * follow;
    focus.y += ((close ? 0.54 : 1.89) - focus.y) * follow;
    // Keep the same side of the pair while bringing the lens slightly toward Gaellry�s face.
    const facing = girl.root.rotation.y;
    const side = Math.sin(cameraYaw - facing) >= 0 ? 1 : -1;
    viewYaw = turn(viewYaw, close ? facing + side * 1.39 : cameraYaw, follow);
    const reach = Math.hypot(offset.x, offset.z);
    camera.position.set(
      focus.x + reach * Math.sin(viewYaw),
      focus.y + offset.y,
      focus.z + reach * Math.cos(viewYaw),
    );
    camera.lookAt(focus);
    camera.updateMatrixWorld();
    const hint = target ?? (!greeted ? 'dog' : waypoint === 'garden' ? null : waypoint);
    projected.copy(hint === 'helper' ? helper.position : hint === 'door' ? door : dp);
    projected.y = hint === 'helper' ? 1.83 : hint === 'door' ? 1.95 : 1.22;
    marker.textContent = hint ? names[hint] : '';
    projected.project(camera);
    marker.hidden = !hint || phase !== 'walk' || Math.abs(projected.x) > 0.93 || Math.abs(projected.y) > 0.9;
    marker.classList.toggle('near', Boolean(target));
    marker.style.transform =
      'translate(' +
      (projected.x * 0.5 + 0.5) * world.clientWidth +
      'px,' +
      (0.5 - projected.y * 0.5) * world.clientHeight +
      'px) translate(-50%,-100%)';
    renderer.render(scene, camera);
  });
}
void start();
