/** Who started the site. Everything about them here and on /founder also appears on their own website, so check there before adding to it. */
export const FOUNDER = {
  name: 'Kamran Yashouafar',
  path: '/founder',
  website: 'https://kamranyashouafar.com',
  linkedin: 'https://www.linkedin.com/in/kamran-yashouafar',
  /** Square. Browsers keep it for a month, so a new picture needs a new file name. */
  photo: '/photos/kamran-yashouafar-800.webp',
};

/** The same @id their own website uses, so search engines know it's one person. */
export const founderRef = {
  '@type': 'Person',
  '@id': `${FOUNDER.website}/#person`,
  name: FOUNDER.name,
  url: `${FOUNDER.website}/`,
};
