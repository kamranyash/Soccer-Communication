import { BIB, BLUE, emailPage, escapeHtml, INK, LINE, SLATE, type EmailPhoto } from './email-design';
import { formatDate, formatDay, formatMonth, formatTime, formatWeekday, joinParts } from './format';
import { listingPath, listingTitle, nextSession, sessionDate, timeOf, WHEN } from './listings';
import { REGIONS } from './options';
import type { Spot } from './queries';
import { appUrl, SITE_NAME, SITE_URL } from './site';

/** What someone asked for, and the new tryouts that fit it. */
export type Found = { ageGroup: string; gender: string; region: string; spots: Spot[] };

const SHOWN = 10;

/** "U13 girls in Orange County" */
export const wantedText = ({ ageGroup, gender, region }: Omit<Found, 'spots'>) => `${ageGroup} ${gender.toLowerCase()} in ${region}`;

function read(spot: Spot) {
  if (spot.kind === 'post') {
    return {
      title: spot.title,
      club: spot.coach.club ?? '',
      href: `${appUrl()}/posts/${spot.id}`,
      date: spot.date,
      before: '',
      when: spot.date ? `${formatDay(spot.date)}, ${formatTime(spot.date)}` : 'Ask the coach for the date',
      place: spot.location ?? spot.region ?? '',
    };
  }
  const next = nextSession(spot);
  const date = sessionDate(next);
  return {
    title: listingTitle(spot),
    club: spot.club,
    href: `${appUrl()}${listingPath(spot)}`,
    date,
    before: WHEN[spot.starts].toLowerCase(),
    when: joinParts(`${WHEN[spot.starts]}${formatDay(date)}`, timeOf(next) ?? 'time not posted yet').join(', '),
    place: next.place ?? spot.region,
  };
}

function rowHtml(spot: Spot, i: number) {
  const { title, club, href, date, when, place } = read(spot);
  const line = i ? `border-top:1px solid ${LINE};` : '';
  const day = date
    ? `<span style="font-size:13px;">${formatWeekday(date)}</span><br><strong style="font-size:26px;line-height:28px;font-weight:800;">${formatDate(date)}</strong><br><span style="font-size:13px;">${formatMonth(date)}</span>`
    : '<strong style="font-size:26px;">?</strong>';
  return `
    <tr>
      <td class="rule" width="66" valign="top" style="padding:18px 0;${line}">
        <div style="width:64px;padding:8px 0;border-radius:6px;background:${BIB};color:${INK};text-align:center;line-height:17px;">${day}</div>
      </td>
      <td class="rule" valign="top" style="padding:18px 0 18px 16px;${line}font-size:16px;line-height:23px;">
        <a href="${escapeHtml(href)}" style="color:${BLUE};font-size:19px;line-height:24px;font-weight:800;text-decoration:none;">${escapeHtml(title)}</a><br>
        ${club ? `<strong>${escapeHtml(club)}</strong><br>` : ''}
        ${escapeHtml(when)}<br>
        <span class="quiet" style="color:${SLATE};">${escapeHtml(place)}</span>
      </td>
    </tr>`;
}

/** The region they asked about, from the same photos the site shares. */
function photoOf(name: string): EmailPhoto | undefined {
  const region = REGIONS.find((r) => r.name === name);
  return region && { src: `${SITE_URL}/photos/share-${region.slug}.jpg`, alt: region.name, height: 315 };
}

const allUrl = ({ ageGroup, region }: Found) => `${appUrl()}/posts?${new URLSearchParams({ type: 'TRYOUT', ageGroup, region })}`;

/** One email about everything new, whoever in the family it's for. It names no child. */
export function alertEmail(found: Found[], stopUrl: string) {
  const total = new Set(found.flatMap((f) => f.spots.map((s) => s.id))).size;
  const [first] = found;
  const count = total === 1 ? 'New tryout' : `${total} new tryouts`;
  const one = total === 1 ? read(first.spots[0]) : null;
  const subject = (
    one ? `New tryout: ${joinParts(one.club || one.title, one.date && `${one.before}${formatDay(one.date)}`).join(', ')}`
    : found.length === 1 ? `${count} for ${wantedText(first)}`
    : `${count} for your players`
  ).replace(/\s+/g, ' ').slice(0, 150);
  const about = found.map(wantedText).join(' and ');
  const more = (f: Found) => f.spots.length - SHOWN;

  const html = emailPage({
    preview: escapeHtml(one ? joinParts(one.when, one.place).join(', ') : 'Dates, places and who to ask are inside.'),
    photo: photoOf(first.region),
    title: found.length === 1 ? `${count} for&nbsp;${escapeHtml(wantedText(first))}` : `${count} for your&nbsp;players`,
    sheet: `${found
      .map(
        (f, i) => `
  ${found.length > 1 ? `<h2 style="margin:${i ? 44 : 22}px 0 4px;font-size:24px;line-height:28px;font-weight:800;letter-spacing:-0.5px;">${escapeHtml(wantedText(f))}</h2>` : ''}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">${f.spots.slice(0, SHOWN).map(rowHtml).join('')}
  </table>
  <p class="rule" style="margin:0;padding-top:18px;border-top:1px solid ${LINE};"><a href="${escapeHtml(allUrl(f))}" style="color:${BLUE};font-weight:800;">${more(f) > 0 ? `See the other ${more(f)}` : `See all ${escapeHtml(f.ageGroup)} tryouts in ${escapeHtml(f.region)}`}</a></p>`
      )
      .join('')}
  <p class="quiet" style="margin:18px 0 0;font-size:16px;line-height:23px;color:${SLATE};">Dates change. Check with the club before you drive out.</p>`,
    foot: `You asked ${SITE_NAME} for tryouts for ${escapeHtml(about)}.
    <a href="${appUrl()}/home" style="color:inherit;">Change what you get</a> or
    <a href="${escapeHtml(stopUrl)}" style="color:inherit;">stop these emails</a>.
    <a href="${appUrl()}/photo-credits" style="color:inherit;">Photo credits</a>`,
  });

  const text = [
    ...found.flatMap((f) => [
      `New for ${wantedText(f)}`,
      '',
      ...f.spots.slice(0, SHOWN).flatMap((spot) => {
        const { title, club, when, place, href } = read(spot);
        return [joinParts(title, club).join(', '), when, place, href, ''];
      }),
      `All of them: ${allUrl(f)}`,
      '',
    ]),
    'Dates change. Check with the club before you drive out.',
    '',
    `You asked ${SITE_NAME} for tryouts for ${about}.`,
    `Change what you get: ${appUrl()}/home`,
    `Stop these emails: ${stopUrl}`,
  ].join('\n');

  return { subject, html, text };
}
