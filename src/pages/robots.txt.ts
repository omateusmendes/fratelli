import type { APIRoute } from 'astro';

/**
 * /robots.txt gerado no build, sempre com o domínio real do site (ver astro.config.mjs).
 *
 * - Tudo liberado: /bio e a 404 NÃO levam Disallow. Elas usam a meta `noindex`,
 *   e o robô precisa conseguir abrir a página para ler essa instrução.
 * - /_astro/ também fica liberado (CSS e imagens que o Google usa para renderizar).
 * - Assistentes de IA são liberados de forma explícita: ajudam o hotel a ser
 *   encontrado e recomendado em buscas feitas pelo ChatGPT, Claude, Perplexity etc.
 */
const aiCrawlers = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
];

export const GET: APIRoute = ({ site }) => {
  const origin = new URL('/', site).href.replace(/\/$/, '');

  const body = [
    `# Fratelli Premium Hotel — ${origin}`,
    '',
    'User-agent: *',
    'Allow: /',
    '',
    '# Buscadores e assistentes de IA são bem-vindos',
    ...aiCrawlers.map((bot) => `User-agent: ${bot}`),
    'Allow: /',
    '',
    `# Resumo do hotel para assistentes de IA: ${origin}/llms.txt`,
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
