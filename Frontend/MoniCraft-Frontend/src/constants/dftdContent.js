export const DFTD_PATH = '/graphic-design/designs-from-the-desk';

const noPicture = { url: '', alt: '' };

// The starting text. Once the page is saved, the saved copy is used instead
export const DFTD_DEFAULTS = {
  published: false,
  cardImage: '',
  title: 'Designs From the Desk',
  summary: 'A co-owned sticker shop I helped run for three years, from the first sketch to the package in the mail.',
  facts: [
    ['Business', 'Designs From the Desk, LLC (co-owned)'],
    ['My role', 'Project Manager and Graphic Designer'],
    ['Years', 'March 2022 to March 2025'],
  ],
  mainImage: noPicture,
  stats: { sales: '278', rating: '4.9', reviews: '99', cities: '166', countries: '3', countryNames: '' },
  reviews: [],
  steps: [
    { name: 'Research', text: 'I looked at Etsy trends and search keywords to decide what to make.', image: '', alt: '' },
    { name: 'Design', text: 'Three designers turned ideas into sticker art.', image: '', alt: '' },
    { name: 'Stock', text: 'Finished designs went into inventory.', image: '', alt: '' },
    { name: 'List', text: 'Each sticker went up in the online shop, using what the research showed.', image: '', alt: '' },
    { name: 'Ship', text: 'Orders were packed, sent and followed up with customers.', image: '', alt: '' },
  ],
  designsIntro: 'Imagery I conceptualized and designed for print, working with two other designers.',
  designs: [],
  handled: [
    ['Project management', 'Kept the work of a three-person design team moving.'],
    ['Graphic design', 'Conceptualized and designed sticker imagery with two other designers.'],
    ['Trend and keyword research', 'Studied Etsy trends and search terms to drive sales.'],
    ['Online shop', 'Managed the Etsy storefront.'],
    ['Inventory and shipping', 'Tracked stock and got orders out the door.'],
    ['Customer care', 'Handled customer messages and questions.'],
  ],
  marketingIntro: 'We promoted the shop on TikTok, Instagram, Facebook and YouTube.',
  channels: { tiktok: [], instagram: [], facebook: [], youtube: [] },
  market: {
    intro: 'We bought a booth at a maker market, set up our tent and sold face to face.',
    photo: noPicture,
    details: '',
    screenshots: [],
  },
};

export const CHANNELS = [
  ['tiktok', 'TikTok'],
  ['instagram', 'Instagram'],
  ['facebook', 'Facebook'],
  ['youtube', 'YouTube'],
];
