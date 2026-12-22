interface WhyChooseUsSectionProps {
  settings: {
    heading: string;
    description: string;
    items: Array<{ title: string; description: string }>;
  };
  layoutVariant?: string;
}

/** A dark chapter, like the 3D film above, so the page keeps its rhythm of night and day. */
export function WhyChooseUsSection({ settings, layoutVariant = 'grid' }: WhyChooseUsSectionProps) {
  return (
    <section id="why" className="on-night">
      <div className="wrap band">
        <div className="section-head split">
          <div>
            <p className="eyebrow">Why patients choose us</p>
            <h2>{settings.heading}</h2>
          </div>
          {settings.description && <p className="lead">{settings.description}</p>}
        </div>
        <div className="reasons" data-layout={layoutVariant}>
          {settings.items.map((item, index) => (
            <article key={`${item.title}-${index}`} className="reason">
              <span className="reason-number" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
