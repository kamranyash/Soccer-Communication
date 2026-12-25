import { formatDate, formatDay, formatMonth, formatTime, formatWeekday, joinParts } from './format';
import { listingPath, listingTitle, nextSession, sessionDate, timeOf, WHEN } from './listings';
import type { Spot } from './queries';
import { appUrl, SITE_NAME } from './site';

/** What someone asked for, and the new tryouts that fit it. */
export type Found = { ageGroup: string; gender: string; region: string; spots: Spot[] };

const SHOWN = 10;

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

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

const INK = '#0B1636';
const SLATE = '#4A5878';
const BLUE = '#1A56DB';

function rowHtml(spot: Spot) {
  const { title, club, href, date, when, place } = read(spot);
  const day = date
    ? `<span style="font-size:13px;">${formatWeekday(date)}</span><br><strong style="font-size:24px;line-height:26px;">${formatDate(date)}</strong><br><span style="font-size:13px;">${formatMonth(date)}</span>`
    : '<strong style="font-size:24px;">?</strong>';
  return `
    <tr>
      <td width="64" valign="top" style="padding:14px 0;border-top:1px solid #DCE4F1;">
        <div style="width:60px;padding:7px 0;border-radius:10px;background:#FFD43B;color:${INK};text-align:center;line-height:17px;">${day}</div>
      </td>
      <td valign="top" style="padding:14px 0 14px 16px;border-top:1px solid #DCE4F1;line-height:22px;">
        <a href="${escapeHtml(href)}" style="color:${BLUE};font-size:18px;font-weight:bold;">${escapeHtml(title)}</a><br>
        ${club ? `<strong>${escapeHtml(club)}</strong><br>` : ''}
        ${escapeHtml(when)}<br>
        <span style="color:${SLATE};">${escapeHtml(place)}</span>
      </td>
    </tr>`;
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

  const html = `
<div style="max-width:560px;margin:0 auto;padding:8px 4px;font-family:Arial,sans-serif;font-size:16px;line-height:24px;color:${INK};">
  ${found
    .map(
      (f) => `
  <h2 style="margin:20px 0 14px;font-size:22px;line-height:27px;">New for ${escapeHtml(wantedText(f))}</h2>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;color:${INK};font-size:16px;">${f.spots.slice(0, SHOWN).map(rowHtml).join('')}
  </table>
  <p style="margin:4px 0 0;padding-top:14px;border-top:1px solid #DCE4F1;"><a href="${escapeHtml(allUrl(f))}" style="color:${BLUE};">${more(f) > 0 ? `See the other ${more(f)}` : `See all ${escapeHtml(f.ageGroup)} tryouts in ${escapeHtml(f.region)}`}</a></p>`
    )
    .join('')}
  <p style="margin:22px 0 0;">Dates change. Check with the club before you drive out.</p>
  <p style="margin:22px 0 0;color:${SLATE};font-size:13px;line-height:19px;">
    You asked ${SITE_NAME} for tryouts for ${escapeHtml(about)}.
    <a href="${appUrl()}/home" style="color:${SLATE};">Change what you get</a> or
    <a href="${escapeHtml(stopUrl)}" style="color:${SLATE};">stop these emails</a>.
  </p>
</div>`;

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
