import { useEffect } from 'react';
import { Link } from 'react-router-dom';

interface PolicyPageProps {
  title: string;
  intro: string;
  sections: Array<{ heading: string; body: string }>;
}

function PolicyPage({ title, intro, sections }: PolicyPageProps) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${title} | Dental clinic`;
    window.scrollTo(0, 0);
    return () => {
      document.title = previousTitle;
    };
  }, [title]);

  return (
    <main id="main-content" className="ink-panel min-h-screen py-14 md:py-20">
      <div className="container-page max-w-3xl">
        <Link to="/" className="text-sm font-semibold text-white/80 transition hover:text-white">
          ← Back to the clinic website
        </Link>
        <h1 className="mt-6 text-4xl tracking-tight !text-white md:text-6xl">{title}</h1>
        <p className="mt-4 text-lg text-white/75">{intro}</p>
        <div className="mt-10 space-y-8 rounded-3xl bg-[var(--color-surface)] p-7 shadow-2xl md:p-10">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl">{section.heading}</h2>
              <p className="mt-2 text-[var(--color-muted-text)]">{section.body}</p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}

export function PrivacyPage() {
  return (
    <PolicyPage
      title="Privacy"
      intro="What this website collects, and what it is used for."
      sections={[
        {
          heading: 'Appointment requests',
          body: 'When you request an appointment we store the name and phone number you enter, plus any email address, treatment, preferred date and time, or note you choose to add. The clinic uses these details to contact you about your request.',
        },
        {
          heading: 'Reviews',
          body: 'When you leave a review we store the display name, rating, and comment you enter. The clinic reads each review before it appears publicly. Please do not include private medical details in a review.',
        },
        {
          heading: 'Services this site relies on',
          body: 'The site uses hosting, database, image delivery, font, map, and visitor analytics providers. Your browser contacts some of them, including Google for fonts and the map, when you use the site.',
        },
        {
          heading: 'Questions about your details',
          body: 'To ask about, correct, or remove details you have sent us, please contact the clinic using the phone number on the home page.',
        },
      ]}
    />
  );
}

export function TermsPage() {
  return (
    <PolicyPage
      title="Terms"
      intro="A few things to know when using this website."
      sections={[
        {
          heading: 'Appointment requests are not confirmed bookings',
          body: 'Sending the form asks the clinic for an appointment. Your visit is only booked once the clinic contacts you and confirms a time.',
        },
        {
          heading: 'Treatment and prices',
          body: 'Prices shown are for information. The dentist will discuss suitable treatment and its cost with you at the clinic.',
        },
        {
          heading: 'Not medical advice',
          body: 'The information on this website is general and does not replace an examination. For a dental emergency, call the clinic or your nearest hospital instead of using the form.',
        },
        {
          heading: 'Reviews',
          body: 'Reviews are checked before publication, and the clinic may choose not to publish a review.',
        },
      ]}
    />
  );
}
