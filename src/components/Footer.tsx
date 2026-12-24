import { LINKS } from '../data/links';
import DitherEdge from './DitherEdge';
import ExternalLink from './ExternalLink';
import { DownloadIcon, GitHubIcon, LinkedInIcon, MailIcon } from './Icons';

const Footer = () => (
  <footer className="mt-16">
    <DitherEdge flip />
    <div className="bg-signal pb-8 pt-10 text-ink md:pt-16">
      <div className="shell">
        <h2 className="display text-5xl md:text-8xl">Let's talk.</h2>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 md:mt-12">
          <a href={LINKS.email} className="btn bg-ink text-bone hover:text-signal">
            <MailIcon />
            {LINKS.email.replace('mailto:', '')}
          </a>
          <ExternalLink href={LINKS.linkedin} className="text-link !decoration-ink">
            <LinkedInIcon />
            LinkedIn
          </ExternalLink>
          <ExternalLink href={LINKS.resume} className="text-link !decoration-ink">
            <DownloadIcon />
            Resume
          </ExternalLink>
          <ExternalLink href={LINKS.github} className="text-link !decoration-ink">
            <GitHubIcon />
            GitHub
          </ExternalLink>
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-x-8 text-sm">
          <p>© {new Date().getFullYear()} Micah Jones. All rights reserved.</p>
          <ExternalLink href={LINKS.source} className="text-link !decoration-ink">
            Source code for this site
          </ExternalLink>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
