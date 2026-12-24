import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const ogSize = { width: 1200, height: 630 };

const read = (path: string) => readFile(join(process.cwd(), path));
const svg = (data: Buffer | string) => `data:image/svg+xml;base64,${Buffer.from(data).toString('base64')}`;

const GROUND = 116;

const TURF = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${GROUND}">${Array.from(
  { length: 20 },
  (_, i) => `<rect x="${i * 60}" width="60" height="${GROUND}" fill="${i % 2 ? '#1B8449' : '#1F9150'}"/>`
).join('')}<rect width="1200" height="4" fill="#fff"/></svg>`;

const SHIRT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 0 108 104"><ellipse cx="50" cy="98" rx="42" ry="5" fill="#FFE282" opacity=".45"/><path d="M22 9 5 24c-2 2-3 4-2 7l5 14c1 2 3 3 5 2l9-4v49c0 3 2 5 5 5h46c3 0 5-2 5-5V43l9 4c2 1 4 0 5-2l5-14c1-3 0-5-2-7L78 9 64 4c-3 7-25 7-28 0Z" fill="#FFD43B" fill-opacity=".3" stroke="#FFD43B" stroke-width="4" stroke-dasharray="8 5" stroke-linejoin="round"/></svg>`;

/** Same drawing as components/Logo.tsx. */
const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="3 3 58 58"><clipPath id="s"><path d="M20 7.5 26 5c2.6 3.6 9.4 3.6 12 0l6 2.5 3 8V56c0 2-1.3 3.3-3.3 3.3H20.3c-2 0-3.3-1.3-3.3-3.3V15.5Z"/></clipPath><path fill="#FFD43B" d="M20 7.5 6.6 16.3c-1.8 1.2-2.5 2.9-1.9 4.9l3.8 11.6c.6 1.8 2.2 2.6 4 2l5.5-2V15.5ZM44 7.5 57.4 16.3c1.8 1.2 2.5 2.9 1.9 4.9l-3.8 11.6c-.6 1.8-2.2 2.6-4 2l-5.5-2V15.5Z"/><path fill="#FF8147" d="M7.3 29.2l10.7-4v7.6l-5.5 2c-1.8.6-3.4-.2-4-2ZM56.7 29.2l-10.7-4v7.6l5.5 2c1.8.6 3.4-.2 4-2Z"/><g clip-path="url(#s)"><path fill="#FFD43B" d="M0 0h64v23H0Z"/><path fill="#FFAE35" d="M0 23h64v9H0Z"/><path fill="#FF8147" d="M0 32h64v9H0Z"/><path fill="#F0525E" d="M0 41h64v9H0Z"/><path fill="#A63C92" d="M0 50h64v14H0Z"/></g><path fill="#A63C92" d="M23.5 6 26 5c2.6 3.6 9.4 3.6 12 0l2.5 1c-3.4 7.2-13.6 7.2-17 0Z"/><path d="M18 32.5V16.5M46 32.5V16.5" stroke="#0B1636" stroke-width="2.2" stroke-linecap="round"/></svg>`;

const BEAM = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 560"><defs><linearGradient id="b" x2="0" y2="1"><stop stop-color="#FFE282" stop-opacity="0"/><stop offset="1" stop-color="#FFE282" stop-opacity=".42"/></linearGradient></defs><path d="M160 0h80l150 560H10Z" fill="url(#b)"/></svg>`;

/** The open spot under the lights, so a link in a team chat is recognizable. */
export async function ogImage({
  label,
  title,
  detail,
  scene,
}: {
  label?: string;
  title: string;
  detail: string;
  /** Path under /public of a region picture to use as the backdrop. */
  scene?: string | null;
}) {
  const [display, body, backdrop] = await Promise.all([
    read('assets/fonts/BarlowCondensed-Bold.woff'),
    read('assets/fonts/Barlow-Medium.woff'),
    read(`public${scene ?? '/scenes/evening.svg'}`),
  ]);
  const titleSize = title.length > 70 ? 64 : title.length > 40 ? 80 : label ? 96 : 112;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          color: '#fff',
          fontFamily: 'Body',
          backgroundImage: 'linear-gradient(180deg, #0b1636 0%, #15307a 34%, #4a559c 56%, #c07d92 76%, #ffb98a 100%)',
        }}
      >
        {scene ? (
          <img src={svg(backdrop)} width={1200} height={600} style={{ position: 'absolute', left: 0, top: -84 }} alt="" />
        ) : (
          <img src={svg(backdrop)} width={1600} height={340} style={{ position: 'absolute', left: -340, bottom: GROUND - 2 }} alt="" />
        )}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1200,
            height: 630,
            display: 'flex',
            backgroundImage: 'linear-gradient(90deg, rgba(11,22,54,.94) 0%, rgba(11,22,54,.78) 55%, rgba(11,22,54,.05) 100%)',
          }}
        />
        <img src={svg(TURF)} width={1200} height={GROUND} style={{ position: 'absolute', left: 0, bottom: 0 }} alt="" />
        <img src={svg(BEAM)} width={400} height={560} style={{ position: 'absolute', right: 16, top: 0 }} alt="" />
        <img src={svg(SHIRT)} width={270} height={260} style={{ position: 'absolute', right: 81, bottom: 52 }} alt="" />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: 850,
            padding: '52px 0 0 64px',
            height: 630 - GROUND - 30,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', fontFamily: 'Display', fontSize: 40, lineHeight: 0.9 }}>
            <img src={svg(LOGO)} width={76} height={76} style={{ marginRight: 18 }} alt="" />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ color: '#FFD43B' }}>SOCAL</span>
              <span>OPEN ROSTER</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            {label && (
              <div
                style={{
                  display: 'flex',
                  fontSize: 28,
                  marginBottom: 18,
                  padding: '6px 18px',
                  borderRadius: 24,
                  background: '#FFD43B',
                  color: '#0B1636',
                }}
              >
                {label}
              </div>
            )}
            <div style={{ display: 'flex', fontFamily: 'Display', fontSize: titleSize, lineHeight: 0.98 }}>{title}</div>
            <div style={{ display: 'flex', fontSize: 32, lineHeight: 1.35, marginTop: 20 }}>{detail}</div>
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: 'Display', data: display, weight: 700 },
        { name: 'Body', data: body, weight: 500 },
      ],
    }
  );
}
