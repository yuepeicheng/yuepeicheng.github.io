/**
 * Star detection for the homepage whiteboard.
 *
 * A trimmed-down $1 Unistroke Recognizer (Wobbrock, Wilson & Li, UIST 2007):
 * resample the stroke to a fixed number of points, rotate it so its first point
 * sits at a standard angle, squash it into a square, then measure the average
 * distance to a template. Because of the rotation step, it doesn't matter which
 * tip of the star you start from.
 *
 * On top of that score, a few cheap shape checks filter out scribbles that
 * happen to score well: the stroke must close, be big enough to be deliberate,
 * and turn sharply about ten times (five tips, five inner corners).
 *
 * https://depts.washington.edu/acelab/proj/dollar/index.html
 */

interface Point {
  x: number;
  y: number;
}

const N = 64;
const SQUARE = 250;
const HALF_DIAGONAL = 0.5 * Math.sqrt(2 * SQUARE * SQUARE);
const ANGLE_RANGE = Math.PI / 4;
const ANGLE_PRECISION = Math.PI / 90;
const PHI = 0.5 * (Math.sqrt(5) - 1);

/** Minimum $1 score (0–1) to count as a star. */
const MIN_SCORE = 0.8;
/** Smallest bounding box side, in CSS px, so tiny wiggles never trigger. */
const MIN_SIZE = 60;
/** End must land within this fraction of the bounding-box diagonal of the start. */
const MAX_GAP = 0.3;

function toPoints(flat: readonly number[]): Point[] {
  const out: Point[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) out.push({ x: flat[i], y: flat[i + 1] });
  return out;
}

const dist = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

function pathLength(pts: Point[]): number {
  let d = 0;
  for (let i = 1; i < pts.length; i++) d += dist(pts[i - 1], pts[i]);
  return d;
}

function resample(input: Point[], n: number): Point[] {
  const pts = input.map((p) => ({ ...p }));
  const interval = pathLength(pts) / (n - 1);
  const out: Point[] = [pts[0]];
  let acc = 0;

  for (let i = 1; i < pts.length; i++) {
    const d = dist(pts[i - 1], pts[i]);
    if (acc + d >= interval && d > 0) {
      const t = (interval - acc) / d;
      const q = {
        x: pts[i - 1].x + t * (pts[i].x - pts[i - 1].x),
        y: pts[i - 1].y + t * (pts[i].y - pts[i - 1].y),
      };
      out.push(q);
      pts.splice(i, 0, q);
      acc = 0;
    } else {
      acc += d;
    }
  }
  // Floating-point rounding can leave the last point off.
  while (out.length < n) out.push({ ...pts[pts.length - 1] });
  return out.slice(0, n);
}

function centroid(pts: Point[]): Point {
  let x = 0;
  let y = 0;
  for (const p of pts) {
    x += p.x;
    y += p.y;
  }
  return { x: x / pts.length, y: y / pts.length };
}

function rotateBy(pts: Point[], radians: number): Point[] {
  const c = centroid(pts);
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  return pts.map((p) => ({
    x: (p.x - c.x) * cos - (p.y - c.y) * sin + c.x,
    y: (p.x - c.x) * sin + (p.y - c.y) * cos + c.y,
  }));
}

function bounds(pts: Point[]) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p.x);
    minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x);
    maxY = Math.max(maxY, p.y);
  }
  return { width: maxX - minX, height: maxY - minY, minX, minY };
}

function normalise(raw: Point[]): Point[] {
  let pts = resample(raw, N);
  const c = centroid(pts);
  pts = rotateBy(pts, -Math.atan2(pts[0].y - c.y, pts[0].x - c.x));
  const b = bounds(pts);
  pts = pts.map((p) => ({
    x: (p.x * SQUARE) / (b.width || 1),
    y: (p.y * SQUARE) / (b.height || 1),
  }));
  const c2 = centroid(pts);
  return pts.map((p) => ({ x: p.x - c2.x, y: p.y - c2.y }));
}

function pathDistance(a: Point[], b: Point[]): number {
  let d = 0;
  for (let i = 0; i < a.length; i++) d += dist(a[i], b[i]);
  return d / a.length;
}

/** Golden-section search for the rotation that best lines the two up. */
function distanceAtBestAngle(pts: Point[], tpl: Point[]): number {
  let a = -ANGLE_RANGE;
  let b = ANGLE_RANGE;
  let x1 = PHI * a + (1 - PHI) * b;
  let f1 = pathDistance(rotateBy(pts, x1), tpl);
  let x2 = (1 - PHI) * a + PHI * b;
  let f2 = pathDistance(rotateBy(pts, x2), tpl);

  while (Math.abs(b - a) > ANGLE_PRECISION) {
    if (f1 < f2) {
      b = x2;
      x2 = x1;
      f2 = f1;
      x1 = PHI * a + (1 - PHI) * b;
      f1 = pathDistance(rotateBy(pts, x1), tpl);
    } else {
      a = x1;
      x1 = x2;
      f1 = f2;
      x2 = (1 - PHI) * a + PHI * b;
      f2 = pathDistance(rotateBy(pts, x2), tpl);
    }
  }
  return Math.min(f1, f2);
}

/** A one-stroke pentagram: every second tip of a pentagon, back to the start. */
function pentagram(step: 2 | 3): Point[] {
  const tips: Point[] = [];
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5;
    tips.push({ x: Math.cos(a) * 100, y: Math.sin(a) * 100 });
  }
  const order = [0, 1, 2, 3, 4, 5].map((i) => tips[(i * step) % 5]);
  return order;
}

// Clockwise and anticlockwise, since people draw it both ways.
const TEMPLATES = [normalise(pentagram(2)), normalise(pentagram(3))];

/** Count corners sharper than ~60° along a resampled stroke. */
function sharpTurns(pts: Point[]): number {
  let turns = 0;
  let cooldown = 0;
  for (let i = 2; i < pts.length - 2; i++) {
    if (cooldown > 0) {
      cooldown--;
      continue;
    }
    const a = pts[i - 2];
    const b = pts[i];
    const c = pts[i + 2];
    const v1 = Math.atan2(b.y - a.y, b.x - a.x);
    const v2 = Math.atan2(c.y - b.y, c.x - b.x);
    let turn = Math.abs(v2 - v1);
    if (turn > Math.PI) turn = 2 * Math.PI - turn;
    if (turn > Math.PI / 3) {
      turns++;
      // One corner spans a couple of samples; don't count it twice.
      cooldown = 2;
    }
  }
  return turns;
}

/** Score in 0–1 against the best-matching star template. Exported for tuning. */
export function starScore(flat: readonly number[]): number {
  const raw = toPoints(flat);
  if (raw.length < 10) return 0;
  const pts = normalise(raw);
  const best = Math.min(...TEMPLATES.map((t) => distanceAtBestAngle(pts, t)));
  return 1 - best / HALF_DIAGONAL;
}

/** True when a stroke, as flat [x0, y0, x1, y1, …], looks like a five-point star. */
export function isStar(flat: readonly number[]): boolean {
  const raw = toPoints(flat);
  if (raw.length < 10) return false;

  const b = bounds(raw);
  if (Math.min(b.width, b.height) < MIN_SIZE) return false;

  const gap = dist(raw[0], raw[raw.length - 1]);
  if (gap > MAX_GAP * Math.hypot(b.width, b.height)) return false;

  // Five tips are the sharp ones; inner corners of a hand-drawn star are often
  // too soft to register, so allow a wide band.
  const turns = sharpTurns(resample(raw, N));
  if (turns < 4 || turns > 7) return false;

  return starScore(flat) >= MIN_SCORE;
}
