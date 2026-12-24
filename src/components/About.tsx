const About = () => (
  <section id="about" aria-labelledby="about-heading" className="shell py-16 md:py-24">
    <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-16">
      <h2 id="about-heading" className="section-title">
        About me
      </h2>
      <div className="max-w-[65ch] space-y-6 text-lg leading-relaxed">
        <p>
          I'm a full stack web developer with a passion for frontend work. With 5+ years of development experience,
          I've spent the last 4 years specializing in Design Systems, React, TypeScript, and Web Components and the last year working with modern Angular. My expertise
          in component architecture and modern web technologies is complemented by my adaptability and enthusiasm for
          learning. I thrive in dynamic environments and have a proven track record of quickly mastering new technologies
          to deliver exceptional solutions.
        </p>
        <p>
          My main hobbies are playing with my daughters, exasperating my wife, playing video games, and reading fantasy novels. I love growing things
          and have recently gotten into gardening, but still can't get a bell pepper to grow. I hate sprinklers. I currently live in American Fork, Utah.
        </p>
        <p className="notch bg-signal px-5 py-4 text-ink">
          <b>Current Status:</b> Battlefield 6 & The Realm of the Elderlings Series
        </p>
      </div>
    </div>
  </section>
);

export default About;
