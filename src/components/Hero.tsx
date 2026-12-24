import { Link } from 'react-router-dom';
import { LINKS } from '../data/links';
import DitherEdge from './DitherEdge';
import ExternalLink from './ExternalLink';
import { DownloadIcon } from './Icons';
import Planet from './Planet';

const Hero = () => (
  <section aria-labelledby="hero-heading" className="overflow-x-clip">
    <div className="bg-signal text-ink">
      <div className="shell grid items-center gap-y-4 pt-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:pt-4">
        <div className="relative z-10">
          <h1 id="hero-heading" className="display text-[clamp(4rem,9.6vw,8.75rem)] !leading-[0.84]">
            Micah
            <br />
            Jones
          </h1>
          <p className="mt-6 max-w-md text-xl font-medium leading-snug md:mt-9 md:text-2xl">
            Full-Stack Developer focused on the front end. I build design systems, web components, and the
            interfaces that depend on them.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <ExternalLink href={LINKS.resume} className="btn bg-ink text-bone hover:text-signal">
              <DownloadIcon />
              View resume
            </ExternalLink>
            <Link to="/#work" className="text-link !decoration-ink">
              See my work
            </Link>
          </div>
        </div>
        <div className="-mx-2 md:mx-0">
          <Planet />
        </div>
      </div>
    </div>
    <DitherEdge />
  </section>
);

export default Hero;
