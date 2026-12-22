/** Words and choices for the anatomy journey. Educational only: have the dentist review changes. */

export const PARTS = {
  enamel: {
    name: 'Enamel',
    line: 'The protective outer layer.',
    detail:
      'The hardest tissue in the body, and it has no living cells. Once it is worn or decayed away, it cannot grow back.',
  },
  dentin: {
    name: 'Dentin',
    line: 'The living bulk of the tooth.',
    detail:
      'Softer than enamel and crossed by microscopic channels. When it is exposed, hot, cold and sweet things can be felt.',
  },
  pulp: {
    name: 'Pulp chamber',
    line: 'The soft centre.',
    detail:
      'A small space inside the crown that holds soft tissue, nerve fibres and blood vessels. Deep decay can reach it.',
  },
  canals: {
    name: 'Root canals',
    line: 'Narrow passages through each root.',
    detail:
      'They carry the pulp down to the root tip. This lower molar has three; the number differs from tooth to tooth.',
  },
  cementum: {
    name: 'Cementum',
    line: 'The covering of the root.',
    detail:
      'A thin, bone-like layer. Tiny fibres run from it into the jawbone and hold the tooth in place.',
  },
  root: {
    name: 'Dental root',
    line: 'The part below the gum.',
    detail:
      'Roughly two thirds of the tooth sits out of sight in the jaw. A lower molar usually has two roots.',
  },
  nerve: {
    name: 'Nerve and blood vessels',
    line: 'The supply line.',
    detail:
      'Nerve fibres (yellow), an artery (red) and a vein (blue) enter through a small opening at each root tip.',
  },
} as const;

export type PartId = keyof typeof PARTS;
/** The root is a region rather than a separate piece, so it is labelled but not listed. */
export const EXPLORABLE_PARTS: PartId[] = [
  'enamel',
  'dentin',
  'pulp',
  'canals',
  'cementum',
  'nerve',
];

export const ANATOMY_BEATS = [
  {
    id: 'whole',
    title: 'It looks like one solid thing',
    text: 'This is a lower first molar, a tooth that does much of your chewing. From the outside, you see only its shell.',
  },
  {
    id: 'enamel',
    part: 'enamel',
    title: 'Enamel',
    text: `${PARTS.enamel.line} ${PARTS.enamel.detail}`,
  },
  {
    id: 'dentin',
    part: 'dentin',
    title: 'Dentin',
    text: `${PARTS.dentin.line} ${PARTS.dentin.detail}`,
  },
  {
    id: 'pulp',
    part: 'pulp',
    title: 'Pulp chamber',
    text: `${PARTS.pulp.line} ${PARTS.pulp.detail}`,
  },
  {
    id: 'canals',
    part: 'canals',
    title: 'Root canals',
    text: `${PARTS.canals.line} ${PARTS.canals.detail}`,
  },
  {
    id: 'exploded',
    title: 'Every layer has a job',
    text: 'Protection, support, feeling and grip. Trouble in one layer tends to travel to the next, which is why small problems are easier to treat early.',
  },
] as const;

export const CONCERNS = {
  decay: {
    name: 'Tooth decay',
    tooth: 'Lower left first molar',
    text: 'Acids from plaque bacteria soften the enamel until a cavity forms. It often starts in the grooves, where a brush struggles to reach.',
    treatment: 'root-canal',
    link: 'See what happens if decay goes deep',
  },
  missing: {
    name: 'Missing tooth',
    tooth: 'Upper left first premolar',
    text: 'Neighbouring teeth can slowly lean into a gap, and the bone beneath it can shrink. There is usually more than one way to fill it.',
    treatment: 'implants',
    link: 'See how a gap can be filled',
  },
  misaligned: {
    name: 'Crowded teeth',
    tooth: 'Upper front teeth',
    text: 'Overlapping teeth are harder to clean well. Gentle, steady pressure can move them into line at many ages.',
    treatment: 'braces',
    link: 'See how braces work',
  },
  damaged: {
    name: 'Chipped tooth',
    tooth: 'Upper right front tooth',
    text: 'A small chip may only need smoothing or a filling. A larger break may need a crown to protect what is left.',
    treatment: 'crowns',
    link: 'See how a crown fits',
  },
  wisdom: {
    name: 'Wisdom tooth',
    tooth: 'Lower right third molar',
    text: 'The last teeth to arrive, usually in the late teens or twenties. Without enough room they can lean or stay partly under the gum.',
    treatment: 'general',
    link: 'See everyday dentistry',
  },
  implant: {
    name: 'Implant site',
    tooth: 'Lower left second premolar',
    text: 'Where a root is gone, a titanium post can stand in for it. The dentist first checks that there is enough healthy bone.',
    treatment: 'implants',
    link: 'See inside an implant',
  },
} as const;

