import { Component, lazy, Suspense } from 'react';
import type { ReactNode } from 'react';
import { ASTRO, GRAFANA, SEAGLASSSOUL } from '../data/projects';
import type { Project } from '../data/projects';
import { useNearViewport } from '../hooks/useNearViewport';
import ExternalLink from './ExternalLink';
import { ExternalIcon, GitHubIcon, NpmIcon } from './Icons';

const AstroDemo = lazy(() => import('./AstroDemo'));

/** The demo is an extra: if its chunk fails to load, drop it and keep the page. */
class DemoBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const ProjectLinks = ({ project }: { project: Project }) => (
  <div className="flex flex-wrap gap-x-6">
    {project.githubUrl && (
      <ExternalLink href={project.githubUrl} className="text-link">
        <GitHubIcon />
        GitHub
      </ExternalLink>
    )}
    {project.liveUrl && (
      <ExternalLink href={project.liveUrl} className="text-link">
        <ExternalIcon />
        {project.liveLabel ?? 'Live Demo'}
      </ExternalLink>
    )}
    {project.npmUrl && (
      <ExternalLink href={project.npmUrl} className="text-link">
        <NpmIcon />
        NPM
      </ExternalLink>
    )}
  </div>
);

const Metric = ({ project, className }: { project: Project; className: string }) =>
  project.metric && (
    <p>
      <span className={`display block ${className}`}>{project.metric.value}</span>
      <span className="mt-2 block text-lg">{project.metric.label}</span>
    </p>
  );

const Projects = () => {
  const [demoRef, isDemoNear] = useNearViewport<HTMLDivElement>();

  return (
    <section id="work" aria-labelledby="work-heading" className="shell py-16 md:py-24">
      <h2 id="work-heading" className="section-title">
        Projects
      </h2>
      <p className="mt-5 max-w-[60ch] text-lg text-muted">
        These are a few projects I can share publicly. Much of my other work can't be shown here due to clearance and/or proprietary constraints — happy to discuss what I'm able to in conversation.
      </p>

      <article id={ASTRO.id} className="on-dark notch notch-lg mt-10 bg-[#151B16] text-bone md:mt-14">
        <div className="grid gap-8 p-5 pt-8 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:p-10">
          <div className="max-w-2xl">
            <h3 className="display text-4xl md:text-6xl">{ASTRO.title}</h3>
            <p className="mt-5 text-lg leading-relaxed">
              {ASTRO.description} I was its lead maintainer for years, and I created the React and Angular wrappers.
            </p>
            <p className="mt-3 text-sm opacity-75">{ASTRO.technologies.join(', ')}</p>
            <div className="mt-4">
              <ProjectLinks project={ASTRO} />
            </div>
          </div>
          <div className="text-signal md:justify-self-end md:text-right">
            <Metric project={ASTRO} className="text-6xl md:text-8xl" />
          </div>
        </div>
        {/* Heights match the loaded demo, so links to sections below it land correctly. */}
        <div
          ref={demoRef}
          className="min-h-[58rem] min-[420px]:min-h-[56.25rem] sm:min-h-[54.75rem] md:min-h-[31.25rem]"
        >
          {isDemoNear && (
            <DemoBoundary>
              <Suspense fallback={<p className="p-5 md:p-10">Loading live components…</p>}>
                <AstroDemo />
              </Suspense>
            </DemoBoundary>
          )}
        </div>
      </article>

      <article
        id={GRAFANA.id}
        className="on-dark notch notch-lg mt-4 grid items-end gap-10 bg-violet p-5 pt-8 text-white md:grid-cols-2 md:p-10"
      >
        <Metric project={GRAFANA} className="text-7xl text-signal lg:text-9xl" />
        <div>
          <h3 className="display text-2xl md:text-3xl">{GRAFANA.title}</h3>
          <p className="mt-4 max-w-lg text-lg">{GRAFANA.description}</p>
          <p className="mt-3 text-sm">{GRAFANA.technologies.join(', ')}</p>
          <div className="mt-4">
            <ProjectLinks project={GRAFANA} />
          </div>
        </div>
      </article>

      <article
        id={SEAGLASSSOUL.id}
        className="notch notch-lg mt-4 grid bg-raised md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]"
      >
        <div className="flex flex-col justify-end p-5 pt-8 md:p-10">
          <h3 className="display text-3xl md:text-4xl">{SEAGLASSSOUL.title}</h3>
          <p className="mt-4 text-lg">{SEAGLASSSOUL.description}</p>
          <p className="mt-3 text-sm text-muted">{SEAGLASSSOUL.technologies.join(', ')}</p>
          <div className="mt-4">
            <ProjectLinks project={SEAGLASSSOUL} />
          </div>
        </div>
        {SEAGLASSSOUL.image && (
          <img
            {...SEAGLASSSOUL.image}
            width={1600}
            height={1000}
            loading="lazy"
            className="h-full w-full object-cover object-left-top"
          />
        )}
      </article>
    </section>
  );
};

export default Projects;
