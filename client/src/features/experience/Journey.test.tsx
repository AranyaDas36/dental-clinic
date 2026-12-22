import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { PublicServiceItem } from '@/api/public';
import { describeTooth } from './content';
import { Journey } from './Journey';
import { BEAT_LABELS, POSES } from './poses';

const settings = {
  headline: 'Dr. Example — Dentist in Town',
  subtitle: 'Thoughtful dental care.',
  imageMediaId: null,
  primaryCta: { label: 'Request appointment', href: '#appointment' },
};
const rootCanal = {
  id: 'rct',
  name: 'RCT',
  shortDescription: 'Root Canal Treatment',
  priceType: 'fixed',
  price: 7000,
} as PublicServiceItem;

describe('Journey without WebGL', () => {
  it('keeps every section readable and booking reachable', () => {
    const { container } = render(<Journey settings={settings} services={[]} />);

    expect(container.querySelector('canvas')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Dr\. Example/);
    for (const name of ['Enamel', 'Pulp chamber', 'Dental implants', 'Teeth whitening']) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    }
    expect(screen.getByRole('link', { name: 'Request appointment' })).toHaveAttribute(
      'href',
      '#appointment',
    );
  });

  it('explains a chosen concern and links to its treatment', () => {
    render(<Journey settings={settings} services={[]} />);
    const concerns = screen.getByRole('group', { name: 'Common dental problems' });

    fireEvent.click(within(concerns).getByRole('button', { name: 'Missing tooth' }));

    expect(screen.getByRole('link', { name: 'See how a gap can be filled' })).toHaveAttribute(
      'href',
      '#treatment-implants',
    );
  });

  it('only says a treatment is offered when the clinic has published it', () => {
    const onSelectService = vi.fn();
    render(
      <Journey settings={settings} services={[rootCanal]} onSelectService={onSelectService} />,
    );

    expect(screen.getAllByText(/Listed at this clinic/)).toHaveLength(1);
    expect(screen.getByText('₹7,000')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Request this treatment' }));
    expect(onSelectService).toHaveBeenCalledWith(rootCanal);
  });
});

describe('journey data', () => {
  it('names teeth from their dental number', () => {
    expect(describeTooth(46).name).toBe('Lower right first molar');
    expect(describeTooth(21).name).toBe('Upper left central incisor');
  });

  it('labels only stops that exist', () => {
    for (const beat of Object.keys(BEAT_LABELS)) expect(POSES).toHaveProperty(beat);
  });
});
