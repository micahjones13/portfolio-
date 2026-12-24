import { useEffect, useState } from 'react';
import { SKILLS } from '../data/skills';
import { useInView } from '../hooks/useInView';
import { prefersReducedMotion } from '../lib/motion';
import MotionToggle from './MotionToggle';

const ROTATE_MS = 4000;
/** After a click or tap, leave that skill up longer before moving on. */
const HOLD_MS = 12000;

const Skills = () => {
  const [current, setCurrent] = useState({ index: 0, delay: ROTATE_MS });
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [areaRef, inView] = useInView<HTMLDivElement>();

  const rotating = playing && inView && !hovered && !focused;
  const selected = SKILLS[current.index];

  // Restarts on every selection, so rotation always continues from the skill on show.
  useEffect(() => {
    if (!rotating) return;
    const timer = setTimeout(
      () => setCurrent({ index: (current.index + 1) % SKILLS.length, delay: ROTATE_MS }),
      current.delay,
    );
    return () => clearTimeout(timer);
  }, [current, rotating]);

  return (
    <section id="skills" aria-labelledby="skills-heading" className="shell py-16 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 id="skills-heading" className="section-title">
          Tech & Tools
        </h2>
        <MotionToggle playing={playing} onToggle={() => setPlaying((value) => !value)} subject="skill rotation" />
      </div>
      <div
        ref={areaRef}
        onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        // Only keyboard focus pauses: a clicked button keeps focus after the mouse has left.
        onFocus={(event) => setFocused(event.target.matches(':focus-visible'))}
        onBlur={() => setFocused(false)}
        className="mt-6 grid items-stretch gap-4 md:mt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]"
      >
        <div className="sticky top-20 z-10 self-start md:static md:self-stretch">
          {/* Every skill shares one grid cell, so the panel is always as tall as the
              longest description and rotation never shifts the page. */}
          <div aria-hidden="true" className="notch notch-lg grid h-full min-h-44 bg-signal p-5 text-ink md:p-8">
            {SKILLS.map((skill) => (
              <div
                key={skill.name}
                className={`col-start-1 row-start-1 flex flex-col justify-between gap-4 ${
                  skill === selected ? '' : 'invisible'
                }`}
              >
                <p className="display break-words text-3xl md:text-4xl lg:text-5xl">{skill.name}</p>
                <p className="max-w-sm text-lg leading-snug md:text-xl">{skill.description}</p>
              </div>
            ))}
          </div>
          {/* Announce skills the visitor picks, never the automatic changes. */}
          <p className="sr-only" aria-live={rotating ? 'off' : 'polite'}>
            {selected.name}: {selected.description}
          </p>
        </div>
        <ul className="grid grid-cols-3 gap-px border border-line bg-line">
          {SKILLS.map((skill, index) => {
            const isSelected = index === current.index;
            return (
              <li key={skill.name} className="flex">
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setCurrent({ index, delay: HOLD_MS })}
                  onPointerEnter={(event) =>
                    event.pointerType === 'mouse' && setCurrent({ index, delay: ROTATE_MS })
                  }
                  onFocus={() => setCurrent({ index, delay: ROTATE_MS })}
                  className={`min-h-16 w-full px-3 py-3 text-left text-sm font-semibold leading-tight -outline-offset-4 sm:text-base md:px-5 lg:text-lg ${
                    isSelected ? 'bg-fg text-page' : 'bg-page'
                  }`}
                >
                  {skill.name}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default Skills;
