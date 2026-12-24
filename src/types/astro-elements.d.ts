import type { Components } from '@astrouxds/astro-web-components/components';
import type { DetailedHTMLProps, HTMLAttributes } from 'react';

type AstroElement<Props> = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & Partial<Props>;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'rux-clock': AstroElement<Components.RuxClock>;
      'rux-monitoring-icon': AstroElement<Components.RuxMonitoringIcon>;
      'rux-status': AstroElement<Components.RuxStatus>;
      // React 19 binds custom events on custom elements as `on` + event name.
      'rux-slider': AstroElement<Components.RuxSlider> & {
        onruxinput?: (event: CustomEvent) => void;
      };
    }
  }
}
