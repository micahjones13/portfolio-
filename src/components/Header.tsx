import { Link } from 'react-router-dom';
import { LINKS } from '../data/links';
import ExternalLink from './ExternalLink';
import { GitHubIcon, LinkedInIcon } from './Icons';
import ThemeToggle from './ThemeToggle';

const SECTIONS = [
  { label: 'Work', to: '/#work' },
  { label: 'Experience', to: '/#experience' },
  { label: 'Skills', to: '/#skills' },
  { label: 'About', to: '/#about' },
];

const navLink = 'inline-flex min-h-11 items-center font-medium hover:text-signal';

const Header = () => (
  <header className="sticky top-0 z-50 bg-ink text-bone">
    <div className="shell flex h-16 items-center justify-between gap-4">
      <Link to="/" className="display text-lg hover:text-signal" aria-label="Micah Jones, home">
        Micah Jones
      </Link>
      <div className="flex items-center gap-4 md:gap-7">
        <nav className="flex items-center gap-4 md:gap-7" aria-label="Main navigation">
          {SECTIONS.map(({ label, to }) => (
            <Link key={to} to={to} className={`${navLink} max-lg:hidden`}>
              {label}
            </Link>
          ))}
          <Link to="/blog" className={navLink}>
            Blog
          </Link>
          <ExternalLink href={LINKS.resume} className={navLink}>
            Resume
          </ExternalLink>
        </nav>
        <div className="-mr-3 flex items-center">
          <ExternalLink href={LINKS.github} className="grid size-11 place-items-center hover:text-signal max-sm:hidden">
            <GitHubIcon />
            <span className="sr-only">GitHub profile</span>
          </ExternalLink>
          <ExternalLink href={LINKS.linkedin} className="grid size-11 place-items-center hover:text-signal max-sm:hidden">
            <LinkedInIcon />
            <span className="sr-only">LinkedIn profile</span>
          </ExternalLink>
          <ThemeToggle />
        </div>
      </div>
    </div>
  </header>
);

export default Header;
