import type { Photo } from './photos';
import { commonPhotos } from './photos';
import { pageHeroPhotos } from './heroes';
import { rooms } from './rooms';

/**
 * Páginas públicas e indexáveis do site, em ordem de importância.
 * Fonte única para o /sitemap.xml e o /llms.txt.
 * Ao criar uma página nova, inclua-a aqui. Páginas com `noindex`
 * (/bio, 404) ficam de fora.
 */
export interface SitePage {
  path: string;
  title: string;
  /** Uma frase sobre o conteúdo da página (usada no llms.txt). */
  summary: string;
  /** Fotos exibidas na página (sitemap de imagens do Google). */
  images: Photo[];
}

const roomCovers = rooms.flatMap((room) => room.photos.slice(0, 1));
const allRoomPhotos = rooms.flatMap((room) => room.photos);

export const sitePages: SitePage[] = [
  {
    path: '/',
    title: 'Início',
    summary: 'Apresentação do hotel, destaques, acomodações, avaliações e perguntas frequentes.',
    images: [...roomCovers, commonPhotos.recepcao],
  },
  {
    path: '/acomodacoes/',
    title: 'Acomodações',
    summary: 'Quarto Duplo, Quarto Deluxe e Suíte com Hidromassagem, com metragem, camas, comodidades e fotos.',
    images: allRoomPhotos,
  },
  {
    path: '/sobre/',
    title: 'O hotel',
    summary: 'História, proposta e diferenciais do Fratelli Premium Hotel.',
    images: [pageHeroPhotos.sobre],
  },
  {
    path: '/comodidades/',
    title: 'Comodidades',
    summary: 'Wi-Fi, estacionamento, recepção 24 horas, restaurante, serviço de quarto, elevador e outros serviços.',
    images: [pageHeroPhotos.comodidades],
  },
  {
    path: '/cafe-da-manha/',
    title: 'Café da manhã',
    summary: 'Café da manhã em estilo buffet e restaurante com culinária brasileira.',
    images: [commonPhotos.salaoCafe],
  },
  {
    path: '/localizacao/',
    title: 'Localização',
    summary: 'Endereço no bairro Jardim Paraíso, mapa, rotas e acesso pela região de Varginha.',
    images: [pageHeroPhotos.localizacao],
  },
  {
    path: '/avaliacoes/',
    title: 'Avaliações',
    summary: 'Notas no Booking.com e no Google e os pontos mais elogiados pelos hóspedes.',
    images: [pageHeroPhotos.avaliacoes],
  },
  {
    path: '/contato/',
    title: 'Contato e reservas',
    summary: 'WhatsApp, telefone, Booking.com, pedido de disponibilidade e dúvidas frequentes.',
    images: [pageHeroPhotos.contato],
  },
];
