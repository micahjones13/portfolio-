export interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  metric?: { value: string; label: string };
  githubUrl: string;
  liveUrl?: string;
  npmUrl?: string;
}

export const ASTRO: Project = {
  id: 'astro',
  title: 'Astro UXDS',
  description: 'A web component library that brings the Astro design system into your project.',
  technologies: ['Stencil', 'CSS', 'HTML', 'JSX', 'TypeScript', 'Storybook', 'Playwright'],
  metric: { value: '4k+', label: 'weekly downloads on npm' },
  githubUrl: 'https://github.com/RocketCommunicationsInc/astro',
  liveUrl: 'https://astro-components.netlify.app/?path=/docs/astro-uxds-start-here--docs',
  npmUrl: 'https://www.npmjs.com/package/@astrouxds/astro-web-components',
};

export const GRAFANA: Project = {
  id: 'grafana',
  title: 'Astro UXDS Grafana Plugin',
  description: 'A community Grafana plugin that brings the Astro design system into your dashboard.',
  technologies: ['React', 'Grafana', 'TypeScript', 'CSS'],
  metric: { value: '800K+', label: 'downloads' },
  githubUrl: 'https://github.com/RocketCommunicationsInc/grafana-theme/blob/main/src/Clock.tsx',
  liveUrl: 'https://grafana.com/grafana/plugins/rocketcom-astrotheme-panel/',
};
