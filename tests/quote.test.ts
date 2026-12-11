import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import {
  buildProductMessage,
  buildQuoteMessage,
  joinEs,
  parseStored,
  pendingFor,
  sanitizeOptions,
  sizeTotal,
  type QuoteItem,
} from '../src/lib/quote.ts';
import { messages, waLink } from '../src/lib/whatsapp.ts';
import { categories, products } from '../src/data/catalog.ts';
import { sizeTables } from '../src/data/sizes.ts';
import { clarifications } from '../src/data/info.ts';

const byId = new Map(products.map((p) => [p.id, p]));
const get = (id: string) => byId.get(id)!;
const decode = (url: string) => new URL(url).searchParams.get('text');

test('24 fichas con IDs únicos, imagen y reparto 12/6/6', () => {
  assert.equal(products.length, 24);
  assert.equal(byId.size, 24);
  assert.deepEqual(categories.map((c) => products.filter((p) => p.category === c.id).length), [12, 6, 6]);
  for (const p of products) assert.ok(existsSync(`src/assets/products/${p.id}.png`), p.id);
});

test('tablas de talles completas y fieles al PDF', () => {
  assert.deepEqual(sizeTables.map((t) => t.rows.length), [13, 12]);
  assert.deepEqual(sizeTables[0].rows.at(-1), ['3XL', 82, 67]);
  assert.deepEqual(sizeTables[1].rows.at(-1), ['2XL', 80, 70]);
  assert.deepEqual(sizeTables[1].rows[0], ['4', 50, 32]);
});

test('aclaraciones: 4 grupos y 10 puntos, como en las páginas 9 a 12', () => {
  assert.equal(clarifications.length, 4);
  assert.equal(clarifications.flatMap((g) => g.items).length, 10);
});

test('datos guardados inválidos no rompen', () => {
  for (const raw of [null, '', '{', '{}', '42', '[null,1,"x"]']) assert.deepEqual(parseStored(raw, byId), []);
  assert.deepEqual(
    parseStored(
      '[{"id":"mate","qty":"3","color":"  negro  ","sizes":{"M":2}},{"id":"mate","qty":9},{"id":"no"},{"id":"taza","qty":-5,"design":"otro"}]',
      byId,
    ),
    [{ id: 'mate', qty: 3, color: 'negro' }, { id: 'taza', qty: 1 }],
  );
});

test('opciones: solo las que aplican y con talles válidos para el corte', () => {
  const remera = get('remera-algodon');
  assert.deepEqual(sanitizeOptions(remera, { fit: 'oversize', sizes: { '3XL': 2, M: 5, S: '3', zz: 1, L: 0 } }), {
    fit: 'oversize',
    sizes: { S: 3, M: 5 },
  });
  assert.deepEqual(sanitizeOptions(get('chomba'), { fit: 'oversize', sizes: { '3XL': 1 } }), { sizes: { '3XL': 1 } });
  assert.deepEqual(sanitizeOptions(get('buzo'), { sizeText: 'M y L', sizes: { M: 1 } }), { sizeText: 'M y L' });
  assert.deepEqual(sanitizeOptions(remera, { sizes: ['M'] }), {}, 'formato viejo de lista se ignora');
  assert.equal(sizeTotal({ sizes: { S: 3, M: 5 } }), 8);
  assert.deepEqual(sanitizeOptions(get('delantal'), { color: 'rojo', sizeText: 'M' }), {});
  assert.deepEqual(pendingFor(get('buzo'), { sizeText: 'M' }), ['colores']);
  assert.deepEqual(pendingFor(get('gorra-trucker')), ['modelos', 'colores']);
  assert.equal(joinEs(['talles', 'modelos', 'colores']), 'talles, modelos y colores');
});

test('ficha sin opciones: pide talles y colores', () => {
  const remera = get('remera-algodon');
  assert.equal(
    buildProductMessage(remera, 1),
    [
      'Hola, Carla. Vi la remera de algodón en el catálogo de Proyecto X.',
      '',
      '• Cantidad aproximada: 1',
      '',
      '¿Me pasás opciones de talles y colores y presupuesto para personalizarla?',
    ].join('\n'),
  );
});

