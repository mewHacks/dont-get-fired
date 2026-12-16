// First-person ending cutscene, one per verdict, built from the same blocky models as the office.
// Every frame is a pure function of time `t` (seconds), so any moment can be rendered on its own.
import * as THREE from '../vendor/three.module.min.js';
import { person } from './render/models.js';
import { h, icon } from './ui.js';
import { play } from './sfx.js';

const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (t, from, to) => { const x = clamp((t - from) / (to - from)); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k;

const SCRIPT = {
  Fired: { length: 11, stamp: 'FIRED', sound: 'lose', lines: [[0, 'A letter. On your desk.'], [2.6, 'Die lah. This is it.'], [4.4, 'Pack your things...'], [6.4, 'Everyone is looking.'], [8.8, 'Don\'t cry. Don\'t cry lah.']] },
  Warning: { length: 9, stamp: 'WARNING', sound: 'bad', lines: [[0, '"Close the door. Sit down."'], [2.6, '"We need to talk about your week ah."'], [5, '"This one is your warning letter."'], [7.2, 'Breathe. At least still got job.']] },
  Retained: { length: 9.5, stamp: 'YOU SURVIVED', sound: 'win', lines: [[0, 'Review day. Walk in...'], [2.2, 'Eh? Why they all clapping?'], [5, '"Confirmed! Welcome to the team."'], [7.6, 'Job safe. Tonight makan besar!']] }
};

function block(parent, color, x, y, z, w, ht, d, basic = false) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, ht, d), new (basic ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial)({ color }));
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

// A sheet of paper with real words on it.
function paper(tint, title, body) {
  const c = document.createElement('canvas');
  c.width = 420; c.height = 560;
  const g = c.getContext('2d');
  g.fillStyle = tint; g.fillRect(0, 0, 420, 560);
  g.fillStyle = '#191919'; g.textAlign = 'center';
  g.font = '800 46px sans-serif'; g.fillText(title, 210, 110, 380);
  g.font = '500 28px sans-serif'; body.forEach((line, i) => g.fillText(line, 210, 200 + i * 46, 370));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.44), new THREE.MeshBasicMaterial({ map: tex }));
  sheet.rotation.x = -Math.PI / 2; // lies on the desk, top edge away from you
  return sheet;
}

function desk(scene, x, z) {
  block(scene, 0xb98b5e, x, 0.52, z, 1.1, 0.07, 0.6);
  for (const dx of [-0.48, 0.48]) block(scene, 0x8a6440, x + dx, 0.26, z, 0.08, 0.52, 0.5);
  block(scene, 0x191919, x, 0.77, z - 0.18, 0.46, 0.3, 0.05);
  block(scene, 0x70b5f9, x, 0.77, z - 0.15, 0.4, 0.24, 0.01, true);
}

function human(scene, p, i, x, z) {
  const model = person(p.kind, i);
  model.group.position.set(x, 0, z);
  scene.add(model.group);
  return model.group;
}
const lookAt = (who, x, z) => Math.atan2(x - who.position.x, z - who.position.z);

function room(scene, length) {
  scene.background = new THREE.Color(0xdcebf9);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f99, 2.1));
  const sun = new THREE.DirectionalLight(0xfff3df, 1.3);
  sun.position.set(3, 6, 2);
  scene.add(sun);
  block(scene, 0xd9dcea, 0, -0.05, -length / 2 + 2, 7, 0.1, length + 6);
  for (const side of [-3.3, 3.3]) {
    block(scene, 0xf3f2ef, side, 1.1, -length / 2 + 2, 0.1, 2.2, length + 6);
    for (let z = 1; z > -length; z -= 1.6) block(scene, 0x70b5f9, side * 0.98, 1.3, z, 0.04, 0.9, 1.1, true);
  }
}

// Small levels have two or three people; fill the aisle so there is an audience.
const crowd = (cast) => [...cast, ...Array.from({ length: Math.max(0, 8 - cast.length) }, () => ({ kind: 'colleague' }))].slice(0, 8);

// ---------- the three scenes: each returns update(t) which moves the camera and the cast ----------

