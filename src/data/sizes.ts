/** Medidas en cm. Filas: [talle, largo, ancho]. PDF páginas 13 y 14. */
export const sizeTables = [
  {
    id: 'algodon',
    title: 'Remeras de algodón y chombas',
    short: 'Algodón y chombas',
    fit: 'Clásica',
    page: 13,
    rows: [
      ['4', 44, 32], ['6', 47, 36], ['8', 49, 37], ['10', 52, 38], ['12', 57, 42], ['14', 61, 44], ['16', 66, 46],
      ['S', 68, 48], ['M', 73, 50], ['L', 77, 52], ['XL', 79, 57], ['2XL', 80, 63], ['3XL', 82, 67],
    ],
  },
  {
    id: 'oversize',
    title: 'Remeras oversize',
    short: 'Oversize',
    fit: 'Oversize',
    page: 14,
    rows: [
      ['4', 50, 32], ['6', 54, 34], ['8', 58, 36], ['10', 62, 40], ['12', 66, 42], ['14', 68, 46], ['16', 70, 48],
      ['S', 72, 52], ['M', 74, 58], ['L', 76, 60], ['XL', 78, 64], ['2XL', 80, 70],
    ],
  },
] as const;

/** PDF página 10, «Talles especiales». */
export const specialSizes = ['2XL', '3XL'] as const;
export const specialSizeNote = 'A partir del 2XL es considerado talle especial y tiene un costo diferente.';
