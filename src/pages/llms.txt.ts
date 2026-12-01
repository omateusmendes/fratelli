import type { APIRoute } from 'astro';
import { hotel, fullAddress, flags } from '@/data/hotel';
import { rooms } from '@/data/rooms';
import { amenities } from '@/data/amenities';
import { reviews, formatScore } from '@/data/reviews';
import { faq } from '@/data/faq';
import { sitePages } from '@/data/pages';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

/**
 * /llms.txt (padrão llmstxt.org): resumo do hotel em Markdown para
 * assistentes de IA (ChatGPT, Claude, Perplexity…), gerado no build a partir
 * de src/data/. Atualiza sozinho quando os dados do hotel mudam.
 */
export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  const { address, schedule } = hotel;

  const essentials = [
    `- Endereço: ${fullAddress}${address.postalCode ? `, CEP ${address.postalCode}` : ''}, Brasil`,
    `- Telefone e WhatsApp da recepção: ${hotel.phone.display}`,
    hotel.email && `- E-mail: ${hotel.email}`,
    `- Instagram: ${hotel.instagramHandle} (${hotel.instagram})`,
    `- Check-in: ${schedule.checkInPhrase} · Check-out: ${schedule.checkOutPhrase} · Recepção: ${schedule.reception}`,
    `- Avaliações: ${formatScore(reviews.booking.score)}/${reviews.booking.scale} no ${reviews.booking.platform} e ${formatScore(reviews.google.score)}/${reviews.google.scale} no ${reviews.google.platform} (consultadas em ${reviews.checkedAt})`,
    `- Como reservar: pelo WhatsApp (${buildWhatsAppUrl()}), pelo telefone ${hotel.phone.display} ou pelo Booking.com (${hotel.bookingUrl})`,
    `- Café da manhã: ${flags.breakfastIncluded ? 'incluído na diária, em estilo buffet' : 'servido em estilo buffet; a inclusão na tarifa deve ser confirmada com a recepção no momento da reserva'}`,
  ].filter(Boolean);

  const roomLines = rooms.map(
    (room) =>
      `- [${room.name}](${url('/acomodacoes/')}#${room.slug}): ${room.size} m², ${room.beds}, até ${room.guests} hóspedes. ${room.summary} Comodidades: ${room.amenities.join(', ')}.`,
  );

  const body = [
    `# ${hotel.name}`,
    '',
    `> ${hotel.description}`,
    '',
    `${hotel.tagline}. O hotel fica no bairro ${address.district}, uma região tranquila e residencial de ${address.city} (${address.stateName}), no Sul de Minas, com acesso prático à cidade e à região de Varginha. Valores e disponibilidade não são publicados no site: são informados pela recepção.`,
    '',
    '## Informações essenciais',
    '',
    ...essentials,
    '',
    '## Acomodações',
    '',
    ...roomLines,
    '',
    '## Comodidades',
    '',
    ...amenities.map((a) => `- ${a.title}: ${a.text}`),
    '',
    '## Páginas do site',
    '',
    ...sitePages.map((page) => `- [${page.title}](${url(page.path)}): ${page.summary}`),
    '',
    '## Perguntas frequentes',
    '',
    ...faq.flatMap((item) => [`### ${item.question}`, '', item.answer, '']),
    '## Optional',
    '',
    `- [Instagram ${hotel.instagramHandle}](${hotel.instagram}): fotos e novidades do hotel`,
    `- [Booking.com](${hotel.bookingUrl}): reservas online e avaliações de hóspedes`,
    `- [Como chegar (Google Maps)](${hotel.directionsUrl}): rota até o hotel`,
    `- [Sitemap](${url('/sitemap.xml')}): lista completa das páginas`,
    '',
  ].join('\n');

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
