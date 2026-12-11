/**
 * Efectos para mouse en pantallas grandes. Se carga en diferido desde app.ts
 * solo con puntero fino y sin preferencia de movimiento reducido.
 */

const hero = document.querySelector<HTMLElement>('.hero');
const stage = document.querySelector<HTMLElement>('[data-hero-stage]');

/* Portada: los productos siguen al mouse con distinta profundidad y un brillo lima acompaña. */
if (hero && stage) {
  let frame = 0;
  let px = 0;
  let py = 0;
  hero.addEventListener(
    'pointermove',
    (e) => {
      px = e.clientX;
      py = e.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = hero.getBoundingClientRect();
        const nx = (px - r.left) / r.width - 0.5;
        const ny = (py - r.top) / r.height - 0.5;
        stage.style.setProperty('--mx', String(Math.round(nx * -28)));
        stage.style.setProperty('--my', String(Math.round(ny * -22)));
        hero.style.setProperty('--gx', String(Math.round((nx + 0.5) * 100)));
        hero.style.setProperty('--gy', String(Math.round((ny + 0.5) * 100)));
      });
    },
    { passive: true },
  );
  hero.addEventListener('pointerleave', () => {
    stage.style.setProperty('--mx', '0');
    stage.style.setProperty('--my', '0');
  });
}

/* Botones magnéticos */
for (const el of document.querySelectorAll<HTMLElement>('[data-magnetic]')) {
  el.style.transition += ', translate 0.25s cubic-bezier(.2,.8,.2,1)';
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 10;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 8;
    el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  });
  el.addEventListener('pointerleave', () => {
    el.style.translate = '';
  });
}

/* Tarjetas: un reflejo de luz sigue al puntero sobre la foto. */
for (const grid of document.querySelectorAll<HTMLElement>('.grid')) {
  grid.addEventListener(
    'pointermove',
    (e) => {
      const media = (e.target as Element).closest<HTMLElement>('.card')?.querySelector<HTMLElement>('.card-media');
      if (!media) return;
      const r = media.getBoundingClientRect();
      media.style.setProperty('--px', `${e.clientX - r.left}px`);
      media.style.setProperty('--py', `${e.clientY - r.top}px`);
    },
    { passive: true },
  );
}

export {};
