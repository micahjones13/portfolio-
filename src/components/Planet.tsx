import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { prefersReducedMotion } from '../lib/motion';
import { createPlanet } from '../lib/planet';
import MotionToggle from './MotionToggle';

const CELL = 4; // CSS pixels per dither cell
const PLANET_FRACTION = 0.74; // planet diameter relative to the stage
const PLANET_FPS = 24;
const IDLE_SPIN = 0.09; // radians per second

const INK: [number, number, number] = [11, 15, 12];
const SIGNAL: [number, number, number] = [168, 250, 30];

/** Orbits are ellipses in a -50..50 space centred on the planet. */
const SATELLITES = [
  { label: 'Astro UXDS', to: '/#astro', rx: 46, ry: 13, tilt: -24, period: 70, phase: 0.6 },
  { label: 'Grafana plugin', to: '/#grafana', rx: 43, ry: 19, tilt: 28, period: 90, phase: 2.5 },
  { label: 'Forge C2', to: '/#forge-c2', rx: 41, ry: 7, tilt: 4, period: 55, phase: 1.2 },
];

const orbitPoint = (satellite: (typeof SATELLITES)[number], seconds: number) => {
  const angle = satellite.phase + (seconds / satellite.period) * Math.PI * 2;
  const tilt = (satellite.tilt * Math.PI) / 180;
  const x = Math.cos(angle) * satellite.rx;
  const y = Math.sin(angle) * satellite.ry;
  return {
    x: x * Math.cos(tilt) - y * Math.sin(tilt),
    y: x * Math.sin(tilt) + y * Math.cos(tilt),
    inFront: Math.sin(angle) > 0,
  };
};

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
  const satelliteRefs = useRef<(HTMLAnchorElement | null)[]>([]);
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

    const placeSatellites = () => {
      SATELLITES.forEach((satellite, i) => {
        const element = satelliteRefs.current[i];
        if (!element) return;
        const { x, y, inFront } = orbitPoint(satellite, state.seconds);
        const toPx = stageSize / 100;
        element.style.transform = `translate(${x * toPx}px, ${y * toPx}px)`;
        element.style.zIndex = inFront ? '30' : '5';
        // Labels sit on the planet side of the satellite so they never leave the stage.
        element.dataset.side = x > 0 ? 'left' : 'right';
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
        placeSatellites();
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
      const size = Math.max(1, Math.round((stageSize * PLANET_FRACTION) / CELL));
      if (canvas.width !== size || !draw) {
        canvas.width = canvas.height = size;
        draw = createPlanet(ctx, size, INK, SIGNAL);
        draw(state.rotation);
      }
      placeSatellites();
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
          style={{ width: `${PLANET_FRACTION * 100}%`, imageRendering: 'pixelated' }}
          role="img"
          aria-label="A slowly rotating planet drawn in dithered pixels"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={release}
          onPointerCancel={release}
        />
        <Orbits half="front" />
        {SATELLITES.map((satellite, i) => (
          <Link
            key={satellite.label}
            ref={(element) => {
              satelliteRefs.current[i] = element;
            }}
            to={satellite.to}
            onPointerEnter={hold(true)}
            onPointerLeave={hold(false)}
            onFocus={hold(true)}
            onBlur={hold(false)}
            className="group absolute left-1/2 top-1/2 -ml-[22px] -mt-[22px] flex h-11 items-center focus-visible:!z-40"
          >
            <svg width="44" height="24" viewBox="0 0 44 24" aria-hidden="true" className="shrink-0 overflow-visible">
              <path d="M-2 3h48v18H-2z" fill="rgb(var(--signal))" />
              <path d="M0 5h14v14H0zM30 5h14v14H30zM14 10h16v4H14z" fill="rgb(var(--ink))" />
              <path d="M16 3h12v18H16z" fill="rgb(var(--bone))" stroke="rgb(var(--ink))" strokeWidth="2" />
              <path d="M4.5 5v14M9.5 5v14M34.5 5v14M39.5 5v14" stroke="rgb(var(--signal))" />
            </svg>
            <span className="absolute left-full ml-1 whitespace-nowrap border border-signal bg-ink px-2 py-1 text-sm font-semibold text-bone group-hover:text-signal group-data-[side=left]:left-auto group-data-[side=left]:right-full group-data-[side=left]:mr-1">
              {satellite.label}
            </span>
          </Link>
        ))}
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
