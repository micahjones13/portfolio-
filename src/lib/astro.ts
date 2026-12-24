import astroCss from '@astrouxds/astro-web-components/dist/astro-web-components/astro-web-components.css?inline';
import { defineCustomElement as defineClock } from '@astrouxds/astro-web-components/components/rux-clock.js';
import { defineCustomElement as defineMonitoringIcon } from '@astrouxds/astro-web-components/components/rux-monitoring-icon.js';
import { defineCustomElement as defineSlider } from '@astrouxds/astro-web-components/components/rux-slider.js';
import { defineCustomElement as defineStatus } from '@astrouxds/astro-web-components/components/rux-status.js';

export const ASTRO_SCOPE = 'astro-scope';

/**
 * Astro's stylesheet also resets body, links and scrollbars, which would
 * restyle this whole site. Keep only its design tokens (the :root rules) and
 * re-home them on one class; they reach the components through inheritance.
 */
const scopeTokens = (css: string) => {
  const source = new CSSStyleSheet();
  source.replaceSync(css);
  const tokens = [...source.cssRules]
    .filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule && /:root/.test(rule.selectorText))
    .map((rule) => `.${ASTRO_SCOPE}{${rule.style.cssText}}`);

  const scoped = new CSSStyleSheet();
  scoped.replaceSync(tokens.join('\n'));
  return scoped;
};

document.adoptedStyleSheets = [...document.adoptedStyleSheets, scopeTokens(astroCss)];
[defineClock, defineMonitoringIcon, defineSlider, defineStatus].forEach((define) => define());