export type ConcernId = keyof typeof CONCERNS;
export const CONCERN_IDS = Object.keys(CONCERNS) as ConcernId[];

export type TreatmentId = 'implants' | 'crowns' | 'root-canal' | 'braces' | 'whitening';

interface TreatmentStory {
  id: TreatmentId;
  title: string;
  text: string;
  /** Matches services the clinic has actually published. */
  match: RegExp;
  steps?: Array<{ name: string; text: string }>;
  slider?: { label: string; from: string; to: string };
}

export const TREATMENTS: TreatmentStory[] = [
  {
    id: 'implants',
    title: 'Dental implants',
    text: 'A new root first, then a new tooth. This is a section through the lower jaw, with the gum and bone cut away.',
    match: /implant/i,
    steps: [
      {
        name: 'Post',
        text: 'A titanium post takes the place of the root. Bone heals around it over several months.',
      },
      { name: 'Connector', text: 'A small connector is fixed to the post, just above the gum.' },
      { name: 'Crown', text: 'A crown shaped to match its neighbours completes the tooth.' },
    ],
  },
  {
    id: 'crowns',
    title: 'Dental crowns',
    text: 'When a tooth is too weak for a filling but its root is sound, a crown can cover and protect it.',
    match: /crown|bridge/i,
    steps: [
      { name: 'Prepare', text: 'The damaged outer layer is shaped back to a firm core.' },
      { name: 'Fit', text: 'A crown made to measure is checked against the bite.' },
      { name: 'Seal', text: 'It is cemented in place and works like a natural tooth.' },
    ],
  },
  {
    id: 'root-canal',
    title: 'Root canal treatment',
    text: 'When decay reaches the pulp, the inside can be cleaned and sealed so that the tooth itself can often stay.',
    match: /root canal|\brct\b/i,
    steps: [
      {
        name: 'Infected',
        text: 'Bacteria reach the pulp. It can ache, react to heat, or give no sign at all.',
      },
      {
        name: 'Clean',
        text: 'With the tooth numbed, the pulp is removed and each canal is cleaned and shaped.',
      },
      { name: 'Fill', text: 'A rubber-like material fills the canals to keep bacteria out.' },
      { name: 'Restore', text: 'The opening is closed, often with a crown on back teeth.' },
    ],
  },
  {
    id: 'braces',
    title: 'Braces and aligners',
    text: 'Brackets hold a springy wire. As the wire returns to its shape, it draws each tooth along. Clear aligners use the same idea.',
    match: /brace|align|orthodon/i,
    slider: { label: 'Move the teeth into line', from: 'Crowded', to: 'In line' },
  },
  {
    id: 'whitening',
    title: 'Teeth whitening',
    text: 'Whitening gel lifts stains from within the enamel. It does not change the colour of crowns or fillings, and a check-up comes first.',
    match: /whiten|bleach/i,
    slider: { label: 'Change the shade', from: 'Stained', to: 'Lighter' },
  },
];

export const MORE_TREATMENTS = [
  {
    id: 'cosmetic',
    title: 'Cosmetic dentistry',
    text: 'Reshaping, bonding and veneers for chips, gaps and worn edges, planned around the teeth you already have.',
    match: /cosmetic|veneer|bonding/i,
  },
  {
    id: 'general',
    title: 'General dentistry',
    text: 'Check-ups, cleaning, fillings and extractions, including wisdom teeth. The visits that keep the rest of this page unnecessary.',
    match: /filling|scaling|cleaning|extraction|check-?up|general dentistry/i,
  },
  {
    id: 'children',
    title: 'Children’s dentistry',
    text: 'Milk teeth hold the space for adult ones. First visits are short, gentle, and mostly about getting comfortable.',
    match: /child|p(a)?ediatric|kids/i,
  },
];

const POSITIONS = [
  'central incisor',
  'lateral incisor',
  'canine',
  'first premolar',
  'second premolar',
  'first molar',
  'second molar',
  'third molar (wisdom tooth)',
];
const JOBS = [
  'cuts food',
  'cuts food',
  'grips and tears',
  'crushes food',
  'crushes food',
  'grinds food',
  'grinds food',
  'may not have room to come through',
];

/** Everyday name for a tooth in the two-digit (FDI) numbering dentists use. */
export function describeTooth(number: number): { name: string; job: string } {
  const quadrant = Math.floor(number / 10);
  const place = (number % 10) - 1;
  const side = quadrant === 1 || quadrant === 4 ? 'right' : 'left';
  return {
    name: `${quadrant < 3 ? 'Upper' : 'Lower'} ${side} ${POSITIONS[place]}`,
    job: JOBS[place] ?? '',
  };
}