function fired(scene, camera, cast) {
  const length = 11;
  room(scene, length);
  desk(scene, 0, 0.35);
  const letter = paper('#ffffff', 'NOTICE', ['Your employment', 'ends today.', '', 'Please return', 'your badge.']);
  letter.scale.setScalar(1.7);
  scene.add(letter);
  const people = crowd(cast).map((p, i) => {
    const side = i % 2 ? 1 : -1, z = -1.6 - Math.floor(i / 2) * 1.7;
    desk(scene, side * 1.9, z - 0.55);
    return human(scene, p, i, side * 1.05, z);
  });
  // the way out: a doorway full of daylight
  const end = -length + 0.5;
  for (const side of [-2.1, 2.1]) block(scene, 0xf3f2ef, side, 1.1, end, 2.4, 2.2, 0.12);
  block(scene, 0xffffff, 0, 1.1, end - 0.4, 1.8, 2.2, 0.05, true);
  const doors = [-1, 1].map((side) => block(scene, 0x0a66c2, side * 0.45, 1.05, end, 0.9, 2.1, 0.08));

  const box = new THREE.Group(); // your belongings, carried in front of you
  block(box, 0xa9773f, 0, 0, 0, 0.62, 0.05, 0.34);
  for (const [x, z, w, d] of [[0, 0.17, 0.62, 0.02], [0, -0.17, 0.62, 0.02], [-0.31, 0, 0.02, 0.34], [0.31, 0, 0.02, 0.34]]) block(box, 0xc9975a, x, 0.09, z, w, 0.18, d);
  block(box, 0xe07a5f, -0.18, 0.1, -0.03, 0.11, 0.13, 0.11); // plant pot
  for (const [x, y] of [[-0.2, 0.22], [-0.15, 0.26], [-0.17, 0.2]]) block(box, 0x2fb36d, x, y, -0.03, 0.06, 0.12, 0.06);
  block(box, 0xf5b800, 0.04, 0.13, 0.02, 0.1, 0.14, 0.1); // mug
  block(box, 0x191919, 0.2, 0.09, 0.01, 0.07, 0.05, 0.18); // stapler
  block(box, 0x9b5de5, 0.12, 0.14, -0.08, 0.04, 0.2, 0.14); // notebook
  camera.add(box);

  return (t) => {
    letter.position.set(0, 0.565, mix(-0.1, 0.33, ease(t, 0.2, 1.4)));
    letter.visible = t < 4.6;
    const up = ease(t, 3.4, 4.6), walk = ease(t, 4.4, 10.6);
    const bob = Math.abs(Math.sin(walk * 30)) * 0.035 * (walk > 0 && walk < 1 ? 1 : 0);
    camera.position.set(Math.sin(walk * 15) * 0.02, mix(1.28, 1.12, up) + bob, mix(1.02, end + 0.9, walk));
    camera.position.z = walk > 0 ? mix(1.02, end + 0.9, walk) : 1.02;
    const peek = Math.sin(clamp((t - 6) / 3.4) * Math.PI * 2) * 0.28; // glance left, then right
    camera.rotation.set(mix(-0.95, -0.14, up), peek, 0, 'YXZ');
    box.position.set(0, mix(-1, -0.36, ease(t, 4, 5.2)) + bob * 0.5, -0.66);
    box.rotation.x = 0.28;
    box.scale.setScalar(camera.aspect < 1 ? 0.7 : 1);
    people.forEach((who, i) => {
      const near = ease(-camera.position.z, -who.position.z - 3.2, -who.position.z - 1.6);
      who.rotation.y = mix(Math.PI, lookAt(who, camera.position.x, camera.position.z), near);
    });
    doors.forEach((door, i) => { door.position.x = (i ? 1 : -1) * mix(0.45, 1.35, ease(t, 8.6, 9.8)); });
  };
}

