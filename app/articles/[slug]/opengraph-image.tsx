import { getArticle } from '@/lib/articles';
import { excerpt } from '@/lib/format';
import { ogImage, ogSize } from '@/lib/og-image';

export const size = ogSize;
export const contentType = 'image/jpeg';
export const alt = 'The title of an article on SoCal Open Roster';

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const article = getArticle((await params).slug);
  if (!article) return new Response('Not found', { status: 404 });
  return ogImage({ label: article.topic, title: excerpt(article.title, 90), detail: excerpt(article.intro, 110) });
}
