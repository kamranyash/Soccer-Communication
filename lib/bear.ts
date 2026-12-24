/**
 * The Ball Bear: a soccer ball whose middle patch is the nose and whose seams are the mouth.
 * Drawn in a 100 by 100 box.
 */
export const BEAR_YELLOW = '#FFD43B';
export const BEAR_INK = '#0B1636';
export const BEAR_VIEWBOX = '5 11.5 90 83';

export const BEAR_NOSE =
  'M50 69.7L45.9 67L41.8 64L37.9 60.9L39.3 56.2L40.8 51.4L42.5 46.7L47.5 46.5L52.5 46.5L57.5 46.7L59.2 51.4L60.7 56.2L62.1 60.9L58.2 64L54.1 67Z';
export const BEAR_PATCHES =
  'M50 82.4L47.6 83.5L45.1 84.5L42.6 85.3L40.2 85.9L37.9 86.3L38.7 88L39.6 89.5L40.5 90.8L41.5 91.7L42.7 91.9L45.6 92.4L48.5 92.7L51.5 92.7L54.4 92.4L57.3 91.9L58.5 91.7L59.5 90.8L60.4 89.5L61.3 88L62.1 86.3L59.8 85.9L57.4 85.3L54.9 84.5L52.4 83.5ZM25.8 64.8L24 62.9L22.3 60.8L20.8 58.7L19.5 56.6L18.4 54.6L17 55.8L15.9 57.1L14.9 58.4L14.4 59.7L14.5 60.8L14.9 63.7L15.6 66.6L16.5 69.4L17.7 72.2L19 74.8L19.6 75.8L20.8 76.5L22.3 77L24 77.3L25.8 77.6L25.5 75.3L25.4 72.8L25.4 70.2L25.5 67.5ZM74.2 64.8L74.5 67.5L74.6 70.2L74.6 72.8L74.5 75.3L74.2 77.6L76 77.3L77.7 77L79.2 76.5L80.4 75.8L81 74.8L82.3 72.2L83.5 69.4L84.4 66.6L85.1 63.7L85.5 60.8L85.6 59.7L85.1 58.4L84.1 57.1L83 55.8L81.6 54.6L80.5 56.6L79.2 58.7L77.7 60.8L76 62.9Z';
export const BEAR_SEAMS = 'M50 69.7L50 74.3L50 78.6L50 82.4M37.9 60.9L33.6 62.3L29.5 63.7L25.8 64.8M62.1 60.9L66.4 62.3L70.5 63.7L74.2 64.8';

/** For icons and share images, which need plain markup. */
export const BEAR_MARKUP = `<g fill="${BEAR_YELLOW}"><circle cx="20.5" cy="27.5" r="15"/><circle cx="79.5" cy="27.5" r="15"/></g><g fill="${BEAR_INK}"><circle cx="20.5" cy="27.5" r="6.8"/><circle cx="79.5" cy="27.5" r="6.8"/></g><circle cx="50" cy="57" r="37" fill="${BEAR_YELLOW}"/><g fill="${BEAR_INK}" stroke="${BEAR_INK}" stroke-linecap="round" stroke-linejoin="round"><path d="${BEAR_NOSE}" stroke-width="3"/><path d="${BEAR_SEAMS}" fill="none" stroke-width="3.6"/><path d="${BEAR_PATCHES}" stroke="none"/><circle cx="33" cy="42.5" r="5" stroke="none"/><circle cx="67" cy="42.5" r="5" stroke="none"/></g>`;
