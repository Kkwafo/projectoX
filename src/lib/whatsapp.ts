import { contact } from '../data/contact.ts';
import type { Product } from '../data/catalog.ts';

const base = `https://wa.me/${contact.whatsappNumber}`;
const hi = `Hola, ${contact.firstName}.`;

/** Codifica el mensaje una sola vez. Sin texto, abre el chat vacío. */
export const waLink = (text?: string): string => (text ? `${base}?text=${encodeURIComponent(text)}` : base);

export const messages = {
  general: `${hi} Vi la web de ${contact.brand} y quiero hacer una consulta sobre productos personalizados.`,
  idea: `${hi} Tengo una idea para un producto que no vi en el catálogo de ${contact.brand}. ¿Te la cuento?`,
  stand: [
    `${hi} Quiero consultar por el stand creativo de ${contact.brand} para mi evento.`,
    '',
    'Fecha del evento: ',
    'Localidad: ',
    'Cantidad aproximada de invitados: ',
  ].join('\n'),
  empresa: [
    `${hi} Quiero cotizar productos personalizados de ${contact.brand} para mi empresa o equipo.`,
    '',
    'Productos: ',
    'Cantidad aproximada: ',
    'Fecha en que los necesito: ',
  ].join('\n'),
  product: (p: Product) =>
    `${hi} Vi ${p.mention} en el catálogo de ${contact.brand}. ¿Me pasás opciones y presupuesto para personalizar${p.pronoun}?`,
};
