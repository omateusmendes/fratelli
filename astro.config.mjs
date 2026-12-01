// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

/**
 * Domínio público do site — usado no canonical, sitemap, robots.txt e nas
 * URLs absolutas do OpenGraph (WhatsApp/redes buscam a imagem por essa URL).
 * Ordem de prioridade:
 * 1. SITE_URL (variável de ambiente; força um domínio específico)
 * 2. Domínio de produção detectado automaticamente na Vercel ou no Coolify.
 *    Na Vercel, quando fratellipremiumhotel.com.br estiver em Settings → Domains,
 *    VERCEL_PROJECT_PRODUCTION_URL passa a ser esse domínio automaticamente.
 * 3. Domínio definitivo do hotel (builds locais ou em outras hospedagens)
 */
const PRODUCTION_DOMAIN = 'https://fratellipremiumhotel.com.br';
/** @param {string | undefined} host */
const withProtocol = (host) => (host ? (host.startsWith('http') ? host : `https://${host}`) : undefined);
const SITE_URL =
  process.env.SITE_URL ||
  withProtocol(process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
  withProtocol(process.env.VERCEL_URL) ||
  withProtocol(process.env.COOLIFY_URL?.split(',')[0]) ||
  withProtocol(process.env.COOLIFY_FQDN?.split(',')[0]) ||
  PRODUCTION_DOMAIN;

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  // Páginas geradas em pastas com index.html (/sobre/), que funcionam sem
  // configuração extra na Vercel e no Nginx/Caddy do Coolify. 'ignore' aceita
  // o endereço com ou sem barra final; com 'always', o servidor de
  // desenvolvimento mostrava a tela de aviso do Astro em vez da 404 do site.
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
    // CSS embutido no HTML: elimina a requisição que bloqueava a primeira pintura
    inlineStylesheets: 'always',
  },
  devToolbar: {
    enabled: false,
  },
  // /sitemap.xml, /robots.txt e /llms.txt são gerados em src/pages/*.ts
  vite: {
    plugins: [tailwindcss()],
  },
});
