/**
 * Fuente única del catálogo. Origen: "Catalogo A4 Proyecto X V4.pdf".
 * `page` es la página del PDF de donde sale cada ficha.
 * Cada `id` debe tener su imagen en src/assets/products/<id>.png
 */

export const categories = [
  { id: 'indumentaria', name: 'Indumentaria', short: 'Indumentaria', page: 3 },
  { id: 'bazar', name: 'Bazar', short: 'Bazar', page: 6 },
  { id: 'oficina', name: 'Oficina / Empresariales', short: 'Oficina', page: 7 },
] as const;

export type CategoryId = (typeof categories)[number]['id'];
export type SizeTableId = 'algodon' | 'oversize';
/** Lo que la ficha del PDF invita a consultar. Si la persona no lo eligió, se pide por WhatsApp. */
export type Ask = 'talles' | 'modelos' | 'colores';

export interface Product {
  id: string;
  /** Nombre visible y el que viaja en el mensaje de WhatsApp. */
  name: string;
  /** Cómo se nombra dentro de una oración: "Vi la remera de algodón…" */
  mention: string;
  /** Pronombre para "¿Me pasás opciones y presupuesto para personalizar…?" */
  pronoun: 'lo' | 'la' | 'los' | 'las';
  category: CategoryId;
  /** Aclaración de la ficha, tal como figura en el PDF. */
  note?: string;
  asks: Ask[];
  page: number;
  /** Tablas de talles que aplican. La primera es la predeterminada. */
  sizeTables?: SizeTableId[];
  /** Ocupa más lugar en la grilla de escritorio. */
  feature?: boolean;
}

const tallesColores = { note: 'Consultá por talles y colores', asks: ['talles', 'colores'] as Ask[] };
const modelosColores = { note: 'Consultá por modelos y colores', asks: ['modelos', 'colores'] as Ask[] };
const none = { asks: [] as Ask[] };

export const products: Product[] = [
  { id: 'buzo', name: 'Buzo', mention: 'el buzo', pronoun: 'lo', category: 'indumentaria', ...tallesColores, page: 3 },
  { id: 'remera-algodon', name: 'Remera de algodón', mention: 'la remera de algodón', pronoun: 'la', category: 'indumentaria', ...tallesColores, page: 3, sizeTables: ['algodon', 'oversize'], feature: true },
  { id: 'chomba', name: 'Chomba', mention: 'la chomba', pronoun: 'la', category: 'indumentaria', ...tallesColores, page: 3, sizeTables: ['algodon'] },
  { id: 'gorra-trucker', name: 'Gorra trucker', mention: 'la gorra trucker', pronoun: 'la', category: 'indumentaria', note: 'Consultá por colores u otros modelos', asks: ['modelos', 'colores'], page: 3 },
  { id: 'piluso', name: 'Piluso', mention: 'el piluso', pronoun: 'lo', category: 'indumentaria', ...tallesColores, page: 4 },
  { id: 'medias-altas', name: 'Medias altas', mention: 'las medias altas', pronoun: 'las', category: 'indumentaria', ...tallesColores, page: 4 },
  { id: 'medias-tres-cuartos', name: 'Medias ¾ o soquetes', mention: 'las medias ¾ o soquetes', pronoun: 'las', category: 'indumentaria', ...tallesColores, page: 4 },
  { id: 'delantal', name: 'Delantal', mention: 'el delantal', pronoun: 'lo', category: 'indumentaria', ...none, page: 4 },
  { id: 'body-bebe', name: 'Body bebé', mention: 'el body bebé', pronoun: 'lo', category: 'indumentaria', ...tallesColores, page: 5 },
  { id: 'babero', name: 'Babero', mention: 'el babero', pronoun: 'lo', category: 'indumentaria', ...modelosColores, page: 5 },
  { id: 'tote-bag', name: 'Tote bags', mention: 'las tote bags', pronoun: 'las', category: 'indumentaria', ...none, page: 5 },
  { id: 'bandera', name: 'Bandera personalizada', mention: 'la bandera personalizada', pronoun: 'la', category: 'indumentaria', ...none, page: 5 },

  { id: 'taza', name: 'Taza', mention: 'la taza', pronoun: 'la', category: 'bazar', ...modelosColores, page: 6, feature: true },
  { id: 'mate', name: 'Mate', mention: 'el mate', pronoun: 'lo', category: 'bazar', ...modelosColores, page: 6 },
  { id: 'vaso-termico', name: 'Vaso térmico', mention: 'el vaso térmico', pronoun: 'lo', category: 'bazar', ...modelosColores, page: 6 },
  { id: 'botellas', name: 'Botellas', mention: 'las botellas', pronoun: 'las', category: 'bazar', ...modelosColores, page: 6 },
  { id: 'vaso', name: 'Vaso', mention: 'el vaso', pronoun: 'lo', category: 'bazar', ...modelosColores, page: 6 },
  { id: 'jarro-chopp', name: 'Jarro chopp', mention: 'el jarro chopp', pronoun: 'lo', category: 'bazar', ...modelosColores, page: 6 },

  { id: 'bolsa-friselina', name: 'Bolsa de friselina', mention: 'la bolsa de friselina', pronoun: 'la', category: 'oficina', ...none, page: 7 },
  { id: 'stickers-dtf-uv', name: 'Stickers DTF UV personalizados', mention: 'los stickers DTF UV personalizados', pronoun: 'los', category: 'oficina', ...none, page: 7, feature: true },
  { id: 'almohadon', name: 'Almohadón', mention: 'el almohadón', pronoun: 'lo', category: 'oficina', ...none, page: 7 },
  { id: 'llavero-medallas', name: 'Llavero o medallas', mention: 'el llavero o las medallas', pronoun: 'los', category: 'oficina', ...none, page: 7 },
  { id: 'bolsa-lienzo', name: 'Bolsa de lienzo', mention: 'la bolsa de lienzo', pronoun: 'la', category: 'oficina', ...none, page: 7 },
  { id: 'bandas-egresados', name: 'Bandas de egresados', mention: 'las bandas de egresados', pronoun: 'las', category: 'oficina', ...none, page: 7 },
];