test('ficha con opciones: incluye lo elegido y pide solo lo que falta', () => {
  const remera = get('remera-algodon');
  const text = buildProductMessage(remera, 12, { fit: 'oversize', sizes: { M: 10, '2XL': 2 }, design: 'listo' }, ' Para el 20/12 ');
  assert.equal(
    text,
    [
      'Hola, Carla. Vi la remera de algodón en el catálogo de Proyecto X.',
      '',
      '• Cantidad aproximada: 12',
      '• Corte: oversize',
      '• Talles: M × 10, 2XL × 2',
      '• Diseño: tengo mi diseño listo',
      '',
      '¿Me pasás opciones de colores y presupuesto para personalizarla?',
      '',
      'Observación: Para el 20/12',
    ].join('\n'),
  );
  assert.equal(decode(waLink(text)), text);
  const listo = buildProductMessage(get('almohadon'), 3);
  assert.ok(listo.endsWith('¿Me pasás presupuesto para personalizarlo?'));
});

test('consulta con varios productos: lista, cantidades, opciones y codificación única', () => {
  const items: QuoteItem[] = [
    { id: 'remera-algodon', qty: 10, sizes: { S: 4, M: 6 }, color: 'negro' },
    { id: 'medias-tres-cuartos', qty: 2 },
    { id: 'almohadon', qty: 5, design: 'propuestas' },
  ];
  const text = buildQuoteMessage(
    items.map((item) => ({ product: get(item.id), item })),
    '  Logo & año #1 100%  ',
  );
  assert.equal(
    text,
    [
      'Hola, Carla. Quiero pedir una cotización en Proyecto X.',
      '',
      '• Remera de algodón — cantidad aproximada: 10',
      '   Talles: S × 4, M × 6 · Color: negro',
      '• Medias ¾ o soquetes — cantidad aproximada: 2',
      '   Por definir: talles y colores',
      '• Almohadón — cantidad aproximada: 5',
      '   Diseño: no tengo un diseño definido, quiero ver propuestas',
      '',
      '¿Me pasás presupuesto y opciones para lo que queda por definir?',
      '',
      'Observación: Logo & año #1 100%',
      '',
      '¡Gracias!',
    ].join('\n'),
  );
  const url = waLink(text);
  assert.ok(url.startsWith('https://wa.me/5493516885451?text='));
  assert.equal(decode(url), text);
  assert.ok(url.includes('100%25') && !url.includes('%2525'), 'el % se codifica una sola vez');
  assert.ok(!buildQuoteMessage([{ product: get('mate'), item: { id: 'mate', qty: 1 } }]).includes('Observación'));
});

test('«Es para» se suma a la primera línea en ficha y consulta', () => {
  const taza = get('taza');
  assert.ok(buildProductMessage(taza, 30, {}, '', 'empresa').startsWith('Hola, Carla. Vi la taza en el catálogo de Proyecto X. Es para mi empresa o equipo.\n'));
  assert.ok(
    buildQuoteMessage([{ product: taza, item: { id: 'taza', qty: 30 } }], '', 'evento').startsWith(
      'Hola, Carla. Quiero pedir una cotización en Proyecto X. Es para un evento.\n',
    ),
  );
  assert.ok(!buildProductMessage(taza, 1).includes('Es para'));
});

test('mensajes de producto (sin JS), general y evento son distintos', () => {
  const remera = get('remera-algodon');
  assert.equal(
    decode(waLink(messages.product(remera))),
    'Hola, Carla. Vi la remera de algodón en el catálogo de Proyecto X. ¿Me pasás opciones y presupuesto para personalizarla?',
  );
  assert.notEqual(messages.general, messages.stand);
  assert.match(messages.stand, /Fecha del evento[\s\S]*Localidad[\s\S]*invitados/);
});
