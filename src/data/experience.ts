export interface Engagement {
  id: string;
  name: string;
  role: string;
  summary: string;
  technologies: string[];
}

export interface Position {
  title: string;
  dates: string;
  engagements: Engagement[];
}

export const EXPERIENCE: Position[] = [
  {
    title: 'Full Stack Developer',
    dates: 'May 2022 to present',
    engagements: [
      {
        id: 'forge-c2-phase-2',
        name: 'Forge C2, phase 2',
        role: 'Front-end lead',
        summary:
          'Led front-end development of an Angular dashboard that pulls data from multiple applications into one responsive platform, with live updates, interactive charts and timelines.',
        technologies: ['Angular', 'Signals', 'WebSockets', 'REST', 'ApexCharts', 'Vis Timeline'],
      },
      {
        id: 'forge-c2',
        name: 'Forge C2',
        role: 'Solo developer',
        summary:
          'Built a satellite tracking application on real-time data and ran its delivery pipeline. The client awarded phase 2 on the strength of it.',
        technologies: ['React', 'TypeScript', 'nginx', 'Docker', 'GitLab CI'],
      },
      {
        id: 'r2c2',
        name: 'R2C2',
        role: 'Developer on a team of nine',
        summary:
          'Built a platform made of multiple micro-frontend applications, worked with clients and designers on UX improvements, and was the primary contact for Astro questions.',
        technologies: ['React', 'Module federation', 'Astro UXDS'],
      },
      {
        id: 'astro-lead',
        name: 'Astro UXDS',
        role: 'Lead maintainer',
        summary:
          'Created over 15 components, including the date-time picker and timeline. Resolved over 70 GitHub issues, managed weekly releases, and cut end-to-end test time by 60%.',
        technologies: ['Stencil', 'TypeScript', 'Playwright', 'GitHub Actions'],
      },
    ],
  },
  {
    title: 'Jr. Full Stack Developer',
    dates: 'May 2021 to May 2022',
    engagements: [
      {
        id: 'astro-junior',
        name: 'Astro UXDS',
        role: 'Junior developer',
        summary:
          'Helped migrate the library from Lit to Stencil, created its React wrapper, moved it into a monorepo, and built an NPX command that starts a React project with Astro set up.',
        technologies: ['Lit', 'Stencil', 'React', 'Lerna'],
      },
    ],
  },
];
