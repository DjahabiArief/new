import * as T from 'three';

// Paint in the same frontal coordinates used to sculpt the cheekbones, nose and lips.
// The light on the skin, including the profile of the nose, comes from the village scene.
const localMaps = import.meta.glob('./personal/gaellry.webp', {
  query: '?url',
  import: 'default',
  eager: true,
});
export async function localFacePaint(): Promise<HTMLImageElement | undefined> {
  const url = Object.values(localMaps)[0];
  if (typeof url !== 'string') return;
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
    return img;
  } catch {
    return;
  }
}

export function makeFace(parent: T.Group, localPaint?: HTMLImageElement) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f3cfc2';
  ctx.fillRect(0, 0, 512, 640);
  function wash(x: number, y: number, w: number, h: number, color: string) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w, h);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'transparent');
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  function fill(path: string, color: string | CanvasGradient) {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(path));
  }
  function line(path: string, color: string, width: number) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke(new Path2D(path));
  }
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(256, 0);
    ctx.scale(side, 1);
    wash(121, 374, 91, 50, 'rgba(205,116,125,.30)');
    wash(87, 293, 57, 41, 'rgba(149,95,108,.28)');
    const shape = new Path2D('M35 306 Q73 246 134 282 Q119 311 81 315 Q54 316 35 306Z');
    ctx.fillStyle = '#f9eaeb';
    ctx.fill(shape);
    ctx.save();
    ctx.clip(shape);
    const iris = ctx.createRadialGradient(83, 298, 1, 85, 288, 29);
    iris.addColorStop(0, '#8396b8');
    iris.addColorStop(0.65, '#60789d');
    iris.addColorStop(1, '#283344');
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.ellipse(84, 287, 24, 28, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#222836';
    ctx.beginPath();
    ctx.arc(84, 285, 11, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#fffaf6';
    ctx.beginPath();
    ctx.arc(78, 278, 5, 0, 7);
    ctx.fill();
    ctx.restore();
    fill('M34 307 Q73 240 133 278 L142 271 Q134 284 122 289 Q78 254 34 307Z', '#4c3843');
    line('M41 308 Q85 327 124 296', 'rgba(132,79,82,.65)', 2.2);
    line('M43 286 Q85 247 123 266', 'rgba(137,91,98,.65)', 2.1);
    for (let j = 0; j < 4; j++)
      line('M' + (110 + j * 6) + ' ' + (274 + j * 0.9) + ' q6 -3 8 -9', '#503943', 1.6);
    fill('M36 228 Q74 194 121 206 L141 216 Q92 205 64 222 Q44 234 36 228Z', '#7e6868');
    line('M16 387 Q23 380 29 385', 'rgba(134,83,76,.7)', 3.4);
    ctx.restore();
  }
  wash(256, 378, 29, 15, 'rgba(229,172,156,.45)');
  const lips = ctx.createLinearGradient(0, 440, 0, 475);
  lips.addColorStop(0, '#ba777e');
  lips.addColorStop(0.53, '#aa656e');
  lips.addColorStop(0.77, '#de969d');
  lips.addColorStop(1, '#edb3ac');
  fill(
    'M198 454 Q216 447 235 437 Q244 435 256 442 Q268 435 276 438 Q296 447 314 454 Q293 462 274 471 Q249 480 226 468Z',
    lips,
  );
  line('M199 454 Q228 451 255 454 Q279 453 313 454', 'rgba(120,67,73,.7)', 2);
  line('M239 466 Q251 469 266 466', 'rgba(255,223,219,.70)', 2);
  ctx.fillStyle = '#86665d';
  ctx.beginPath();
  ctx.arc(310, 495, 2.5, 0, 7);
  ctx.fill();
  if (localPaint) ctx.drawImage(localPaint, 0, 0, 512, 640);
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  const geo = new T.SphereGeometry(1, 72, 56),
    pos = geo.attributes.position,
    uv = geo.attributes.uv;
  const bump = (x: number, y: number, cx: number, cy: number, w: number, h: number) =>
    Math.exp(-(((x - cx) / w) ** 2 + ((y - cy) / h) ** 2));
  for (let i = 0; i < pos.count; i++) {
    const sx = pos.getX(i),
      sy = pos.getY(i),
      sz = pos.getZ(i);
    const x = sx * (1 - 0.23 * Math.max(0, -sy)),
      y = sy;
    const front = Math.max(0, sz);
    let relief =
      0.036 * bump(x, y, 0, -0.035, 0.102, 0.36) +
      0.032 * bump(x, y, 0, -0.18, 0.125, 0.102) +
      0.008 * bump(Math.abs(x), y, 0.35, -0.16, 0.25, 0.21) -
      0.006 * bump(Math.abs(x), y, 0.32, 0.105, 0.2, 0.11) +
      0.016 * bump(x, y, 0, -0.43, 0.29, 0.085) +
      0.015 * bump(x, y, 0, -0.73, 0.29, 0.14);
    pos.setXYZ(i, x * 0.231, y * 0.288, 0.2 * sz + relief * front);
    uv.setXY(i, 0.5 + x * 0.5, 0.5 + y * 0.5);
  }
  geo.computeVertexNormals();
  const skin = new T.Mesh(geo, new T.MeshStandardMaterial({ map: tex, roughness: 0.83 }));
  skin.position.set(0, 1.676, 0.035);
  parent.add(skin);
}
