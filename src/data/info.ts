/** Textos institucionales del PDF (páginas 2, 8 y 9 a 12), tal como figuran. */

export const intro = {
  /** Página 2 */
  title: 'Leemos tus ideas',
  paragraphs: [
    'Si hay algún producto que no se encuentre en este catálogo, ¡CONSULTANOS!',
    'Tu creatividad nos alimenta, nos desafía y nos encanta.',
    'Animate a hacer tu idea realidad. ¿Empezamos?',
  ],
};

export const stand = {
  /** Página 8 */
  kicker: 'Consultá por el servicio de',
  title: 'Stand creativo',
  lead: 'Que el souvenir de tu fiesta sea un recuerdo único.',
  body: 'Personalizá productos en el momento y que tus invitados recuerden tu evento para siempre!',
};

export interface Clarification {
  title: string;
  paragraphs: string[];
}

/** Páginas 9 a 12, «Algunas aclaraciones*». */
export const clarifications: { group: string; page: number; items: Clarification[] }[] = [
  {
    group: 'Compras y productos',
    page: 9,
    items: [
      {
        title: 'Modelos y colores',
        paragraphs: [
          'Contamos con más opciones de modelos y colores, por lo que podés consultarnos por las alternativas disponibles.',
        ],
      },
      {
        title: 'Modalidad de compra',
        paragraphs: ['Trabajamos tanto por unidad como por cantidad, con opciones de compra minorista y mayorista.'],
      },
    ],
  },
  {
    group: 'Diseños personalizados y talles',
    page: 10,
    items: [
      {
        title: 'Propuestas y modificaciones',
        paragraphs: [
          'Si no contás con un diseño definido, te ofrecemos dos propuestas iniciales. Una vez seleccionada, se incluyen hasta dos instancias de modificaciones sin cargo adicional. A partir de la tercera modificación, se aplicará un costo extra por el trabajo de diseño.',
        ],
      },
      {
        title: 'Creación de diseños desde cero',
        paragraphs: [
          'Si solicitás un diseño personalizado que deba ser desarrollado íntegramente por nuestro equipo, el trabajo se realizará con una seña previa obligatoria.',
        ],
      },
      {
        title: 'Talles especiales',
        paragraphs: ['A partir del 2XL es considerado talle especial y tiene un costo diferente.'],
      },
    ],
  },
  {
    group: 'Archivos y calidad de impresión',
    page: 11,
    items: [
      {
        title: 'Formato de los archivos',
        paragraphs: [
          'El diseño deberá ser enviado preferentemente en PNG con fondo transparente y 300 DPI de resolución (podés consultar por otros formatos compatibles).',
          'Los diseños deben tener buena nitidez, sin pixelaciones, desenfoques ni bordes deteriorados.',
        ],
      },
      {
        title: 'Calidad de los archivos',
        paragraphs: [
          'En caso de utilizar imágenes descargadas de internet o generadas con IA, no garantizamos ni nos responsabilizamos por la calidad del resultado final.',
        ],
      },
    ],
  },
  {
    group: 'Confirmaciones y aprobaciones',
    page: 12,
    items: [
      {
        title: 'Renders y muestras digitales',
        paragraphs: ['Los renders del producto se realizarán y enviarán únicamente una vez recibida la seña correspondiente.'],
      },
      {
        title: 'Aprobación final del diseño',
        paragraphs: [
          'Una vez que el cliente aprueba el diseño final, se considera confirmada su conformidad con la propuesta. Cualquier modificación solicitada posteriormente podrá implicar un costo adicional.',
        ],
      },
      {
        title: 'Revisión de la información',
        paragraphs: [
          'Antes de aprobar el diseño y autorizar la impresión, es responsabilidad del cliente verificar que todos los datos sean correctos: nombres, fechas, textos, colores, imágenes y demás detalles solicitados.',
          'Una vez aprobado el diseño, no nos responsabilizamos por errores en la información proporcionada y validada por el cliente.',
        ],
      },
    ],
  },
];

/** Opciones de diseño que se eligen en cada ficha, con la condición del PDF que aplica. */
export const designOptions = [
  {
    id: 'listo',
    label: 'Ya tengo mi diseño',
    message: 'tengo mi diseño listo',
    hint: 'Mandalo preferentemente en PNG con fondo transparente y 300 DPI de resolución (podés consultar por otros formatos compatibles).',
  },
  {
    id: 'propuestas',
    label: 'Necesito propuestas',
    message: 'no tengo un diseño definido, quiero ver propuestas',
    hint: 'Te ofrecemos dos propuestas iniciales. Una vez seleccionada, se incluyen hasta dos instancias de modificaciones sin cargo adicional.',
  },
  {
    id: 'cero',
    label: 'Diseño desde cero',
    message: 'quiero un diseño desarrollado desde cero',
    hint: 'El diseño desarrollado íntegramente por el equipo se realiza con una seña previa obligatoria.',
  },
] as const;

export type DesignId = (typeof designOptions)[number]['id'];

/** Recorrido de trabajo armado con las aclaraciones de las páginas 9 a 12. */
export const steps = [
  { n: '01', title: 'Elegí y consultá', text: 'Por unidad o por cantidad. En la ficha marcás talles y opciones, y el mensaje de WhatsApp sale listo.' },
  { n: '02', title: 'Diseño', text: 'Mandá tu archivo en PNG a 300 DPI, o pedí dos propuestas iniciales con hasta dos instancias de cambios sin cargo.' },
  { n: '03', title: 'Seña y render', text: 'Los renders del producto se realizan y envían una vez recibida la seña correspondiente.' },
  { n: '04', title: 'Aprobás', text: 'Revisás nombres, fechas, textos, colores e imágenes, y autorizás la impresión.' },
] as const;
