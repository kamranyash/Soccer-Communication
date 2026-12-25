/**
 * Clubs whose pages the daily search reads that had no usable dates when they were added.
 * A club drops off its region's page by itself while it has a tryout listed there.
 * Keep it matched to the source table in docs/daily-tryouts.md.
 */
export type Club = { name: string; region: string; url: string };

export const WAITING_ON: Club[] = [
  { name: 'City SC Santa Clarita', region: 'Los Angeles Area', url: 'https://cityscsantaclarita.com/join/' },
  { name: 'LA Surf SC', region: 'Los Angeles Area', url: 'https://wearelasurf.com/tryout-faqs/' },
  { name: 'PSG Academy LA', region: 'Los Angeles Area', url: 'https://www.psgacademyla.com/tryouts/' },
  { name: 'SoCal Reds FC Gateway Cities', region: 'Los Angeles Area', url: 'https://www.socalredsfc.com/gateway-cities-tryouts' },
  { name: 'Chelsea OC', region: 'Orange County', url: 'https://www.jusa.org/page/show/4914204-tryouts' },
  { name: 'Pateadores', region: 'Orange County', url: 'https://pateadores.org/south-orange-county/' },
  { name: 'Strikers FC Irvine', region: 'Orange County', url: 'https://www.strikersfc.com/' },
  { name: 'FC Premier Elite Temecula', region: 'Inland Empire', url: 'https://fcpremierelite.org/temecula' },
  { name: 'Inland Surf', region: 'Inland Empire', url: 'https://www.inlandsurfsoccer.com/' },
  { name: 'SoCal Reds FC Inland Empire', region: 'Inland Empire', url: 'https://www.socalredsfc.com/inland-empire-tryouts' },
  { name: 'Southwest SC', region: 'Inland Empire', url: 'https://www.southwestsc.org/register' },
  { name: 'Albion SC', region: 'San Diego County', url: 'https://www.albionsoccer.org/tryouts/tryout-information' },
  { name: 'Chula Vista FC', region: 'San Diego County', url: 'https://www.chulavistafc.com/evaluations' },
  { name: 'Coronado Youth Soccer', region: 'San Diego County', url: 'https://coronadoyouthsoccerleague.com/club/tryouts' },
  { name: 'San Diego Surf', region: 'San Diego County', url: 'https://surfsoccer.com/join-surf-soccer/' },
  { name: 'Villa FC, Fallbrook', region: 'San Diego County', url: 'https://www.fysl.org/tryouts' },
  { name: 'Central Coast Surf', region: 'Central Coast / Ventura', url: 'https://www.centralcoastsurfsoccer.com/tryouts' },
  { name: 'Santa Barbara Soccer Club', region: 'Central Coast / Ventura', url: 'https://santabarbarasc.org/competitive-teams/evaluations/' },
  { name: 'Ventura County Fusion', region: 'Central Coast / Ventura', url: 'https://www.vcfusion.com/team-3' },
];
