// Result poster, 1080 x 1350 (4:5): a soft card with a mascot per ending.
// Drawn on a canvas, no libraries.
const URL_TEXT = 'mewhacks.github.io/dont-get-fired';
const FONT = '-apple-system, "Segoe UI", Roboto, sans-serif';
const HAND = '"Bradley Hand", "Segoe Print", "Comic Sans MS", cursive';
// Each ending has its own colour and mascot shape; the face and note follow the verdict.
// shape = [number of bumps, how deep they are]
const THEME = {
  'Lone Wolf': { page: '#F1E8FB', panel: '#EBDDFB', light: '#D3B5F5', dark: '#7E46C9', ink: '#2A1448', shape: [3, 0.13] },
  'Team Player': { page: '#E4F0FB', panel: '#D6E9FC', light: '#A8D0F8', dark: '#1F6FD0', ink: '#0B2545', shape: [8, 0.07] },
  'Clockwork': { page: '#E6F3E2', panel: '#DCF2D2', light: '#BDE8B0', dark: '#3F9B62', ink: '#14301F', shape: [0, 0] },
  'Straight Talker': { page: '#FBF3D9', panel: '#FBEFC4', light: '#FBE28A', dark: '#D29A14', ink: '#3A2C08', shape: [4, 0.11] },
  'Corner-Cutter': { page: '#FCEBE6', panel: '#FCDFD7', light: '#F9B9A8', dark: '#D9593F', ink: '#45170D', shape: [5, 0.09] }
};
const NOTES = { Retained: ['you kept', 'your job!'], Warning: ['phew, that', 'was close'], Fired: ['next week', 'will be better'] };

export function drawCard({ name, level, stage, score, verdict, archetype, blurb, liked, disliked, ally }) {
  const t = THEME[archetype];
  const note = NOTES[verdict];
  const [bumps, depth] = t.shape;
  const c = document.createElement('canvas');
  c.width = 1080; c.height = 1350;
  const g = c.getContext('2d');
  const text = (s, x, y, size, color, weight = 400, max = 900, align = 'left', font = FONT) => {
    g.font = `${weight} ${size}px ${font}`;
    g.fillStyle = color; g.textAlign = align;
    g.fillText(s, x, y, max);
  };
  const box = (x, y, w, h, r, fill, shadow = 0) => {
    g.save();
    if (shadow) { g.shadowColor = 'rgba(30, 45, 40, .18)'; g.shadowBlur = shadow; g.shadowOffsetY = shadow / 3; }
    g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
    g.restore();
  };
  const fade = (x0, y0, x1, y1, from, to) => {
    const f = g.createLinearGradient(x0, y0, x1, y1);
    f.addColorStop(0, from); f.addColorStop(1, to);
    return f;
  };

  // page with a faint grid, then two cards peeking out behind the main one
  g.fillStyle = t.page; g.fillRect(0, 0, 1080, 1350);
  g.strokeStyle = 'rgba(255, 255, 255, .7)'; g.lineWidth = 2;
  for (let i = 0; i <= 1350; i += 108) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 1350); g.moveTo(0, i); g.lineTo(1080, i); g.stroke();
  }
  box(240, 190, 790, 960, 80, '#F4F6F8', 40);
  box(150, 130, 830, 1080, 85, '#FAFBFC', 45);
  box(60, 70, 870, 1180, 90, '#FDFEFD', 60);
  box(100, 110, 790, 760, 64, fade(100, 110, 890, 870, '#FBFEFA', t.panel));

  box(135, 145, 250, 68, 34, '#fff', 16);
  g.fillStyle = t.dark; g.beginPath(); g.arc(172, 179, 11, 0, 7); g.fill();
  text(verdict, 198, 190, 32, t.ink, 700, 165);
  box(690, 145, 165, 68, 28, '#fff', 16);
  text(`Level ${level}`, 772, 190, 30, t.ink, 600, 140, 'center');

  // mascot: two wavy blobs, a soft floor shadow and a face that matches the verdict
  const blob = (x, y, r, turn, fill) => {
    g.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.05) {
      const k = r * (1 + depth * Math.sin(bumps * a + turn));
      g.lineTo(x + k * Math.cos(a) * 1.08, y + k * Math.sin(a) * 0.92);
    }
    g.fillStyle = fill; g.fill();
  };
  g.save(); g.filter = 'blur(22px)'; g.fillStyle = 'rgba(30, 60, 45, .18)';
  g.beginPath(); g.ellipse(500, 750, 190, 32, 0, 0, 7); g.fill(); g.restore();
  blob(470, 530, 205, 1.6, fade(300, 350, 620, 740, t.light, t.dark));
  blob(515, 485, 190, 0.3, fade(380, 320, 640, 660, '#F7FBE9', t.light));
  g.fillStyle = t.ink; g.strokeStyle = t.ink; g.lineWidth = 13; g.lineCap = 'round';
  for (const x of [465, 565]) { g.beginPath(); g.ellipse(x, x < 500 ? 450 : 470, 17, 28, 0.2, 0, 7); g.fill(); }
  g.beginPath();
  if (verdict === 'Retained') g.arc(508, 500, 36, 0.35, Math.PI - 0.15);
  else if (verdict === 'Warning') { g.moveTo(482, 522); g.lineTo(540, 528); }
  else g.arc(508, 558, 36, Math.PI + 0.5, -0.3);
  g.stroke();

  const tag = (x, y, tilt, top, bottom) => {
    g.save(); g.translate(x, y); g.rotate(tilt);
    box(0, 0, 210, 108, 28, 'rgba(255, 255, 255, .92)', 24);
    text(top, 105, 50, 36, t.ink, 800, 180, 'center');
    text(bottom, 105, 86, 24, '#5C6660', 500, 184, 'center');
    g.restore();
  };
  tag(130, 300, -0.06, `${liked} ♥`, liked === 1 ? 'like matched' : 'likes matched');
  tag(665, 310, 0.06, `${disliked} ✕`, disliked === 1 ? 'dislike tripped' : 'dislikes tripped');
  tag(135, 705, 0.04, ally.name, `closest ally · ${ally.trust}`);

  text(note[0], 745, 755, 38, t.dark, 700, 260, 'center', HAND);
  text(note[1], 745, 802, 38, t.dark, 700, 260, 'center', HAND);
  g.strokeStyle = t.dark; g.lineWidth = 4;
  g.beginPath(); g.moveTo(770, 710); g.quadraticCurveTo(775, 665, 725, 640);
  g.moveTo(725, 640); g.lineTo(752, 640); g.moveTo(725, 640); g.lineTo(735, 665); g.stroke();

  text(archetype, 112, 970, 80, t.ink, 800, 750);
  text(blurb, 115, 1026, 31, '#6B736E', 400, 750);
  text(`${name} · ${stage}`, 115, 1140, 32, t.ink, 600, 400);
  box(560, 1074, 320, 108, 54, t.ink, 20);
  text(`${Math.round(score)} / 100`, 720, 1143, 48, '#fff', 700, 270, 'center');

  text(`Can you keep your job?  ${URL_TEXT}`, 495, 1310, 28, t.ink, 600, 860, 'center');
  return c;
}
