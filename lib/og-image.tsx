import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { BEAR_MARKUP, BEAR_VIEWBOX } from './bear';

export const ogSize = { width: 1200, height: 630 };

const read = (path: string) => readFile(join(process.cwd(), path));
const uri = (type: string, data: Buffer | string) => `data:image/${type};base64,${Buffer.from(data).toString('base64')}`;

const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${BEAR_VIEWBOX}" width="90" height="83">${BEAR_MARKUP}</svg>`;

/** A photo of the place, so a link in a team chat shows where it is. */
export async function ogImage({
  label,
  title,
  detail,
  region,
}: {
  label?: string;
  title: string;
  detail: string;
  /** Slug of the region in the photo. Without one it's the night training photo. */
  region?: string | null;
}) {
  const [display, body, photo, wordmark] = await Promise.all([
    read('assets/fonts/LibreFranklin-ExtraBold.ttf'),
    read('assets/fonts/LibreFranklin-Medium.ttf'),
    read(`public/photos/share-${region ?? 'hero'}.jpg`),
    read('public/wordmark.svg'),
  ]);
  const titleSize = title.length > 70 ? 50 : title.length > 40 ? 62 : 78;

  const image = new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', color: '#fff', fontFamily: 'Body', background: '#0b1636' }}>
        <img src={uri('jpeg', photo)} width={1200} height={630} style={{ position: 'absolute', left: 0, top: 0 }} alt="" />
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1200,
            height: 630,
            display: 'flex',
            backgroundImage: 'linear-gradient(90deg, rgba(6,14,32,.92) 0%, rgba(6,14,32,.8) 55%, rgba(6,14,32,.25) 100%)',
          }}
        />
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: 900,
            padding: '52px 0 60px 64px',
            height: 630,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', fontFamily: 'Display' }}>
            <img src={uri('svg+xml', LOGO)} width={100} height={92} style={{ marginRight: 20 }} alt="" />
            <img src={uri('svg+xml', wordmark)} width={172} height={90} alt="" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
            {label && (
              <div
                style={{
                  display: 'flex',
                  fontSize: 28,
                  marginBottom: 18,
                  padding: '6px 18px',
                  borderRadius: 6,
                  background: '#FFD43B',
                  color: '#0B1636',
                }}
              >
                {label}
              </div>
            )}
            <div style={{ display: 'flex', fontFamily: 'Display', fontSize: titleSize, lineHeight: 1.04, letterSpacing: '-0.035em' }}>{title}</div>
            <div style={{ display: 'flex', fontSize: 32, lineHeight: 1.35, marginTop: 20 }}>{detail}</div>
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: 'Display', data: display, weight: 800 },
        { name: 'Body', data: body, weight: 500 },
      ],
    }
  );
  return asJpeg(image);
}

/** Photos come out of ImageResponse as PNGs near 1 MB, too big for some chat apps to preview. A JPEG is a tenth of that. */
async function asJpeg(image: Response) {
  const png = Buffer.from(await image.arrayBuffer());
  const reply = (body: Buffer, type: string) =>
    new Response(new Uint8Array(body), { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=86400' } });
  try {
    const { default: sharp } = await import('sharp');
    return reply(await sharp(png).jpeg({ quality: 80, mozjpeg: true }).toBuffer(), 'image/jpeg');
  } catch (error) {
    // A big picture is better than none.
    console.error('Share picture stayed a PNG:', error);
    return reply(png, 'image/png');
  }
}
