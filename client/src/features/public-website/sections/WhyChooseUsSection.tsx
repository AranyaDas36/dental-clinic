interface WhyChooseUsSectionProps {
  settings: {
    heading: string;
    description: string;
    items: Array<{ title: string; description: string }>;
  };
  layoutVariant?: string;
}

export function WhyChooseUsSection({ settings, layoutVariant = 'grid' }: WhyChooseUsSectionProps) {
  return (
    <section>
      <div className="wrap band">
        <div className="section-head split">
          <h2>{settings.heading}</h2>
          {settings.description && <p className="lead">{settings.description}</p>}
        </div>
        <div className="reasons" data-layout={layoutVariant}>
          {settings.items.map((item, index) => (
            <article key={`${item.title}-${index}`} className="reason">
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