function warning(scene, camera, cast) {
  room(scene, 5);
  block(scene, 0x0a66c2, 0, 1.1, -2.6, 6.6, 2.2, 0.1);
  block(scene, 0xf3f2ef, 0, 1.4, -2.53, 2.2, 0.9, 0.04);
  block(scene, 0x70b5f9, 0, 1.4, -2.5, 2, 0.74, 0.02, true);
  block(scene, 0x8a6440, 0, 0.55, -0.1, 2.2, 0.08, 1.05);
  block(scene, 0x6e4f33, 0, 0.27, -0.55, 2.1, 0.54, 0.08);
  const at = Math.max(0, cast.findIndex((p) => p.kind === 'boss'));
  const boss = human(scene, cast[at], at, 0, -0.85);
  boss.scale.setScalar(1.35);
  block(scene, 0x191919, -0.75, 0.68, -0.25, 0.1, 0.18, 0.1); // mug
  const slip = paper('#ffe27a', 'WARNING', ['First written notice.', '', 'Be on time.', 'Deliver your work.', 'Talk to your team.']);
  slip.scale.setScalar(1.7);
  scene.add(slip);
  return (t) => {
    const lean = ease(t, 4.6, 6.4);
    boss.position.z = mix(-0.85, -0.68, ease(t, 2.4, 3.4));
    boss.rotation.y = lookAt(boss, 0, 1.2);
    boss.position.y = Math.sin(t * 9) * 0.012 * (t < 4.6 ? 1 : 0); // talking
    slip.position.set(mix(0.25, 0, ease(t, 3, 4.6)), 0.6, mix(-0.45, 0.22, ease(t, 3, 4.6)));
    camera.position.set(0, mix(1.22, 1.3, lean), mix(1.25, 0.78, lean));
    camera.rotation.set(mix(-0.17, -0.82, lean), Math.sin(t * 1.3) * 0.025, 0, 'YXZ');
  };
}

function retained(scene, camera, cast) {
  room(scene, 9);
  const at = Math.max(0, cast.findIndex((p) => p.kind === 'boss'));
  const boss = human(scene, cast[at], at, 0, -5.4);
  boss.scale.setScalar(1.25);
  const people = crowd(cast.filter((_, i) => i !== at)).map((p, i) => {
    const side = i % 2 ? 1 : -1, z = -1 - Math.floor(i / 2) * 1.15;
    desk(scene, side * 2.2, z - 0.5);
    const who = human(scene, p, i, side * (0.95 + (i % 4 > 1 ? 0.25 : 0)), z);
    const hands = [-1, 1].map((s) => block(who, 0xf3f2ef, s * 0.16, 0.45, 0.26, 0.09, 0.11, 0.07));
    return { who, hands };
  });
  const cup = new THREE.Group();
  block(cup, 0x8a6440, 0, 0, 0, 0.22, 0.07, 0.22);
  block(cup, 0xf5b800, 0, 0.09, 0, 0.06, 0.12, 0.06);
  block(cup, 0xf5b800, 0, 0.24, 0, 0.22, 0.18, 0.18);
  for (const s of [-1, 1]) block(cup, 0xf5b800, s * 0.15, 0.26, 0, 0.06, 0.1, 0.05);
  scene.add(cup);
  const colors = [0xf5b800, 0x2fb36d, 0xe5484d, 0x9b5de5, 0x0a66c2, 0xe07a5f];
  const confetti = Array.from({ length: 220 }, (_, i) => {
    const bit = block(scene, colors[i % 6], 0, -1, 0, 0.05, 0.012, 0.08, true);
    const r = (n) => (Math.sin(i * n) * 43758.5453) % 1; // fixed pseudo-random, so every replay matches
    return { bit, x: r(12.9) * 2.6, z: -4.8 + Math.abs(r(78.2)) * 5.4, y: 2 + Math.abs(r(39.4)) * 2.6, spin: 2 + r(5.7) * 6 };
  });
  return (t) => {
    const walk = ease(t, 0.3, 6);
    camera.position.set(0, 1.12 + Math.abs(Math.sin(walk * 22)) * 0.03 * (walk < 1 ? 1 : 0), mix(2, -3.7, walk));
    camera.rotation.set(-0.12, Math.sin(clamp((t - 1.8) / 3) * Math.PI * 2) * 0.3, 0, 'YXZ');
    boss.rotation.y = lookAt(boss, camera.position.x, camera.position.z);
    people.forEach(({ who, hands }, i) => {
      const cheer = ease(t, 1.4, 2.2);
      who.rotation.y = lookAt(who, camera.position.x * 0.5, camera.position.z);
      who.position.y = Math.abs(Math.sin(t * 6 + i * 1.7)) * 0.11 * cheer;
      hands.forEach((hand, k) => { hand.position.x = (k ? 1 : -1) * (0.05 + Math.abs(Math.sin(t * 14 + i)) * 0.13 * cheer); hand.visible = cheer > 0; });
    });
    const give = ease(t, 6.2, 7.6); // the trophy comes to you
    cup.position.set(0, mix(0.6, 0.86, give), mix(-5.05, -4.4, give));
    cup.visible = t > 5.6;
    cup.rotation.y = Math.max(0, t - 7.6) * 1.6;
    confetti.forEach(({ bit, x, z, y, spin }) => {
      const fall = Math.max(0, t - 2);
      bit.position.set(x + Math.sin(fall * 2 + spin) * 0.12, fall ? Math.max(0.03, y - fall * 0.62) : -1, z);
      bit.rotation.set(fall * spin, fall * spin * 0.6, 0);
    });
  };
}

