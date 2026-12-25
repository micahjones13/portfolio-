import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { prefersReducedMotion } from '../lib/motion';
import { locate, placeLabels, PLANET_RADIUS } from '../lib/orbits';
import type { Point } from '../lib/orbits';
import { createPlanet } from '../lib/planet';
import MotionToggle from './MotionToggle';

const CELL = 4; // CSS pixels per dither cell
const PLANET_FPS = 24;
const IDLE_SPIN = 0.09; // radians per second

const INK: [number, number, number] = [11, 15, 12];
const SIGNAL: [number, number, number] = [168, 250, 30];

/** Orbits are ellipses in a -50..50 space centred on the planet. */
const SATELLITES = [
  { label: 'Astro UXDS', to: '/#astro', rx: 46, ry: 13, tilt: -24, period: 70, phase: 0.1 },
  { label: 'Grafana plugin', to: '/#grafana', rx: 43, ry: 19, tilt: 28, period: 90, phase: 2.5 },
  { label: 'Forge C2', to: '/#forge-c2', rx: 41, ry: 7, tilt: 4, period: 55, phase: 1.2 },
  { label: 'Seaglass Soul', to: '/#seaglasssoul', rx: 45, ry: 9, tilt: -62, period: 80, phase: 0.5 },
];

const LABEL_EASE = 5; // higher catches up faster

const SatelliteIcon = ({ ghost = false }: { ghost?: boolean }) => (
  <svg width="44" height="24" viewBox="0 0 44 24" aria-hidden="true" className="overflow-visible">
    {ghost ? (
      <path d="M-5-2h54v28H-5z" fill="rgb(var(--ink))" />
    ) : (
      <path d="M-2 3h48v18H-2z" fill="rgb(var(--signal))" />
    )}
    <g
      fill="rgb(var(--ink))"
      stroke="rgb(var(--signal))"
      strokeWidth={ghost ? 1.5 : 0}
      strokeDasharray={ghost ? '3 2' : undefined}
    >
      <path d="M0 5h14v14H0zM30 5h14v14H30zM14 10h16v4H14z" />
      {ghost && <path d="M16 3h12v18H16z" />}
    </g>
    {!ghost && (
      <>
        <path d="M16 3h12v18H16z" fill="rgb(var(--bone))" stroke="rgb(var(--ink))" strokeWidth="2" />
        <path d="M4.5 5v14M9.5 5v14M34.5 5v14M39.5 5v14" stroke="rgb(var(--signal))" />
      </>
    )}
  </svg>
);

const Orbits = ({ half }: { half: 'back' | 'front' }) => (
  <svg
    viewBox="-50 -50 100 100"
    className={`pointer-events-none absolute inset-0 size-full overflow-visible ${half === 'back' ? 'z-0' : 'z-20'}`}
    aria-hidden="true"
  >
    {SATELLITES.map(({ label, rx, ry, tilt }) => (
      <path
        key={label}
        d={`M${-rx} 0A${rx} ${ry} 0 0 ${half === 'back' ? 1 : 0} ${rx} 0`}
        transform={`rotate(${tilt})`}
        fill="none"
        stroke={half === 'back' ? 'rgb(var(--ink))' : 'rgb(var(--signal))'}
        strokeWidth={half === 'back' ? 1 : 5}
        vectorEffect="non-scaling-stroke"
      />
    ))}
    {half === 'front' &&
      SATELLITES.map(({ label, rx, ry, tilt }) => (
        <path
          key={label}
          d={`M${-rx} 0A${rx} ${ry} 0 0 0 ${rx} 0`}
          transform={`rotate(${tilt})`}
          fill="none"
          stroke="rgb(var(--ink))"
          strokeWidth={1.5}
          vectorEffect="non-scaling-stroke"
        />
      ))}
  </svg>
);

