import type { AnchorHTMLAttributes } from 'react';

/** Opens in a new tab and says so to screen readers. */
const ExternalLink = ({ children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) => (
  <a {...props} target="_blank" rel="noopener noreferrer">
    {children}
    <span className="sr-only"> (opens in new tab)</span>
  </a>
);

export default ExternalLink;