const SCENES = { Fired: fired, Warning: warning, Retained: retained };

// Returns a function that draws the moment `t`, and one that frees the GPU memory.
export function createScene(canvas, verdict, cast) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, 1, 0.05, 40);
  scene.add(camera);
  const update = SCENES[verdict](scene, camera, cast);
  return {
    draw(t) {
      const w = canvas.clientWidth, ht = canvas.clientHeight;
      renderer.setSize(w, ht, false);
      camera.aspect = w / ht;
      camera.fov = w < ht ? 82 : 58; // phones held upright need a wider view
      camera.updateProjectionMatrix();
      update(t);
      renderer.render(scene, camera);
    },
    dispose() {
      scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); });
      renderer.dispose();
      renderer.forceContextLoss();
    }
  };
}

// Full-screen playback. Calls onShare if the player asks for their card at the end.
export function playCutscene(verdict, cast, onShare) {
  const script = SCRIPT[verdict];
  const canvas = h('canvas', {});
  const caption = h('p', { class: 'cine-line', role: 'status' });
  const stamp = h('div', { class: `cine-stamp ${verdict}` }, script.stamp);
  const actions = h('div', { class: 'cine-actions' });
  const root = h('div', { class: 'cine', role: 'dialog', 'aria-modal': 'true', 'aria-label': `Your ending: ${verdict}` }, canvas, caption, stamp, actions);
  document.body.append(root);
  let stage;
  try { stage = createScene(canvas, verdict, cast); }
  catch (err) { console.warn('Cutscene unavailable', err); root.remove(); return; }

  let start = performance.now(), frame = 0, said = -1, ended = false, step = 0;
  const close = () => { cancelAnimationFrame(frame); removeEventListener('keydown', onKey, true); stage.dispose(); root.remove(); };
  const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  addEventListener('keydown', onKey, true);
  // 3D dropped mid-scene: go straight to the results rather than show a blank screen.
  canvas.addEventListener('webglcontextlost', () => { if (root.isConnected) close(); });
  const finish = () => {
    ended = true;
    root.classList.add('ended');
    caption.textContent = '';
    play(script.sound);
    actions.replaceChildren(
      h('button', { class: 'pill', type: 'button', onclick: () => { close(); onShare(); } }, icon('share'), 'Share my card'),
      h('button', { class: 'pill secondary', type: 'button', onclick: close }, 'See results'));
    actions.firstChild.focus();
  };
  const skip = h('button', { class: 'pill secondary', type: 'button', onclick: () => { start = performance.now() - script.length * 1000; } }, 'Skip');
  actions.append(skip);
  skip.focus();

  const tick = (now) => {
    const t = (now - start) / 1000;
    stage.draw(Math.min(t, script.length));
    const i = script.lines.findLastIndex(([at]) => t >= at);
    if (!ended && i !== said) { said = i; caption.textContent = script.lines[i][1]; }
    // footsteps while walking
    if (!ended && verdict !== 'Warning' && t > (verdict === 'Fired' ? 4.6 : 0.5) && t < (verdict === 'Fired' ? 10.2 : 5.6) && t > step) { step = t + 0.45; play('click'); }
    if (t >= script.length && !ended) finish();
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
}