const Planet = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const satellitesRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  // Simulation state lives in a ref: it changes every frame and never needs a render.
  const sim = useRef({ rotation: 2.2, spin: playing ? IDLE_SPIN : 0, seconds: 0, dragX: null as number | null, held: false });

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!stage || !canvas || !ctx) return;

    const state = sim.current;
    let draw: ((rotation: number) => void) | undefined;
    let stageSize = 0;
    let frame = 0;
    let last = 0;
    let lastPaint = 0;
    let paintedRotation = NaN;

    const elements = [...satellitesRef.current!.children].map((group) => {
      const find = <T extends Element>(part: string) => group.querySelector<T>(`[data-part=${part}]`)!;
      return {
        group: group as HTMLElement,
        icon: find<HTMLElement>('icon'),
        ghost: find<HTMLElement>('ghost'),
        label: find<HTMLElement>('label'),
        lines: [...group.querySelectorAll('line')],
      };
    });
    let labelSizes: { width: number; height: number }[] = [];
    // Label positions relative to their satellites: where they're heading, and where they are.
    let targets: (Point | undefined)[] = [];
    let offsets: Point[] = [];

    /** `dt` of Infinity puts the labels straight into place. */
    const placeSatellites = (dt: number) => {
      const locations = SATELLITES.map((satellite) => locate(satellite, state.seconds, stageSize));
      // Going behind the globe or coming back out calls for a fresh spot.
      const previous = targets.map((target, i) =>
        elements[i].group.dataset.hidden === String(locations[i].isHidden) ? target : undefined,
      );
      const next = placeLabels(SATELLITES, locations, labelSizes, stageSize, previous).map((spot, i) => ({
        x: spot.x - locations[i].x,
        y: spot.y - locations[i].y,
      }));
      targets = next;
      const ease = 1 - Math.exp(-dt * LABEL_EASE);

      elements.forEach(({ group, icon, ghost, label, lines }, i) => {
        const { x, y, inFront, isHidden } = locations[i];
        const from = offsets[i] ?? next[i];
        const offset = {
          x: from.x + (next[i].x - from.x) * ease,
          y: from.y + (next[i].y - from.y) * ease,
        };
        offsets[i] = offset;

        group.dataset.hidden = String(isHidden);
        icon.style.transform = ghost.style.transform = `translate(${x}px, ${y}px)`;
        icon.style.zIndex = inFront ? '25' : '5';
        label.style.transform = `translate(-50%, -50%) translate(${x + offset.x}px, ${y + offset.y}px)`;
        lines.forEach((line) => {
          line.setAttribute('x1', String(x));
          line.setAttribute('y1', String(y));
          line.setAttribute('x2', String(x + offset.x));
          line.setAttribute('y2', String(y + offset.y));
        });
      });
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;

      if (state.dragX === null) {
        // Ease a flick back down to the idle spin (or to rest when paused).
        const target = playing ? IDLE_SPIN : 0;
        state.spin += (target - state.spin) * Math.min(1, dt * 1.8);
        if (!playing && Math.abs(state.spin) < 0.005) state.spin = 0;
        state.rotation -= state.spin * dt;
      }
      if (playing && !state.held) {
        state.seconds += dt;
        placeSatellites(dt);
      }
      if (now - lastPaint > 1000 / PLANET_FPS && state.rotation !== paintedRotation) {
        draw?.(state.rotation);
        paintedRotation = state.rotation;
        lastPaint = now;
      }
      frame = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(() => {
      stageSize = stage.clientWidth;
      const size = Math.max(1, Math.round((stageSize * PLANET_RADIUS * 2) / 100 / CELL));
      if (canvas.width !== size || !draw) {
        canvas.width = canvas.height = size;
        draw = createPlanet(ctx, size, INK, SIGNAL);
        draw(state.rotation);
      }
      labelSizes = elements.map(({ label }) => ({
        width: label.offsetWidth,
        height: label.offsetHeight,
      }));
      targets = [];
      offsets = [];
      placeSatellites(Infinity);
    });
    resize.observe(stage);

    // Do no work at all while the planet is off screen.
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    visibility.observe(stage);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
    };
  }, [playing]);

  const onPointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    sim.current.dragX = event.clientX;
    sim.current.spin = 0;
  };

  const onPointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const state = sim.current;
    if (state.dragX === null) return;
    const delta = ((event.clientX - state.dragX) / event.currentTarget.clientWidth) * 2.4;
    state.rotation -= delta;
    state.spin = delta * 40;
    state.dragX = event.clientX;
  };

  const release = () => {
    sim.current.dragX = null;
  };

  const hold = (held: boolean) => () => {
    sim.current.held = held;
  };

  return (
    <div className="relative">
      <div ref={stageRef} className="relative isolate aspect-square w-full">
        <Orbits half="back" />
        <canvas
          ref={canvasRef}
          className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-pan-y rounded-full active:cursor-grabbing"
          style={{ width: `${PLANET_RADIUS * 2}%`, imageRendering: 'pixelated' }}
          role="img"
          aria-label="A slowly rotating planet drawn in dithered pixels"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={release}
          onPointerCancel={release}
        />
        <Orbits half="front" />
        {/* `contents` keeps every layer in the stage's stacking order: a satellite passes
            under the globe while its outline, tracking line and label stay above it. */}
        <div ref={satellitesRef} className="contents">
          {SATELLITES.map(({ label, to }) => (
            <div key={label} className="group/satellite contents">
              <div
                data-part="icon"
                className="pointer-events-none absolute left-1/2 top-1/2 -ml-[22px] -mt-3"
              >
                <SatelliteIcon />
              </div>
              <svg
                className="pointer-events-none absolute left-1/2 top-1/2 z-[22] size-px overflow-visible opacity-0 transition-opacity duration-300 group-data-[hidden=true]/satellite:opacity-100"
                aria-hidden="true"
              >
                <line stroke="rgb(var(--ink))" strokeWidth={6} />
                <line stroke="rgb(var(--signal))" strokeWidth={2} />
              </svg>
              <div
                data-part="ghost"
                className="pointer-events-none absolute left-1/2 top-1/2 z-[24] -ml-[22px] -mt-3 opacity-0 transition-opacity duration-300 group-data-[hidden=true]/satellite:opacity-100"
              >
                <SatelliteIcon ghost />
              </div>
              <Link
                data-part="label"
                to={to}
                onPointerEnter={hold(true)}
                onPointerLeave={hold(false)}
                onFocus={hold(true)}
                onBlur={hold(false)}
                className="absolute left-1/2 top-1/2 z-30 whitespace-nowrap border border-signal bg-ink px-2 py-1 text-sm font-semibold text-bone before:absolute before:-inset-2 before:content-[''] hover:text-signal focus-visible:z-40"
              >
                {label}
              </Link>
            </div>
          ))}
        </div>
      </div>
      <MotionToggle
        playing={playing}
        onToggle={() => setPlaying((value) => !value)}
        subject="planet animation"
        className="absolute bottom-2 right-2 z-40"
      />
    </div>
  );
};

export default Planet;
