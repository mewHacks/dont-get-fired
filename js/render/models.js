import * as THREE from '../../vendor/three.module.min.js';

const white = 0xffffff, cream = 0xf3f2ef, ink = 0x191919, grey = 0x666666;
const blue = 0x0a66c2, navy = 0x004182, sky = 0x70b5f9, bright = 0x2f6feb;
const wood = 0xb98b5e, dark = 0x8a6440, green = 0x2fb36d;
export const gold = 0xf5b800;
const trims = {
  lobby: bright, openOffice: blue, meetingRoom: green, boardRoom: 0x9b5de5,
  managerOffice: 0xe07a5f, directorOffice: ink, breakRoom: gold
};

// Each batch shares one cube and material. Box positions specify the bottom centre.
function boxes(draw, material = new THREE.MeshLambertMaterial()) {
  const parts = [];
  draw((color, x, y, z, w, h, d) => parts.push({ color, x, y, z, w, h, d }));
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(), material, parts.length);
  const matrix = new THREE.Matrix4();
  parts.forEach(({ color, x, y, z, w, h, d }, i) => {
    mesh.setMatrixAt(i, matrix.makeScale(w, h, d).setPosition(x, y + h / 2, z));
    mesh.setColorAt(i, new THREE.Color(color));
  });
  mesh.castShadow = mesh.receiveShadow = material.isMeshLambertMaterial === true;
  return mesh;
}

function furniture(box, { type, x, z }) {
  const part = (color, dx, y, dz, w, h, d) => box(color, x / 2 + dx, .025 + y, z / 2 + dz, w, h, d);
  function table(w, h, d) {
    for (const i of [-1, 1]) for (const j of [-1, 1]) {
      part(dark, i * (w / 2 - .1), 0, j * (d / 2 - .1), .1, h, .1);
    }
    part(wood, 0, h, 0, w, .1, d);
  }
  switch (type) {
    case 'desk':
      table(1.45, .42, .82);
      part(ink, 0, .52, -.12, .1, .2, .1);
      part(ink, 0, .63, -.12, .72, .44, .09);
      part(sky, 0, .67, -.067, .63, .35, .02);
      part(white, -.1, .87, -.05, .32, .06, .02);
      part(grey, 0, .52, .21, .54, .04, .2);
      part(cream, .5, .52, .18, .15, .18, .15);
      break;
    case 'chair':
      part(ink, 0, 0, 0, .11, .28, .11);
      part(navy, 0, .25, 0, .43, .1, .43);
      part(blue, 0, .32, .18, .43, .33, .09);
      break;
    case 'plant':
      part(dark, 0, 0, 0, .34, .32, .34);
      part(wood, 0, .27, 0, .43, .1, .43);
      for (const i of [-1, 0, 1]) part(green, i * .13, .37, i * -.08, .2, .63 - Math.abs(i) * .23, .26);
      break;
    case 'reception':
      part(dark, 0, 0, 0, 2.3, .65, .75);
      part(wood, 0, .65, 0, 2.46, .12, .93);
      part(blue, 0, .15, .38, 2.2, .36, .04);
      part(white, 0, .26, .41, .7, .13, .03);
      part(ink, -.58, .77, 0, .59, .32, .1);
      part(cream, .63, .77, .06, .4, .06, .33);
      break;
    case 'sofa':
      part(navy, 0, 0, 0, 2.42, .3, .92);
      part(blue, 0, .3, -.33, 2.42, .47, .26);
      for (const side of [-1, 1]) {
        part(blue, side * 1.1, .3, 0, .22, .25, .92);
        part(sky, side * .49, .3, .11, .94, .1, .62);
      }
      break;
    case 'shelf':
      part(dark, 0, 0, 0, 1.92, .98, .28);
      for (const base of [0, .46, .92]) {
        part(wood, 0, base, .03, 1.96, .08, .4);
        if (base < .92) for (let i = 0; i < 9; i++) {
          part([blue, cream, sky][i % 3], i * .19 - .78, base + .08, .15, .17, .28 + i % 2 * .08, .12);
        }
      }
      break;
    case 'coffee':
    case 'table':
      table(type === 'table' ? 2.45 : 1.4, .4, .92);
      part(white, -.3, .5, .05, .37, .04, .44);
      part(blue, .4, .5, -.1, .17, .2, .17);
      break;
    case 'board':
      part(grey, 0, 0, 0, 1.92, 1.18, .1);
      part(white, 0, .16, .06, 1.83, .96, .04);
      for (let i = 0; i < 5; i++) part(i < 3 ? blue : green, i * .3 - .6, .26, .09, .18, .15 + i * .12, .02);
      break;
    case 'cooler':
      part(white, 0, 0, 0, .64, .83, .58);
      part(navy, 0, .32, .29, .47, .36, .04);
      part(sky, 0, .83, 0, .46, .53, .46);
      part(blue, 0, .59, .35, .12, .11, .1);
      break;
  }
}

