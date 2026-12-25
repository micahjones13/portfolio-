import { EXPERIENCE } from '../data/experience';

const Experience = () => (
  <section id="experience" aria-labelledby="experience-heading" className="shell py-16 md:py-24">
    <h2 id="experience-heading" className="section-title">
      Experience
    </h2>
    <p className="mt-5 max-w-[60ch] text-lg text-muted">
      Since 2021 I have worked at Rocket Communications, a design agency, on both its own design system and client contracts.
    </p>
    {EXPERIENCE.map((position) => (
      <div
        key={position.title}
        className="mt-10 grid gap-x-16 border-t-4 border-accent pt-5 md:mt-14 md:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]"
      >
        <div className="mb-6 self-start md:sticky md:top-24">
          <h3 className="text-xl font-bold">{position.title}</h3>
          <p className="text-muted">{position.dates}</p>
        </div>
        <ul>
          {position.engagements.map((item) => (
            <li
              key={item.id}
              id={item.id}
              className="grid gap-x-10 gap-y-3 border-b border-line py-7 first:pt-0 last:border-b-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]"
            >
              <div>
                <h4 className="display text-2xl md:text-3xl">{item.name}</h4>
                <p className="mt-2 text-muted">{item.role}</p>
              </div>
              <div>
                <p className="text-lg leading-relaxed">{item.summary}</p>
                <p className="mt-3 text-sm text-muted">{item.technologies.join(', ')}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    ))}
  </section>
);

export default Experience;
