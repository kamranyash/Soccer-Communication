import { CORNER, emailPage, escapeHtml, GOAL } from './email-design';
import { SITE_NAME, SUPPORT_EMAIL } from './site';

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
