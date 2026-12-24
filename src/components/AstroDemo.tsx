import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ASTRO_SCOPE } from '../lib/astro';

type Status = 'off' | 'standby' | 'normal' | 'caution' | 'serious' | 'critical';

const statusFor = (load: number): Status => {
  if (load === 0) return 'off';
  if (load < 20) return 'standby';
  if (load < 60) return 'normal';
  if (load < 75) return 'caution';
  if (load < 90) return 'serious';
  return 'critical';
};

const SNIPPETS = {
  HTML: (load: number, status: Status) => `<rux-status status="${status}"></rux-status>
<rux-slider label="Antenna load" value="${load}"></rux-slider>

<script type="module">
  const status = document.querySelector('rux-status');
  const slider = document.querySelector('rux-slider');

  slider.addEventListener('ruxinput', () => {
    status.status = statusFor(slider.value);
  });
</script>`,
  React: (load: number) => `import { useState } from 'react';
import { RuxSlider, RuxStatus } from '@astrouxds/react';

export const AntennaLoad = () => {
  const [load, setLoad] = useState(${load});

  return (
    <>
      <RuxStatus status={statusFor(load)} />
      <RuxSlider
        label="Antenna load"
        value={load}
        onRuxinput={(e) => setLoad(e.target.value)}
      />
    </>
  );
};`,
  Angular: (load: number) => `import { Component, computed, signal } from '@angular/core';
import { RuxSlider, RuxStatus } from '@astrouxds/angular';

@Component({
  selector: 'antenna-load',
  imports: [RuxSlider, RuxStatus],
  template: \`
    <rux-status [status]="status()" />
    <rux-slider
      #slider
      label="Antenna load"
      [value]="load()"
      (ruxinput)="load.set(slider.value)"
    />
  \`,
})
export class AntennaLoad {
  load = signal(${load});
  status = computed(() => statusFor(this.load()));
}`,
};

type Framework = keyof typeof SNIPPETS;
const FRAMEWORKS = Object.keys(SNIPPETS) as Framework[];

const AstroDemo = () => {
  const [load, setLoad] = useState(42);
  const [framework, setFramework] = useState<Framework>('React');
  const status = statusFor(load);

  const onTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const index = (FRAMEWORKS.indexOf(framework) + step + FRAMEWORKS.length) % FRAMEWORKS.length;
    setFramework(FRAMEWORKS[index]);
    event.currentTarget.querySelectorAll('button')[index].focus();
  };

  return (
    <div className="grid border-t border-bone/20 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <div className="p-5 pt-8 md:p-10">
        <h4 className="text-xl font-bold">Try it: these are the real components</h4>
        <p className="mt-2 opacity-75">Loaded from npm and running in this page. Drag the slider.</p>
        <div className={`${ASTRO_SCOPE} mt-8 space-y-8`}>
          <rux-clock small />
          <div className="flex items-center gap-6">
            <rux-monitoring-icon icon="antenna" label="Antenna" sublabel={`${load}%`} status={status} />
            <p className="flex items-center gap-2 text-lg">
              <rux-status status={status} />
              <span className="capitalize">{status}</span>
            </p>
          </div>
          <rux-slider
            label="Antenna load"
            value={load}
            onruxinput={(event) => setLoad(Number((event.target as HTMLInputElement).value))}
          />
        </div>
      </div>
      <div className="flex min-w-0 flex-col bg-ink">
        <div role="tablist" aria-label="Framework" className="flex" onKeyDown={onTabKey}>
          {FRAMEWORKS.map((name) => {
            const isActive = name === framework;
            return (
              <button
                key={name}
                type="button"
                role="tab"
                id={`tab-${name}`}
                aria-selected={isActive}
                aria-controls="astro-code"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setFramework(name)}
                className={`min-h-12 px-5 font-semibold -outline-offset-4 ${
                  isActive ? 'bg-signal text-ink' : 'hover:text-signal'
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>
        <pre
          id="astro-code"
          role="tabpanel"
          aria-labelledby={`tab-${framework}`}
          tabIndex={0}
          className="min-h-[27rem] flex-1 overflow-x-auto p-5 text-sm leading-relaxed -outline-offset-4 md:p-8"
        >
          <code>{SNIPPETS[framework](load, status)}</code>
        </pre>
      </div>
    </div>
  );
};

export default AstroDemo;
