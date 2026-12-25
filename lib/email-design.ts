import { appUrl, SITE_NAME, SITE_URL, SUPPORT_EMAIL } from './site';

/**
 * How every email looks: the night blue, a real photo, and one yellow button. Mail apps are old browsers,
 * so it's tables and inline styles. Pictures come from the live site, since mail apps can't see any other.
 */
export const INK = '#0B1636';
export const BLUE = '#1A56DB';
export const BIB = '#FFD43B';
export const SLATE = '#4A5878';
export const LINE = '#DCE4F1';
/** Small print on the night blue. */
const HAZE = '#B4C0DA';

const ART = `${SITE_URL}/email`;
const FONT = "Franklin,'Helvetica Neue',Helvetica,Arial,sans-serif";

export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export type EmailPhoto = { src: string; alt: string; height: number };

/** Drawn by scripts/draw-email-art.mjs. */
export const GOAL: EmailPhoto = { src: `${ART}/goal.gif`, alt: 'A yellow bear that is also a soccer ball, rolling into a goal', height: 300 };
export const CORNER: EmailPhoto = { src: `${ART}/corner.jpg`, alt: 'A yellow bear that is also a soccer ball, lined up for a corner kick', height: 300 };

const HEAD = `
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<meta name="format-detection" content="telephone=no,date=no,address=no,email=no,url=no">
<style>
  @font-face{font-family:Franklin;font-weight:400 500;src:url(${ART}/franklin-500.woff) format('woff')}
  @font-face{font-family:Franklin;font-weight:700 800;src:url(${ART}/franklin-800.woff) format('woff')}
  body{margin:0;padding:0;-webkit-text-size-adjust:100%}
  img{display:block;border:0}
  @media (max-width:520px){
    .pad{padding-left:22px!important;padding-right:22px!important}
    .title{font-size:34px!important;line-height:36px!important}
  }
  @media (prefers-color-scheme:dark){
    .sheet{background:#14214A!important;color:#fff!important}
    .sheet a{color:#9DBDFF!important}
    .sheet .quiet{color:${HAZE}!important}
    .sheet .rule{border-color:#2B3A6B!important}
  }
</style>
<!--[if mso]><style>*{font-family:Arial,sans-serif!important}</style><![endif]-->`;

const title = (text: string) =>
  `<h1 class="title" style="margin:0;font-size:42px;line-height:43px;font-weight:800;letter-spacing:-1.1px;color:#ffffff;">${text}</h1>`;

const row = (inside: string, padding: string, extra = '') => `<tr><td class="pad${extra}" style="padding:${padding};">${inside}</td></tr>`;

/**
 * One email. `title` and `lead` sit on the night blue under the photo. `sheet` is for anything long, on white.
 * All of them take HTML, so escape what people typed.
 */
export function emailPage(email: {
  /** What the inbox shows after the subject. */
  preview: string;
  photo?: EmailPhoto;
  title: string;
  lead?: string;
  button?: { href: string; label: string };
  note?: string;
  sheet?: string;
  foot?: string;
}) {
  const { preview, photo, button, lead, note, sheet, foot } = email;
  const href = button && escapeHtml(button.href);
  return `<!doctype html>
<html lang="en">
<head>${HEAD}
<title>${SITE_NAME}</title>
</head>
<body style="margin:0;padding:0;background:${INK};">
<div style="display:none;max-height:0;overflow:hidden;">${preview}${'&#847;&zwnj;&nbsp;'.repeat(60)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${INK}" style="background:${INK};">
<tr><td align="center">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;font-family:${FONT};font-size:18px;line-height:27px;font-weight:500;color:#ffffff;text-align:left;">
${row(
  `<a href="${appUrl()}" style="color:${BIB};font-size:15px;line-height:20px;font-weight:800;text-decoration:none;"><img src="${ART}/logo.png" width="137" height="44" alt="${SITE_NAME}" style="display:block;border:0;"></a>`,
  '22px 32px'
)}
${photo ? `<tr><td><img src="${photo.src}" width="600" height="${photo.height}" alt="${escapeHtml(photo.alt)}" style="display:block;width:100%;height:auto;border:0;color:${HAZE};font-size:14px;"></td></tr>` : ''}
${row(title(email.title) + (lead ? `<p style="margin:14px 0 0;">${lead}</p>` : ''), photo ? '34px 32px 0' : '10px 32px 0')}
${
  button
    ? row(
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${BIB}" style="background:${BIB};border-radius:6px;"><a href="${href}" style="display:block;padding:18px 20px;font-size:20px;line-height:24px;font-weight:800;color:${INK};text-decoration:none;">${button.label}</a></td></tr></table>`,
        '26px 32px 0'
      )
    : ''
}
${note ? row(`<p style="margin:0;font-size:16px;line-height:24px;color:${HAZE};">${note}</p>`, '22px 32px 0') : ''}
${
  sheet
    ? `<tr><td style="height:30px;line-height:30px;font-size:0;">&nbsp;</td></tr><tr><td class="pad sheet" bgcolor="#ffffff" style="padding:10px 32px 30px;background:#ffffff;color:${INK};">${sheet}</td></tr>`
    : ''
}
${row(
  `<p style="margin:0;padding-top:20px;${sheet ? '' : 'border-top:1px solid #2B3A6B;'}font-size:14px;line-height:21px;color:${HAZE};">${
    button
      ? `Button not working? Paste this into your browser:<br><a href="${href}" style="color:${HAZE};word-break:break-all;">${href}</a><br><br>`
      : ''
  }${foot ?? `Questions? <a href="mailto:${SUPPORT_EMAIL}" style="color:${HAZE};">${SUPPORT_EMAIL}</a>`}</p>`,
  `${sheet ? '4px' : '30px'} 32px 40px`
)}
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`;
}
