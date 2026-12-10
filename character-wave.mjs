// Waving avatar: the raised forearm + hand is a separate layer that rotates at the elbow.
// Layers are cut from saujanya-explorer.webp (733×1100); coordinates below are in that image's pixels.
const SOURCE_W = 733, SOURCE_H = 1100;
const ARM = { x: 463, y: 207 };        // top-left of the arm layer inside the full image
const PIVOT = { x: 495, y: 410 };      // elbow, where the forearm leaves the sleeve cuff

export const WAVE_DURATION = 2.4;      // seconds per greeting
const WAVES = 3;                       // back-and-forth swings per greeting
const AMPLITUDE = 0.2;                 // radians (~11°)

const layers = { body: null, arm: null };
if (typeof Image !== 'undefined') {
  const load = (key, src) => { const img = new Image(); img.decoding = 'async'; img.onload = () => { layers[key] = img; }; img.src = src; };
  load('body', 'assets/personal/saujanya-explorer-body.webp?v=20261209');
  load('arm', 'assets/personal/saujanya-explorer-arm.webp?v=20261209');
}

// Elbow angle for a wave that started t seconds ago (0 outside the greeting).
export function greetingAngle(t) {
  if (!(t > 0) || t >= WAVE_DURATION) return 0;
  const p = t / WAVE_DURATION;
  const envelope = Math.sin(Math.PI * p) ** 0.6;  // ease the hand up and back to rest
  return AMPLITUDE * envelope * Math.sin(2 * Math.PI * WAVES * p);
}

export function drawWavingCharacter(ctx, image, w, h, wave = 0) {
  const { body, arm } = layers;
  if (!body || !arm) { ctx.drawImage(image, -w / 2, -h / 2, w, h); return; }
  const sx = w / SOURCE_W, sy = h / SOURCE_H;
  ctx.drawImage(body, -w / 2, -h / 2, w, h);
  ctx.save();
  ctx.translate(-w / 2 + PIVOT.x * sx, -h / 2 + PIVOT.y * sy);
  ctx.rotate(wave);
  ctx.drawImage(arm, (ARM.x - PIVOT.x) * sx, (ARM.y - PIVOT.y) * sy, arm.width * sx, arm.height * sy);
  ctx.restore();
}