function walls(box, room) {
  for (const { alongX, outer, length } of room.walls) {
    const span = length / 2;
    const panel = (color, offset, y, w, h, d, inset = 0) => {
      const x = room.x / 2, z = room.z / 2;
      if (alongX) box(color, x + offset, y, z + inset, w, h, d);
      else box(color, x + inset, y, z + offset, d, h, w);
    };
    const height = outer ? 1.52 : .48;
    panel(white, span / 2, 0, span, height, .12);
    panel(trims[room.id], span / 2, height, span, .09, .15);
    const panes = Math.max(1, Math.floor(span / 1.45));
    for (let i = 0; i < panes; i++) {
      const center = (i + .5) * span / panes;
      panel(sky, center, height * .31, span / panes - .21, height * .55, .04, .07);
      panel(white, center, height * .31, .06, height * .55, .05, .1);
    }
  }
}

function rug(box, room, color, margin, y) {
  box(color, (room.x + room.w / 2) / 2, y, (room.z + room.h / 2) / 2,
    room.w / 2 - margin, .012, room.h / 2 - margin);
}

export function office(layout) {
  const group = new THREE.Group();
  const w = layout.width / 2, h = layout.height / 2;
  group.add(boxes(box => {
    // Stepped ends round the offset silhouette without overlapping transparent faces.
    box(navy, w / 2 + .37, -1, h / 2, w, .01, h - .8);
    for (const end of [.2, h - .2]) box(navy, w / 2 + .37, -1, end, w - .8, .01, .4);
  }, new THREE.MeshBasicMaterial({ transparent: true, opacity: .55, depthWrite: false })));
  group.add(boxes(box => {
    box(cream, w / 2, -.5, h / 2, w, .5, h);
    for (const room of layout.rooms.values()) {
      const color = new THREE.Color(cream).lerp(new THREE.Color(trims[room.id]), .29);
      rug(box, room, color, .42, .01);
      walls(box, room);
      room.props.forEach(prop => furniture(box, prop));
    }
  }));
  return group;
}

export function highlight(room) {
  return boxes(box => {
    const w = room.w / 2 - .42, h = room.h / 2 - .42;
    const x = room.x / 2 + w / 2 + .21, z = room.z / 2 + h / 2 + .21;
    for (const side of [-1, 1]) {
      box(gold, x + side * w / 2, .024, z, .11, .025, h);
      box(gold, x, .024, z + side * h / 2, w, .025, .11);
    }
    for (let i = 1; i <= 4; i++) {
      box(gold, x + w / 2 - .48, 1.1 + i * .1, z + h / 2 - .48, i * .14, .1, i * .14);
    }
  }, new THREE.MeshBasicMaterial());
}

const shirts = [bright, green, 0x9b5de5, 0xe07a5f, sky, 0xe5484d];
export function person(kind, index) {
  const suit = kind === 'boss';
  const shirt = suit ? ink : kind === 'player' ? gold : shirts[index % shirts.length];
  const hair = [ink, dark, wood][index % 3];
  const body = boxes(box => {
    box(shirt, 0, .19, 0, .34, .37, .26);
    for (const side of [-1, 1]) {
      box(shirt, side * .19, .25, 0, .085, .26, .17);
      box(cream, side * .085, .63, .21, .07, .09, .03);
      box(ink, side * .085, .63, .23, .05, .08, .03);
    }
    box(cream, 0, .56, 0, .43, .33, .41);
    box(hair, 0, .83, -.015, .46, .12, .46);
    box(hair, -.18, .72, 0, .09, .12, .44);
    if (suit) {
      box(white, 0, .29, .139, .16, .26, .02);
      box(0xe5484d, 0, .26, .16, .07, .28, .02);
    }
  });
  const feet = boxes(box => {
    for (const side of [-1, 1]) box(navy, side * .1, 0, 0, .14, .22, .18);
  });
  const group = new THREE.Group();
  group.add(body, feet);
  group.rotation.y = Math.PI / 4;
  return { group, body, feet };
}
