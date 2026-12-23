import { join } from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import sharp from 'sharp';
import { HERO_WIDTHS, heroName } from '../../../lib/blog';

/* Renders the blog heroes from public/assets as small WebPs at build time, so
   new posts (also those from Pages CMS) only need the original image. */
export const getStaticPaths: GetStaticPaths = async () => {
  const sources = new Map<string, string>();
  for (const post of await getCollection('blog')) {
    const name = heroName(post.data.heroImage);
    if (name) sources.set(name, post.data.heroImage!.split('?')[0]);
  }
  return [...sources].flatMap(([name, source]) =>
    HERO_WIDTHS.map((width) => ({
      params: { file: `${name}-${width}` },
      props: { source, width },
    })),
  );
};

export const GET: APIRoute = async ({ props }) => {
  const image = await sharp(join(process.cwd(), 'public', props.source))
    .resize({ width: props.width, withoutEnlargement: true })
    .webp({ quality: 82, effort: 5 })
    .toBuffer();
  return new Response(new Uint8Array(image), {
    headers: { 'Content-Type': 'image/webp' },
  });
};
