/** Lógica de fichas y de "Mi consulta", sin DOM, para poder probarla con `npm test`. */
import { contact } from '../data/contact.ts';
import type { Ask, Product, SizeTableId } from '../data/catalog.ts';
import { designOptions, type DesignId } from '../data/info.ts';
import { sizeTables } from '../data/sizes.ts';

export interface QuoteOptions {
  /** Solo si el producto tiene más de una tabla (remera: clásica u oversize). */
  fit?: SizeTableId;
  /** Cantidad por talle de la tabla activa, en el orden de la tabla: { S: 3, M: 5 }. */
  sizes?: Record<string, number>;
  /** Talles escritos a mano, para productos con talles sin tabla en el PDF. */
  sizeText?: string;
  color?: string;
  design?: DesignId;
}

export interface QuoteItem extends QuoteOptions {
  id: string;
  qty: number;
}

export const STORAGE_KEY = 'px-consulta-v3';
export const MAX_QTY = 9999;
export const MAX_TEXT = 60;
/** Sobre este largo de URL algunas apps fallan: se ofrece copiar el texto completo. */
export const MAX_URL_LENGTH = 3000;

const askOrder: Ask[] = ['talles', 'modelos', 'colores'];

export function clampQty(value: unknown): number {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(n, MAX_QTY);
}

const cleanText = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const text = value.replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);
  return text || undefined;
};

/** Tabla activa de un producto según el corte elegido. */
export function activeTable(product: Product, fit?: SizeTableId) {
  if (!product.sizeTables?.length) return undefined;
  const id = fit && product.sizeTables.includes(fit) ? fit : product.sizeTables[0];
  return sizeTables.find((t) => t.id === id);
}

/** Deja solo opciones que aplican al producto, con valores válidos. */
export function sanitizeOptions(product: Product, raw: unknown): QuoteOptions {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const out: QuoteOptions = {};
  const tables = product.sizeTables ?? [];

  if (tables.length > 1 && typeof src.fit === 'string' && tables.includes(src.fit as SizeTableId)) {
    out.fit = src.fit as SizeTableId;
  }
  const table = activeTable(product, out.fit);
  if (table && src.sizes && typeof src.sizes === 'object' && !Array.isArray(src.sizes)) {
    const given = src.sizes as Record<string, unknown>;
    const sizes: Record<string, number> = {};
    for (const [size] of table.rows) {
      const n = Math.floor(Number(given[size]));
      if (Number.isFinite(n) && n > 0) sizes[size] = Math.min(n, MAX_QTY);
    }
    if (Object.keys(sizes).length) out.sizes = sizes;
  }
  if (!table && product.asks.includes('talles')) {
    const sizeText = cleanText(src.sizeText);
    if (sizeText) out.sizeText = sizeText;
  }
  if (product.asks.includes('colores')) {
    const color = cleanText(src.color);
    if (color) out.color = color;
  }
  if (designOptions.some((d) => d.id === src.design)) out.design = src.design as DesignId;
  return out;
}

/** Lo que la ficha invita a consultar y la persona todavía no eligió. */
export function pendingFor(product: Product, opts: QuoteOptions = {}): Ask[] {
  return askOrder.filter((ask) => {
    if (!product.asks.includes(ask)) return false;
    if (ask === 'talles') return !sizeTotal(opts) && !opts.sizeText;
    if (ask === 'colores') return !opts.color;
    return true;
  });
}

/** Suma de unidades por talle (0 si no se eligieron talles). */
export function sizeTotal(opts: QuoteOptions = {}): number {
  return Object.values(opts.sizes ?? {}).reduce((a, n) => a + n, 0);
}

/** "a", "a y b", "a, b y c" */
export function joinEs(words: string[]): string {
  if (words.length < 2) return words.join('');
  return `${words.slice(0, -1).join(', ')} y ${words.at(-1)}`;
}

