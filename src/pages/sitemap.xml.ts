import type { APIRoute } from 'astro';
import { getImage } from 'astro:assets';
import { sitePages } from '@/data/pages';

/**
 * /sitemap.xml gerado no build, com o domínio real (ver astro.config.mjs)
 * e as fotos de cada página (extensão de imagens do Google).
 * As páginas ficam em src/data/pages.ts.
 */
const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export const GET: APIRoute = async ({ site }) => {
  const lastmod = new Date().toISOString().slice(0, 10);

  const urls = await Promise.all(
    sitePages.map(async (page) => {
      const unique = [...new Map(page.images.map((photo) => [photo.src.src, photo])).values()];
      const images = await Promise.all(
        unique.map(async (photo) => {
          const image = await getImage({ src: photo.src, width: Math.min(1600, photo.src.width), format: 'webp' });
          return `    <image:image><image:loc>${escapeXml(new URL(image.src, site).href)}</image:loc></image:image>`;
        }),
      );

      return [
        '  <url>',
        `    <loc>${escapeXml(new URL(page.path, site).href)}</loc>`,
        `    <lastmod>${lastmod}</lastmod>`,
        ...images,
        '  </url>',
      ].join('\n');
    }),
  );

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
