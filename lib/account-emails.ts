import { CORNER, emailPage, escapeHtml, GOAL, LINE, SLATE } from './email-design';
import { appUrl, SITE_NAME, SUPPORT_EMAIL } from './site';

export function verifyEmail(url: string) {
  return {
    subject: `Verify your email for ${SITE_NAME}`,
    html: emailPage({
      preview: 'Tap the button to finish signing up. The link works for 24 hours.',
      photo: GOAL,
      title: 'One tap and you’re&nbsp;in.',
      lead: `Verify your email to finish signing up for ${SITE_NAME}.`,
      button: { href: url, label: 'Verify my email' },
      note: 'The link works for 24 hours. Didn’t sign up? You can ignore this email.',
    }),
    text: [
      `Verify your email to finish signing up for ${SITE_NAME}:`,
      url,
      '',
      'The link works for 24 hours. Didn’t sign up? You can ignore this email.',
      `Questions? ${SUPPORT_EMAIL}`,
    ].join('\n'),
  };
}

export function resetEmail(url: string) {
  return {
    subject: `Reset your ${SITE_NAME} password`,
    html: emailPage({
      preview: 'Tap the button to pick a new one. The link works for 1 hour.',
      photo: CORNER,
      title: 'Let’s get you back&nbsp;in.',
      lead: `Tap the button to pick a new password for ${SITE_NAME}.`,
      button: { href: url, label: 'Pick a new password' },
      note: 'The link works for 1 hour. Didn’t ask for this? Ignore this email and your password stays the same.',
    }),
    text: [
      `Pick a new password for ${SITE_NAME}:`,
      url,
      '',
      'The link works for 1 hour. Didn’t ask for this? Ignore this email and your password stays the same.',
      `Questions? ${SUPPORT_EMAIL}`,
    ].join('\n'),
  };
}

/** Goes to us, not to the person who wrote. Replying answers them. */
export function contactEmail({ name, email, subject, message }: { name: string; email: string; subject: string; message: string }) {
  const who = escapeHtml(name);
  return {
    subject: `Contact Form: ${subject}`,
    html: emailPage({
      preview: `${who}: ${escapeHtml(message.slice(0, 120))}`,
      title: escapeHtml(subject),
      lead: `From ${who}, <a href="mailto:${escapeHtml(email)}" style="color:#FFD43B;">${escapeHtml(email)}</a>`,
      sheet: `<p style="margin:18px 0 0;white-space:pre-wrap;overflow-wrap:anywhere;">${escapeHtml(message)}</p>`,
      foot: `Sent from the contact page. Reply to this email and it goes to ${who}.`,
    }),
    text: `${message}\n\nFrom ${name}, ${email}\nSent from the contact page. Reply to this email and it goes to ${name}.`,
  };
}

// ---------------------------------------------------------------------------
// To the people who run the site. Coaches type their own name and club, so all of it is escaped.

/** Someone signed out would only get "page not found" on /admin, so the link goes by the sign-in page. */
const adminLink = (path: string) => `${appUrl()}/auth/signin?next=${encodeURIComponent(path)}`;

const oneLine = (text?: string | null) => (text ?? '').replace(/\s+/g, ' ').trim();

const facts = (rows: [string, string][]) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">${rows
    .map(
      ([label, value], i) => `
    <tr>
      <td class="rule quiet" width="60" valign="top" style="padding:14px 0;${i ? `border-top:1px solid ${LINE};` : ''}font-size:16px;line-height:24px;color:${SLATE};">${label}</td>
      <td class="rule" valign="top" style="padding:14px 0 14px 12px;${i ? `border-top:1px solid ${LINE};` : ''}font-size:16px;line-height:24px;font-weight:800;overflow-wrap:anywhere;">${escapeHtml(value)}</td>
    </tr>`
    )
    .join('')}
  </table>`;

const factsText = (rows: [string, string][]) => rows.map(([label, value]) => `${label}: ${value}`);

const WHY_YOU = `You get this because you’re an admin of ${SITE_NAME}. At most 10 go out a day, and the rest are on the admin page.`;

export function newCoachEmail(coach: { id: string; name: string; club?: string | null; region?: string | null; email?: string | null }) {
  const [name, club, region, email] = [coach.name, coach.club, coach.region, coach.email].map(oneLine);
  const rows: [string, string][] = [
    ['Name', name || 'Not filled in yet'],
    ['Club', club || 'Not filled in yet'],
    ['Region', region || 'Not filled in yet'],
    ['Email', email],
  ];
  const url = adminLink(`/admin/users/${coach.id}`);
  const lead = 'They can’t see players’ details or message players until you approve them.';
  return {
    subject: `New coach to approve: ${club || name || email}`.slice(0, 150),
    html: emailPage({
      preview: escapeHtml([name, club, region].filter(Boolean).join(', ') || email),
      title: 'A new coach is&nbsp;waiting.',
      lead,
      button: { href: url, label: 'Look at this coach' },
      note: 'Check with the club first if you don’t know them.',
      sheet: facts(rows),
      foot: WHY_YOU,
    }),
    text: ['A new coach is waiting.', lead, '', ...factsText(rows), '', url, '', WHY_YOU].join('\n'),
  };
}

export function newReportEmail(report: { why: string; who: string; type: string }) {
  const [why, who] = [report.why, report.who].map(oneLine);
  const rows: [string, string][] = [
    ['Reason', why],
    ['About', who ? `${who}, ${report.type}` : `A ${report.type}`],
  ];
  const url = adminLink('/admin/reports');
  const lead = 'What they wrote is on the admin page.';
  return {
    subject: `New report: ${why}`.slice(0, 150),
    html: emailPage({
      preview: escapeHtml(rows[1][1]),
      title: 'Someone sent a&nbsp;report.',
      lead,
      button: { href: url, label: 'Read the report' },
      sheet: facts(rows),
      foot: WHY_YOU,
    }),
    text: ['Someone sent a report.', lead, '', ...factsText(rows), '', url, '', WHY_YOU].join('\n'),
  };
}