export function describeOptions(_product: Product, opts: QuoteOptions = {}): string[] {
  const out: string[] = [];
  if (opts.fit) out.push(`Corte: ${opts.fit === 'oversize' ? 'oversize' : 'clásico'}`);
  const sizes = Object.entries(opts.sizes ?? {});
  if (sizes.length) out.push(`${sizes.length > 1 ? 'Talles' : 'Talle'}: ${sizes.map(([s, n]) => `${s} × ${n}`).join(', ')}`);
  if (opts.sizeText) out.push(`Talles: ${opts.sizeText}`);
  if (opts.color) out.push(`Color: ${opts.color}`);
  const design = designOptions.find((d) => d.id === opts.design);
  if (design) out.push(`Diseño: ${design.message}`);
  return out;
}

const closingQuestion = (pending: Ask[], pronoun: Product['pronoun']) =>
  pending.length
    ? `¿Me pasás opciones de ${joinEs(pending)} y presupuesto para personalizar${pronoun}?`
    : `¿Me pasás presupuesto para personalizar${pronoun}?`;

/** Para quién es la consulta (patrón «Para mí / Para mi empresa»). */
export const purposes = [
  { id: 'personal', label: 'Para mí', message: 'para mí' },
  { id: 'empresa', label: 'Mi empresa', message: 'para mi empresa o equipo' },
  { id: 'evento', label: 'Un evento', message: 'para un evento' },
] as const;
export type PurposeId = (typeof purposes)[number]['id'];
export const isPurpose = (v: unknown): v is PurposeId => purposes.some((p) => p.id === v);
const purposeLine = (purpose?: PurposeId) => {
  const p = purposes.find((x) => x.id === purpose);
  return p ? [`Es ${p.message}.`] : [];
};

const noteLines = (note: string) => (note.trim() ? ['', `Observación: ${note.trim()}`] : []);

/** Consulta desde una ficha: nombre del producto, lo que ya eligió y lo que falta definir. */
export function buildProductMessage(
  product: Product,
  qty: number,
  opts: QuoteOptions = {},
  note = '',
  purpose?: PurposeId,
): string {
  const details = [`Cantidad aproximada: ${clampQty(qty)}`, ...describeOptions(product, opts)];
  return [
    [`Hola, ${contact.firstName}. Vi ${product.mention} en el catálogo de ${contact.brand}.`, ...purposeLine(purpose)].join(' '),
    '',
    ...details.map((d) => `• ${d}`),
    '',
    closingQuestion(pendingFor(product, opts), product.pronoun),
    ...noteLines(note),
  ].join('\n');
}

/** Consulta con varios productos: lista, cantidades, opciones elegidas y lo que queda por definir. */
export function buildQuoteMessage(lines: { product: Product; item: QuoteItem }[], note = '', purpose?: PurposeId): string {
  let anyPending = false;
  const body = lines.flatMap(({ product, item }) => {
    const rows = [`• ${product.name} — cantidad aproximada: ${clampQty(item.qty)}`];
    const chosen = describeOptions(product, item);
    if (chosen.length) rows.push(`   ${chosen.join(' · ')}`);
    const pending = pendingFor(product, item);
    if (pending.length) {
      anyPending = true;
      rows.push(`   Por definir: ${joinEs(pending)}`);
    }
    return rows;
  });
  return [
    [`Hola, ${contact.firstName}. Quiero pedir una cotización en ${contact.brand}.`, ...purposeLine(purpose)].join(' '),
    '',
    ...body,
    '',
    anyPending ? '¿Me pasás presupuesto y opciones para lo que queda por definir?' : '¿Me pasás presupuesto?',
    ...noteLines(note),
    '',
    '¡Gracias!',
  ].join('\n');
}

/** Tolera JSON roto, formatos viejos, IDs que ya no existen, opciones inválidas y duplicados. */
export function parseStored(raw: string | null, byId: ReadonlyMap<string, Product>): QuoteItem[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const seen = new Set<string>();
  const items: QuoteItem[] = [];
  for (const entry of data) {
    if (!entry || typeof entry !== 'object') continue;
    const id = (entry as { id?: unknown }).id;
    const product = typeof id === 'string' ? byId.get(id) : undefined;
    if (!product || seen.has(product.id)) continue;
    seen.add(product.id);
    items.push({ id: product.id, qty: clampQty((entry as { qty?: unknown }).qty), ...sanitizeOptions(product, entry) });
  }
  return items;
}
