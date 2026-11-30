// src/shapes.ts
var CANONICAL_SAMPLES = 36;
function pointsToCanonical(id, label, points, tension = 1 / 6) {
  const n = points.length;
  const segments = [];
  const start = points[0];
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    segments.push({
      cp1x: p1.x + (p2.x - p0.x) * tension,
      cp1y: p1.y + (p2.y - p0.y) * tension,
      cp2x: p2.x - (p3.x - p1.x) * tension,
      cp2y: p2.y - (p3.y - p1.y) * tension,
      x: p2.x,
      y: p2.y
    });
  }
  return {
    id,
    label,
    startX: start.x,
    startY: start.y,
    segments
  };
}
function samplePolar(radiusAt, options) {
  const scaleX = options?.scaleX ?? 1;
  const scaleY = options?.scaleY ?? 1;
  const skewX = options?.skewX ?? 0;
  const pts = [];
  for (let i = 0; i < CANONICAL_SAMPLES; i++) {
    const theta = -Math.PI / 2 + i / CANONICAL_SAMPLES * Math.PI * 2;
    const r = radiusAt(theta);
    const rx = Math.cos(theta) * r * scaleX;
    const ry = Math.sin(theta) * r * scaleY;
    pts.push({
      x: 0.5 + rx + ry * skewX,
      y: 0.5 + ry
    });
  }
  return pts;
}
function superellipseRadius(theta, exponent, radius = 0.48) {
  const c = Math.abs(Math.cos(theta));
  const s = Math.abs(Math.sin(theta));
  const denom = Math.pow(Math.pow(c, exponent) + Math.pow(s, exponent), 1 / exponent);
  return denom === 0 ? radius : radius / denom;
}
function roundedPolygonRadius(theta, sides, roundness, radius = 0.48, offset = 0) {
  const sector = Math.PI * 2 / sides;
  const a = ((theta + Math.PI / 2 - offset) % sector + sector) % sector - sector / 2;
  const polyR = radius * Math.cos(sector / 2) / Math.cos(a);
  return polyR * (1 - roundness) + radius * 0.94 * roundness;
}
function buildCookie(lobes, depth, radius = 0.45) {
  return samplePolar((theta) => {
    const t = theta + Math.PI / 2;
    return radius + depth * Math.cos(lobes * t);
  });
}
function buildHeart() {
  const pts = [];
  for (let i = 0; i < CANONICAL_SAMPLES; i++) {
    const u = i / CANONICAL_SAMPLES * Math.PI * 2;
    const xRaw = 16 * Math.pow(Math.sin(u), 3);
    const yRaw = -(13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u));
    pts.push({
      x: 0.5 + xRaw / 34 * 0.94,
      y: 0.48 + yRaw / 34 * 0.94
    });
  }
  return pts;
}
function buildArch() {
  const pts = [];
  for (let i = 0; i < CANONICAL_SAMPLES; i++) {
    const theta = -Math.PI / 2 + i / CANONICAL_SAMPLES * Math.PI * 2;
    const sinT = Math.sin(theta);
    if (sinT <= 0.1) {
      pts.push({
        x: 0.5 + Math.cos(theta) * 0.47,
        y: 0.5 + sinT * 0.47
      });
    } else {
      const r = superellipseRadius(theta, 6, 0.47);
      pts.push({
        x: 0.5 + Math.cos(theta) * r,
        y: 0.5 + Math.sin(theta) * r
      });
    }
  }
  return pts;
}
var EXPRESSIVE_SHAPES = {
  circle: pointsToCanonical(
    "circle",
    "Circle",
    samplePolar(() => 0.48)
  ),
  squircle: pointsToCanonical(
    "squircle",
    "Squircle",
    samplePolar((t) => superellipseRadius(t, 4.2, 0.47))
  ),
  roundedSquare: pointsToCanonical(
    "roundedSquare",
    "Rounded Square",
    samplePolar((t) => superellipseRadius(t, 7.5, 0.46))
  ),
  pill: pointsToCanonical(
    "pill",
    "Pill",
    samplePolar((t) => superellipseRadius(t, 3.4, 0.47), { scaleX: 1, scaleY: 0.68 })
  ),
  cookie4: pointsToCanonical("cookie4", "Cookie 4-Sided", buildCookie(4, 0.06, 0.43)),
  cookie6: pointsToCanonical("cookie6", "Cookie 6-Sided", buildCookie(6, 0.055, 0.43)),
  cookie9: pointsToCanonical("cookie9", "Cookie 9-Sided", buildCookie(9, 0.042, 0.44)),
  cookie12: pointsToCanonical("cookie12", "Cookie 12-Sided", buildCookie(12, 0.032, 0.445)),
  clover4: pointsToCanonical(
    "clover4",
    "Clover 4-Leaf",
    samplePolar((t) => 0.36 + 0.12 * Math.abs(Math.cos(2 * (t + Math.PI / 4))))
  ),
  clover8: pointsToCanonical(
    "clover8",
    "Clover 8-Leaf",
    samplePolar((t) => 0.4 + 0.08 * Math.abs(Math.cos(4 * t)))
  ),
  sunny: pointsToCanonical(
    "sunny",
    "Sunny",
    samplePolar((t) => 0.41 + 0.075 * Math.cos(8 * (t + Math.PI / 2)))
  ),
  flower: pointsToCanonical(
    "flower",
    "Flower",
    samplePolar((t) => 0.38 + 0.105 * Math.pow(Math.cos(3 * (t + Math.PI / 2)), 2))
  ),
  gem: pointsToCanonical(
    "gem",
    "Gem",
    samplePolar((t) => roundedPolygonRadius(t, 6, 0.22, 0.46))
  ),
  pentagon: pointsToCanonical(
    "pentagon",
    "Pentagon",
    samplePolar((t) => roundedPolygonRadius(t, 5, 0.32, 0.46))
  ),
  softBurst: pointsToCanonical(
    "softBurst",
    "Soft Burst",
    samplePolar((t) => 0.39 + 0.095 * Math.cos(10 * (t + Math.PI / 2)))
  ),
  arch: pointsToCanonical("arch", "Arch", buildArch()),
  heart: pointsToCanonical("heart", "Heart", buildHeart()),
  scalloped: pointsToCanonical(
    "scalloped",
    "Scalloped",
    samplePolar((t) => 0.42 + 0.055 * Math.sin(14 * t))
  ),
  slanted: pointsToCanonical(
    "slanted",
    "Slanted",
    samplePolar((t) => superellipseRadius(t, 5.5, 0.43), { scaleX: 0.92, scaleY: 0.92, skewX: -0.14 })
  )
};
var EXPRESSIVE_SHAPE_NAMES = Object.keys(EXPRESSIVE_SHAPES);
var DEFAULT_LOADING_MORPH_SEQUENCE = [
  "softBurst",
  "cookie9",
  "pentagon",
  "pill",
  "sunny",
  "cookie4",
  "clover4"
];
function getExpressiveShape(name) {
  return EXPRESSIVE_SHAPES[name];
}
function shapeToSvgPath(shape, width = 100, height = width) {
  const sx = width;
  const sy = height;
  let d = `M${(shape.startX * sx).toFixed(2)} ${(shape.startY * sy).toFixed(2)}`;
  for (let i = 0; i < shape.segments.length; i++) {
    const s = shape.segments[i];
    d += ` C${(s.cp1x * sx).toFixed(2)} ${(s.cp1y * sy).toFixed(2)} ${(s.cp2x * sx).toFixed(2)} ${(s.cp2y * sy).toFixed(2)} ${(s.x * sx).toFixed(2)} ${(s.y * sy).toFixed(2)}`;
  }
  return `${d} Z`;
}
function morphToSvgPath(from, to, progress, width = 100, height = width) {
  const t = Math.max(-0.25, Math.min(1.25, progress));
  const inv = 1 - t;
  const sx = width;
  const sy = height;
  const startX = (from.startX * inv + to.startX * t) * sx;
  const startY = (from.startY * inv + to.startY * t) * sy;
  let d = `M${startX.toFixed(2)} ${startY.toFixed(2)}`;
  const len = Math.min(from.segments.length, to.segments.length);
  for (let i = 0; i < len; i++) {
    const a = from.segments[i];
    const b = to.segments[i];
    const cp1x = (a.cp1x * inv + b.cp1x * t) * sx;
    const cp1y = (a.cp1y * inv + b.cp1y * t) * sy;
    const cp2x = (a.cp2x * inv + b.cp2x * t) * sx;
    const cp2y = (a.cp2y * inv + b.cp2y * t) * sy;
    const x = (a.x * inv + b.x * t) * sx;
    const y = (a.y * inv + b.y * t) * sy;
    d += ` C${cp1x.toFixed(2)} ${cp1y.toFixed(2)} ${cp2x.toFixed(2)} ${cp2y.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return `${d} Z`;
}
function segmentedVerticalRadius(index, count, outerRadiusPx = 20, innerRadiusPx = 4) {
  if (count <= 1) return `${outerRadiusPx}px`;
  if (index === 0) return `${outerRadiusPx}px ${outerRadiusPx}px ${innerRadiusPx}px ${innerRadiusPx}px`;
  if (index === count - 1) return `${innerRadiusPx}px ${innerRadiusPx}px ${outerRadiusPx}px ${outerRadiusPx}px`;
  return `${innerRadiusPx}px`;
}
function segmentedHorizontalRadius(index, count, outerRadiusPx = 20, innerRadiusPx = 4) {
  if (count <= 1) return `${outerRadiusPx}px`;
  if (index === 0) return `${outerRadiusPx}px ${innerRadiusPx}px ${innerRadiusPx}px ${outerRadiusPx}px`;
  if (index === count - 1) return `${innerRadiusPx}px ${outerRadiusPx}px ${outerRadiusPx}px ${innerRadiusPx}px`;
  return `${innerRadiusPx}px`;
}
export {
  DEFAULT_LOADING_MORPH_SEQUENCE,
  EXPRESSIVE_SHAPES,
  EXPRESSIVE_SHAPE_NAMES,
  getExpressiveShape,
  morphToSvgPath,
  segmentedHorizontalRadius,
  segmentedVerticalRadius,
  shapeToSvgPath
};
