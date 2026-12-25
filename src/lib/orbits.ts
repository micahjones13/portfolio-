/**
 * Orbit geometry and label placement for the hero planet. Pure functions: the
 * origin is the planet's centre, y points down, and everything is in pixels
 * except the orbit radii, which are percentages of the stage width.
 */
export interface Orbit {
  rx: number;
  ry: number;
  /** Degrees. */
  tilt: number;
  /** Seconds per revolution. */
  period: number;
  phase: number;
}

export interface Point {
  x: number;
  y: number;
}

interface Size {
  width: number;
  height: number;
}

type Rect = Point & Size; // x and y are the centre

export const PLANET_RADIUS = 37;
/** How far out a tracking line reaches: just past the planet's edge. */
const CALLOUT_RADIUS = 43;
const GAP = 5;

export const ICON: Size = { width: 48, height: 24 };

export const locate = (orbit: Orbit, seconds: number, stage: number) => {
  const angle = orbit.phase + (seconds / orbit.period) * Math.PI * 2;
  const tilt = (orbit.tilt * Math.PI) / 180;
  const x = Math.cos(angle) * orbit.rx;
  const y = Math.sin(angle) * orbit.ry;
  const inFront = Math.sin(angle) > 0;
  return {
    x: ((x * Math.cos(tilt) - y * Math.sin(tilt)) * stage) / 100,
    y: ((x * Math.sin(tilt) + y * Math.cos(tilt)) * stage) / 100,
    inFront,
    isHidden: !inFront && Math.hypot(x, y) < PLANET_RADIUS,
  };
};

export type Location = ReturnType<typeof locate>;

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

const overlap = (a: Rect, b: Rect, gap: number) => {
  const w = (a.width + b.width) / 2 + gap - Math.abs(a.x - b.x);
  const h = (a.height + b.height) / 2 + gap - Math.abs(a.y - b.y);
  return w > 0 && h > 0 ? w * h : 0;
};

/** Distance from `from` along unit vector `dir` to a circle around the origin. */
const distanceToCircle = (from: Point, dir: Point, radius: number) => {
  const b = from.x * dir.x + from.y * dir.y;
  const c = from.x ** 2 + from.y ** 2 - radius ** 2;
  return -b + Math.sqrt(Math.max(0, b * b - c));
};

/** Every place a label could go. The first is the ideal one. */
const candidates = (at: Location, orbit: Orbit, label: Size, stage: number): Point[] => {
  if (at.isHidden) {
    // Shoot away from the orbit, square to it, so the label glides along the
    // edge of the planet. Fall back to a shorter or slightly angled line.
    return [0, 20, -20, 40, -40].flatMap((swing) => {
      const angle = ((orbit.tilt + swing) * Math.PI) / 180;
      const dir = { x: Math.sin(angle), y: -Math.cos(angle) };
      const full = distanceToCircle(at, dir, (CALLOUT_RADIUS * stage) / 100);
      return [1, 0.8, 0.6].map((reach) => ({
        x: at.x + dir.x * full * reach,
        y: at.y + dir.y * full * reach,
      }));
    });
  }
  const dx = (ICON.width + label.width) / 2 + GAP;
  const dy = (ICON.height + label.height) / 2 + GAP;
  const inward = at.x > 0 ? -1 : 1;
  return [
    [inward, 0],
    [-inward, 0],
    ...[-1, 1].flatMap((y) => [-0.5, 0, 0.5].map((x) => [x, y])),
  ].map(([x, y]) => ({ x: at.x + x * dx, y: at.y + y * dy }));
};

/**
 * Chooses a spot for every label, clear of the satellites and of each other.
 * `previous` holds each label's last offset from its satellite: a blocked label
 * moves to the nearest free spot, and an unblocked one stays where it is. With
 * no last offset, the label heads for its ideal spot.
 */
export const placeLabels = (
  orbits: Orbit[],
  locations: Location[],
  labels: Size[],
  stage: number,
  previous: (Point | undefined)[],
): Point[] => {
  const taken: Rect[] = locations.map(({ x, y }) => ({ x, y, ...ICON }));

  return locations.map((at, i) => {
    const label = labels[i];
    const limit = { x: (stage - label.width) / 2, y: (stage - label.height) / 2 };
    const spots = candidates(at, orbits[i], label, stage).map(({ x, y }) => ({
      x: clamp(x, limit.x),
      y: clamp(y, limit.y),
    }));
    const last = previous[i] ? { x: at.x + previous[i].x, y: at.y + previous[i].y } : spots[0];

    const travel = (spot: Point) => Math.hypot(spot.x - last.x, spot.y - last.y);
    const blocked = (spot: Point, gap: number) =>
      taken.reduce((sum, rect) => sum + overlap({ ...spot, ...label }, rect, gap), 0);

    // Stay until something actually touches the label, then ask for more room
    // than that, or it would flicker between two spots.
    const byTravel = [...spots].sort((a, b) => travel(a) - travel(b));
    let best = byTravel[0];
    if (blocked(best, 0) > 0) {
      best = byTravel.reduce((a, b) => (blocked(b, GAP * 2) < blocked(a, GAP * 2) ? b : a));
    }

    taken.push({ ...best, ...label });
    return best;
  });
};
