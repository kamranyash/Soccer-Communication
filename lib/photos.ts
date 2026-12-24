/** Every photo on the site. Files are in public/photos, made at the widths listed here. */
type License = 'CC0' | 'Public domain' | 'CC BY 4.0' | 'CC BY-SA 4.0' | 'Burst';

export type Photo = {
  alt: string;
  by: string;
  license: License;
  source: string;
  widths: [number, number];
};

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
const burst = (slug: string) => `https://burst.shopify.com/photos/${slug}`;

export const LICENSE_URLS: Record<License, string> = {
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0/',
  'Public domain': 'https://creativecommons.org/publicdomain/mark/1.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  Burst: 'https://burst.shopify.com/licenses/shopify-some-rights-reserved',
};

export const PHOTOS = {
  hero: {
    alt: 'A soccer team training at night under one floodlight',
    by: 'Abigail Keenan',
    license: 'CC0',
    source: commons('Soccer_at_night_(Unsplash).jpg'),
    widths: [1400, 2400],
  },
  goal: {
    alt: 'An empty goal on a turf field in front of trees',
    by: 'Burst',
    license: 'Burst',
    source: burst('empty-soccer-net-in-front-of-forrest-low-angle'),
    widths: [1200, 2000],
  },
  lineup: {
    alt: 'A full-size soccer field from above at night, with the lights on',
    by: 'Matthew Henry',
    license: 'Burst',
    source: burst('playing-soccer-at-night'),
    widths: [1000, 1800],
  },
  'los-angeles': {
    alt: 'Downtown Los Angeles with snow on Mount Baldy behind it',
    by: 'Alek Leckszas',
    license: 'CC BY-SA 4.0',
    source: commons('Los_Angeles_with_Mount_Baldy.jpg'),
    widths: [800, 1600],
  },
  'orange-county': {
    alt: 'The coast at Laguna Beach from the air',
    by: 'Don Ramey Logan',
    license: 'CC BY 4.0',
    source: commons('North_Laguna_Aerial_photo_by_Don_Ramey_Logan.jpg'),
    widths: [800, 1600],
  },
  'inland-empire': {
    alt: 'Homes below snow-topped mountains, seen from Mount Rubidoux in Riverside',
    by: 'Sam Boulton Sr.',
    license: 'Public domain',
    source: commons('Mt_Rubidoux.JPG'),
    widths: [800, 1600],
  },
  'san-diego': {
    alt: 'The Coronado Bridge from San Diego Bay',
    by: 'Mds08011',
    license: 'CC0',
    source: commons('Coronado_bridge_San_Diego.jpg'),
    widths: [800, 1600],
  },
  'ventura-central-coast': {
    alt: 'Santa Barbara harbor from the air, with the mountains behind the city',
    by: 'Carol M. Highsmith',
    license: 'Public domain',
    source: commons('Aerial_view_of_the_harbor_in_Santa_Barbara,_California_LCCN2013631277.tif'),
    widths: [800, 1600],
  },
  corner: {
    alt: 'The corner arc of a turf field, with a goal in the distance',
    by: 'Matthew Henry',
    license: 'Burst',
    source: burst('corner-kick-position-for-soccer-field'),
    widths: [800, 1600],
  },
  cleats: {
    alt: 'Worn cleats and a ball on turf',
    by: 'Sarah Pflug',
    license: 'Burst',
    source: burst('soccer-cleats-and-ball'),
    widths: [800, 1600],
  },
  sit: {
    alt: 'A player sitting at the corner of a field with a ball, seen from behind',
    by: 'Sarah Pflug',
    license: 'Burst',
    source: burst('soccer-player-sits-at-field-corner'),
    widths: [800, 1600],
  },
  drone: {
    alt: 'One end of a soccer field from above',
    by: 'Matthew Henry',
    license: 'Burst',
    source: burst('soccer-field-goal-drone'),
    widths: [800, 1600],
  },
  field: {
    alt: 'A whole soccer field from above in daylight',
    by: 'Burst',
    license: 'Burst',
    source: burst('soccer-field-in-the-city'),
    widths: [800, 1600],
  },
  net: {
    alt: 'A goal net up close, with a field behind it',
    by: 'Burst',
    license: 'Burst',
    source: burst('soccer-field-net-close-up'),
    widths: [800, 1600],
  },
  ball: {
    alt: 'A soccer ball in the grass',
    by: 'Burst',
    license: 'Burst',
    source: burst('soccer-ball-in-grass'),
    widths: [800, 1600],
  },
  grass: {
    alt: 'Grass from above',
    by: 'Matthew Henry',
    license: 'Burst',
    source: burst('drone-birds-eye-photo-of-striker-kicking'),
    widths: [900, 900],
  },
} satisfies Record<string, Photo>;

export type PhotoId = keyof typeof PHOTOS;

export const photoSrc = (id: PhotoId, width: number) => `/photos/${id}-${width}.webp`;

export const regionPhoto = (slug?: string | null): PhotoId | null => (slug && slug in PHOTOS ? (slug as PhotoId) : null);
