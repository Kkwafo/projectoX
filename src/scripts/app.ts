import { categories, products, type Product, type SizeTableId } from '../data/catalog.ts';
import { designOptions } from '../data/info.ts';
import { sizeTables, specialSizeNote, specialSizes } from '../data/sizes.ts';
import {
  activeTable,
  buildProductMessage,
  buildQuoteMessage,
  clampQty,
  describeOptions,
  joinEs,
  MAX_URL_LENGTH,
  parseStored,
  pendingFor,
  sanitizeOptions,
  sizeTotal,
  STORAGE_KEY,
  isPurpose,
  type PurposeId,
  type QuoteItem,
  type QuoteOptions,
} from '../lib/quote.ts';
import { waLink } from '../lib/whatsapp.ts';

/* ---------- Utilidades ---------- */
const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel)!;
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];
const byId = new Map(products.map((p) => [p.id, p]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const desktop = matchMedia('(min-width: 900px)');
const special = new Set<string>(specialSizes);
const smooth = (): ScrollBehavior => (reduced.matches ? 'auto' : 'smooth');
const catName = (p: Product) => categories.find((c) => c.id === p.category)!.name;

function restart(el: Element, cls: string) {
  el.classList.remove(cls);
  void (el as HTMLElement).offsetWidth;
  el.classList.add(cls);
}

/** Clona la imagen ya cargada de una ficha del catálogo para reusar su srcset. */
function cloneProductPicture(id: string, sizes: string): HTMLElement | null {
  const source = document.querySelector<HTMLElement>(`.catalog [data-pic="${id}"]`) ?? document.querySelector<HTMLElement>(`[data-pic="${id}"]`);
  if (!source) return null;
  const pic = source.cloneNode(true) as HTMLElement;
  for (const el of $$<HTMLSourceElement | HTMLImageElement>('source, img', pic)) el.sizes = sizes;
  const img = $<HTMLImageElement>('img', pic);
  img.loading = 'eager';
  img.alt = '';
  return pic;
}

/* ---------- Avisos ---------- */
const toastRegion = $('[data-toasts]');
function toast(text: string, action?: { label: string; run: () => void }) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML =
    '<svg class="icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5l5 5L20 7"/></svg><span></span>';
  $('span', el).textContent = text;
  if (action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = action.label;
    b.addEventListener('click', () => {
      dismiss();
      action.run();
    });
    el.append(b);
  }
  // Una sola notificación a la vez: la nueva reemplaza a la anterior.
  for (const old of $$('.toast', toastRegion)) old.remove();
  // Con un panel modal abierto, el aviso va dentro del panel para que se pueda tocar.
  const host = $$<HTMLDialogElement>('dialog[open]').at(-1) ?? document.body;
  if (toastRegion.parentElement !== host) host.append(toastRegion);
  toastRegion.append(el);
  let timer = window.setTimeout(dismiss, action ? 5000 : 2800);
  el.addEventListener('pointerenter', () => clearTimeout(timer));
  el.addEventListener('pointerleave', () => (timer = window.setTimeout(dismiss, 2000)));
  function dismiss() {
    clearTimeout(timer);
    el.classList.add('is-out');
    el.addEventListener('animationend', () => el.remove(), { once: true });
    if (reduced.matches) el.remove();
  }
}

/* ---------- Diálogos ---------- */
const openers = new WeakMap<HTMLDialogElement, HTMLElement | null>();

function openDialog(dialog: HTMLDialogElement, opener?: Element | null) {
  if (dialog.open) return;
  openers.set(dialog, (opener as HTMLElement) ?? (document.activeElement as HTMLElement));
  dialog.style.removeProperty('--drag');
  dialog.showModal();
}

for (const dialog of $$<HTMLDialogElement>('dialog')) {
  dialog.addEventListener('close', () => {
    const opener = openers.get(dialog);
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  });
  // Toque en el fondo
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  for (const b of $$('[data-close-dialog]', dialog)) b.addEventListener('click', () => dialog.close());
}

/** Deslizar hacia abajo desde la manija o el encabezado cierra el panel (celular). */
for (const sheet of $$<HTMLDialogElement>('dialog.sheet')) {
  const handles = $$('[data-grip], .sheet-head', sheet);
  let startY = 0;
  let lastY = 0;
  let lastT = 0;
  let velocity = 0;
  let dragging = false;
  for (const handle of handles) {
    handle.addEventListener('pointerdown', (e) => {
      if (desktop.matches || (e.target as Element).closest('button, a, input')) return;
      dragging = true;
      startY = lastY = e.clientY;
      lastT = e.timeStamp;
      velocity = 0;
      handle.setPointerCapture(e.pointerId);
      sheet.classList.add('is-dragging');
    });
    handle.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dy = Math.max(0, e.clientY - startY);
      velocity = (e.clientY - lastY) / Math.max(1, e.timeStamp - lastT);
      lastY = e.clientY;
      lastT = e.timeStamp;
      sheet.style.setProperty('--drag', `${dy}px`);
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      sheet.classList.remove('is-dragging');
      const dy = lastY - startY;
      if (dy > 110 || velocity > 0.6) sheet.close();
      else sheet.style.setProperty('--drag', '0px');
    };
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  }
}

/* ---------- Encabezado, barra inferior y navegación ---------- */
const header = $('[data-header]');
const dock = document.querySelector<HTMLElement>('[data-dock]');
const heroActions = $('.hero-actions');

const onScroll = () => header.classList.toggle('is-solid', scrollY > 24);
let scrollQueued = false;
addEventListener(
  'scroll',
  () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      onScroll();
    });
  },
  { passive: true },
);
onScroll();

new IntersectionObserver(([entry]) => {
  dock?.classList.toggle('is-visible', !entry.isIntersecting && entry.boundingClientRect.top < 0);
}).observe(heroActions);

const navLinks = $$<HTMLAnchorElement>('[data-nav]');
const navObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const a of navLinks) {
        const on = a.hash === `#${entry.target.id}`;
        a.classList.toggle('is-current', on);
        if (on) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }
    }
  },
  { rootMargin: '-45% 0px -50% 0px' },
);
for (const a of navLinks) {
  const target = document.querySelector(a.hash);
  if (target) navObserver.observe(target);
}

const menu = $<HTMLDialogElement>('#menu-dialog');
$('[data-open-menu]').addEventListener('click', (e) => {
  // Marca la sección donde está la persona («Estás acá»).
  const current = navLinks.find((a) => a.classList.contains('is-current'))?.hash;
  for (const link of $$<HTMLAnchorElement>('[data-menu-link]', menu)) {
    const on = link.hash === current;
    link.classList.toggle('is-current', on);
    if (on) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  openDialog(menu, e.currentTarget as Element);
});

/** Cierra el menú y ejecuta la acción cuando el contenido ya está visible. */
function fromMenu(run: () => void) {
  openers.set(menu, null);
  menu.close();
  requestAnimationFrame(run);
}
for (const link of $$<HTMLAnchorElement>('[data-menu-link]', menu)) {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    openers.set(menu, null);
    menu.close();
    const target = document.querySelector<HTMLElement>(link.hash);
    requestAnimationFrame(() => {
      target?.scrollIntoView({ behavior: smooth() });
      history.pushState(null, '', link.hash);
    });
  });
}

/* ---------- Filtros del catálogo ---------- */
const filterBar = $('[data-filters]');
const filterButtons = $$<HTMLButtonElement>('[data-filter]', filterBar);
const filterInk = $('[data-filter-ink]');
const families = $$('[data-family]');
const filterStatus = $('[data-filter-status]');

function moveInk(button: HTMLElement) {
  filterInk.style.setProperty('--x', `${button.offsetLeft}px`);
  filterInk.style.setProperty('--w', `${button.offsetWidth}px`);
}

/* Búsqueda: sin acentos ni mayúsculas, y tolera plurales («remeras» encuentra «remera»). */
const normalize = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const searchInput = $<HTMLInputElement>('[data-search]');
const searchEmpty = $('[data-search-empty]');
const cards = $$('[data-product]', $('.catalog-body'));
const cardText = new Map(cards.map((c) => [c, normalize(c.dataset.searchText ?? '')]));
const currentFilter = () => filterButtons.find((b) => b.getAttribute('aria-pressed') === 'true')!.dataset.filter!;

function matches(card: HTMLElement, query: string) {
  if (!query) return true;
  const text = cardText.get(card)!;
  return query.split(' ').every((word) => text.includes(word) || (word.length > 3 && text.includes(word.replace(/e?s$/, ''))));
}

function applyFilter(filter: string) {
  const query = normalize(searchInput.value);
  let shown = 0;
  for (const family of families) {
    const inFamily = filter === 'todo' || family.dataset.family === filter;
    let visible = 0;
    for (const card of $$('[data-product]', family)) {
      const on = inFamily && matches(card, query);
      card.hidden = !on;
      if (on) visible++;
    }
    family.hidden = visible === 0;
    const count = family.querySelector('.family-count');
    if (count) count.textContent = `${visible} ${visible === 1 ? 'producto' : 'productos'}`;
    shown += visible;
  }
  searchEmpty.hidden = shown > 0;
  if (!shown) {
    $('[data-search-term]').textContent = searchInput.value.trim();
    $<HTMLAnchorElement>('[data-search-wa]').href = waLink(
      `Hola, Carla. Busqué «${searchInput.value.trim()}» en el catálogo de Proyecto X y no lo encontré. ¿Lo pueden personalizar?`,
    );
  }
  return shown;
}

let searchTimer = 0;
searchInput.addEventListener('input', () => {
  // Buscar recorre todas las familias.
  if (searchInput.value && currentFilter() !== 'todo') {
    for (const b of filterButtons) b.setAttribute('aria-pressed', String(b.dataset.filter === 'todo'));
    moveInk(filterButtons[0]);
  }
  const shown = applyFilter('todo');
  clearTimeout(searchTimer);
  searchTimer = window.setTimeout(() => {
    filterStatus.textContent = searchInput.value.trim() ? `${shown} ${shown === 1 ? 'producto' : 'productos'} para «${searchInput.value.trim()}».` : '';
  }, 400);
});
$('[data-search-clear]').addEventListener('click', () => {
  searchInput.value = '';
  applyFilter(currentFilter());
  searchInput.focus();
});

function selectFilter(button: HTMLButtonElement) {
  if (button.getAttribute('aria-pressed') === 'true' && !searchInput.value) return;
  const filter = button.dataset.filter!;
  searchInput.value = '';
  for (const b of filterButtons) b.setAttribute('aria-pressed', String(b === button));
  moveInk(button);
  button.scrollIntoView({ block: 'nearest', inline: 'center', behavior: smooth() });

  let shown = 0;
  const update = () => {
    shown = applyFilter(filter);
  };
  const canTransition = 'startViewTransition' in document && !reduced.matches;
  if (canTransition) {
    (document as Document & { startViewTransition: (cb: () => void) => unknown }).startViewTransition(update);
  } else {
    update();
    if (!reduced.matches) for (const f of families) if (!f.hidden) restart(f, 'is-entering');
  }
  // Si la persona ya bajó por el catálogo, la lleva al inicio de los resultados.
  const body = $('.catalog-body');
  const top = body.getBoundingClientRect().top;
  if (top < 0) {
    requestAnimationFrame(() => body.scrollIntoView({ behavior: smooth() }));
  }
  queueMicrotask(() => {
    filterStatus.textContent = `${button.firstChild?.textContent?.trim()}: ${shown || applyFilter(filter)} productos.`;
  });
}

for (const button of filterButtons) button.addEventListener('click', () => selectFilter(button));
filterBar.addEventListener('keydown', (e) => {
  const i = filterButtons.indexOf(document.activeElement as HTMLButtonElement);
  if (i < 0) return;
  const next = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? filterButtons.length - 1 : null;
  if (next === null) return;
  e.preventDefault();
  filterButtons[(next + filterButtons.length) % filterButtons.length].focus();
});
const initInk = () => moveInk(filterButtons.find((b) => b.getAttribute('aria-pressed') === 'true')!);
initInk();
document.fonts?.ready.then(() => {
  initInk();
  requestAnimationFrame(() => filterInk.classList.add('is-ready'));
});
addEventListener('resize', initInk, { passive: true });

/* ---------- Mi consulta: estado ---------- */
function load(): QuoteItem[] {
  try {
    return parseStored(localStorage.getItem(STORAGE_KEY), byId);
  } catch {
    return []; // almacenamiento bloqueado
  }
}
let items = load();
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* sin persistencia: la lista sigue en memoria */
  }
}
const findItem = (id: string) => items.find((i) => i.id === id);

/* «Es para»: un solo valor compartido por la ficha y Mi consulta. */
const PURPOSE_KEY = 'px-para';
let purpose: PurposeId | undefined = (() => {
  try {
    const v = localStorage.getItem(PURPOSE_KEY);
    return isPurpose(v) ? v : undefined;
  } catch {
    return undefined;
  }
})();
function syncPurposeRadios() {
  for (const r of $$<HTMLInputElement>('[data-purpose-group] input')) r.checked = r.value === (purpose ?? '');
}
function setPurpose(value: unknown) {
  purpose = isPurpose(value) ? value : undefined;
  try {
    if (purpose) localStorage.setItem(PURPOSE_KEY, purpose);
    else localStorage.removeItem(PURPOSE_KEY);
  } catch {
    /* sin persistencia */
  }
  syncPurposeRadios();
  if (items.length) refreshMessage();
  if (sheet.open) refreshSheet();
}

const quoteDialog = $<HTMLDialogElement>('#quote-dialog');
const quoteList = $('[data-quote-list]');
const rowTemplate = $<HTMLTemplateElement>('#quote-row');
const quoteNote = $<HTMLTextAreaElement>('#quote-note');
const quoteStatus = $('[data-quote-status]');
const quotePreview = $('[data-quote-preview]');
const quoteSend = $<HTMLAnchorElement>('[data-quote-send]');
const quoteCopy = $<HTMLButtonElement>('[data-quote-copy]');
let quoteText = '';

function quoteTarget(): HTMLElement {
  return dock?.classList.contains('is-visible') && getComputedStyle(dock).display !== 'none'
    ? $('.dock-quote', dock)
    : $('.quote-toggle');
}

function refreshCounters(bump = false) {
  const count = items.length;
  for (const el of $$('[data-quote-count]')) {
    el.textContent = String(count);
    if (bump && !reduced.matches) restart(el, 'is-bump');
  }
  if (bump && !reduced.matches) restart($('.quote-toggle'), 'is-bump');
  const label = `Mi consulta, ${count} ${count === 1 ? 'producto' : 'productos'}`;
  for (const b of $$('[data-open-quote]')) b.setAttribute('aria-label', label);
  for (const button of $$<HTMLButtonElement>('[data-add]')) {
    const item = findItem(button.dataset.add!);
    button.classList.toggle('is-added', Boolean(item));
    button.setAttribute('aria-pressed', String(Boolean(item)));
    $('[data-add-qty]', button).textContent = item && item.qty > 1 ? String(item.qty) : '';
  }
}

function quoteLines() {
  return items.map((item) => ({ product: byId.get(item.id)!, item }));
}

function refreshMessage() {
  quoteText = buildQuoteMessage(quoteLines(), quoteNote.value, purpose);
  quotePreview.textContent = quoteText;
  const url = waLink(quoteText);
  const tooLong = url.length > MAX_URL_LENGTH;
  quoteSend.href = tooLong ? waLink() : url;
  $('[data-quote-send-label]').textContent = tooLong ? 'Abrir WhatsApp' : 'Pedir cotización';
  $('[data-quote-long]').hidden = !tooLong;
  $('span', quoteCopy).textContent = 'Copiar';
}

function renderQuote() {
  const empty = items.length === 0;
  $('[data-quote-empty]').hidden = !empty;
  $('[data-quote-full]').hidden = empty;
  $('[data-quote-actions]').hidden = empty;
  quoteList.replaceChildren(
    ...items.map((item) => {
      const product = byId.get(item.id)!;
      const row = rowTemplate.content.firstElementChild!.cloneNode(true) as HTMLLIElement;
      row.dataset.id = item.id;
      const thumb = cloneProductPicture(item.id, '72px');
      if (thumb) $('.quote-thumb', row).append(thumb);
      $('.quote-name', row).textContent = product.name;
      $('.quote-opts', row).textContent = describeOptions(product, item).join(' · ');
      const pending = pendingFor(product, item);
      $('.quote-pending', row).textContent = pending.length ? `Por definir: ${joinEs(pending)}` : '';
      const input = $<HTMLInputElement>('input', row);
      input.value = String(item.qty);
      input.setAttribute('aria-label', `Cantidad aproximada de ${product.name}`);
      if (sizeTotal(item)) {
        // La cantidad sale de los talles: se cambia desde «Editar».
        $('.stepper', row).hidden = true;
        const total = document.createElement('span');
        total.className = 'quote-total';
        total.textContent = `${item.qty} u. por talles`;
        $('.quote-row-actions', row).prepend(total);
      }
      $('[data-step="-1"]', row).setAttribute('aria-label', `Restar una unidad de ${product.name}`);
      $('[data-step="1"]', row).setAttribute('aria-label', `Sumar una unidad de ${product.name}`);
      $('[data-edit]', row).setAttribute('aria-label', `Editar opciones de ${product.name}`);
      $('[data-remove]', row).setAttribute('aria-label', `Quitar ${product.name}`);
      return row;
    }),
  );
  if (!empty) refreshMessage();
}

function upsert(item: QuoteItem) {
  const index = items.findIndex((i) => i.id === item.id);
  if (index >= 0) items[index] = item;
  else items.push(item);
  save();
  refreshCounters(true);
  if (quoteDialog.open) renderQuote();
}

function removeItem(id: string, { undo = true } = {}) {
  const index = items.findIndex((i) => i.id === id);
  if (index < 0) return;
  const [removed] = items.splice(index, 1);
  save();
  refreshCounters();
  const name = byId.get(id)!.name;
  quoteStatus.textContent = `${name} quitado de tu consulta.`;
  if (undo) {
    toast(`Quitaste ${name}`, {
      label: 'Deshacer',
      run: () => {
        items.splice(Math.min(index, items.length), 0, removed);
        save();
        refreshCounters(true);
        if (quoteDialog.open) renderQuote();
      },
    });
  }
}

function setQty(id: string, qty: number) {
  const item = findItem(id);
  if (!item) return;
  item.qty = clampQty(qty);
  const input = quoteList.querySelector<HTMLInputElement>(`[data-id="${id}"] input`);
  if (input && document.activeElement !== input) input.value = String(item.qty);
  save();
  refreshCounters();
  refreshMessage();
  quoteStatus.textContent = `${byId.get(id)!.name}: ${item.qty}.`;
}

quoteList.addEventListener('click', (e) => {
  const button = (e.target as Element).closest<HTMLButtonElement>('button');
  const row = button?.closest<HTMLLIElement>('[data-id]');
  if (!button || !row) return;
  const id = row.dataset.id!;
  if (button.dataset.step) {
    setQty(id, findItem(id)!.qty + Number(button.dataset.step));
    return;
  }
  if (button.hasAttribute('data-edit')) {
    openProduct(id, button);
    return;
  }
  if (button.hasAttribute('data-remove')) {
    const rows = $$('[data-id]', quoteList);
    const i = rows.indexOf(row);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      removeItem(id);
      renderQuote();
      const next = $$('[data-id]', quoteList)[Math.min(i, items.length - 1)];
      (next ? $('[data-remove]', next) : $('[data-go-catalog]')).focus();
    };
    if (reduced.matches) finish();
    else {
      // Respuesta inmediata: el ítem sale aunque el panel se cierre durante la animación.
      row.classList.add('is-leaving');
      row.addEventListener('animationend', finish, { once: true });
      setTimeout(finish, 300);
    }
  }
});
quoteList.addEventListener('input', (e) => {
  const input = e.target as HTMLInputElement;
  const id = input.closest<HTMLElement>('[data-id]')?.dataset.id;
  if (id && input.value !== '') setQty(id, Number(input.value));
});
quoteList.addEventListener('change', (e) => {
  const input = e.target as HTMLInputElement;
  const id = input.closest<HTMLElement>('[data-id]')?.dataset.id;
  if (id) {
    setQty(id, Number(input.value));
    input.value = String(findItem(id)!.qty);
  }
});
quoteNote.addEventListener('input', refreshMessage);
for (const r of $$<HTMLInputElement>('input[name="quote-purpose"]')) r.addEventListener('change', () => setPurpose(r.value));

quoteCopy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(quoteText);
    $('span', quoteCopy).textContent = 'Copiada ✓';
    quoteStatus.textContent = 'Consulta copiada.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(quotePreview);
    getSelection()?.removeAllRanges();
    getSelection()?.addRange(range);
    quoteStatus.textContent = 'No pudimos copiar. El texto quedó seleccionado para que lo copies.';
  }
});

function openQuote(opener?: Element | null) {
  quoteStatus.textContent = '';
  renderQuote();
  openDialog(quoteDialog, opener);
}
for (const b of $$('[data-open-quote]')) b.addEventListener('click', () => openQuote(b));

$('[data-go-catalog]').addEventListener('click', () => {
  openers.set(quoteDialog, null);
  quoteDialog.close();
  requestAnimationFrame(() => {
    $('#catalogo').scrollIntoView({ behavior: smooth() });
    filterButtons[0].focus({ preventScroll: true });
  });
});

/** Vuelo de la imagen hasta el botón de la consulta. */
function fly(from: Element | null) {
  const img = from?.querySelector('img');
  const target = quoteTarget();
  if (!img || reduced.matches || !img.complete) return;
  const a = img.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const clone = img.cloneNode() as HTMLImageElement;
  clone.className = 'fly';
  clone.removeAttribute('loading');
  Object.assign(clone.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
  document.body.append(clone);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const scale = Math.min(0.9, 44 / Math.max(a.width, a.height));
  clone
    .animate(
      [
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${dx * 0.55}px, ${dy * 0.35 - 60}px) scale(${(1 + scale) / 2}) rotate(-8deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotate(6deg)`, opacity: 0.2 },
      ],
      { duration: 700, easing: 'cubic-bezier(.5,0,.2,1)' },
    )
    .finished.finally(() => clone.remove());
}

/* Botón + de cada tarjeta: agrega o quita (con deshacer). */
for (const button of $$<HTMLButtonElement>('[data-add]')) {
  button.addEventListener('click', () => {
    const id = button.dataset.add!;
    const product = byId.get(id)!;
    if (!reduced.matches) restart(button, 'is-pop');
    if (findItem(id)) {
      removeItem(id);
      return;
    }
    upsert({ id, qty: 1 });
    fly(button.closest('.card')?.querySelector('.card-media') ?? null);
    toast(`Agregaste ${product.name}`, { label: 'Ver consulta', run: () => openQuote(quoteTarget()) });
  });
}

/* ---------- Ficha de producto ---------- */
const sheet = $<HTMLDialogElement>('#product-sheet');
const form = $<HTMLFormElement>('[data-ps-form]', sheet);
const qtyInput = $<HTMLInputElement>('[data-ps-qty]', sheet);
const sizesBox = $('[data-ps-sizes]', sheet);
const fitsBox = $('[data-ps-fits]', sheet);
const psPreview = $('[data-ps-preview]', sheet);
const psSend = $<HTMLAnchorElement>('[data-ps-send]', sheet);
const psAdd = $<HTMLButtonElement>('[data-ps-add]', sheet);
let current: Product | null = null;

function readSizes(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const input of $$<HTMLInputElement>('[data-size]', sizesBox)) {
    const n = Math.floor(Number(input.value));
    if (n > 0) out[input.dataset.size!] = n;
  }
  return out;
}

function readOptions(): { qty: number; opts: QuoteOptions; note: string } {
  const data = new FormData(form);
  const raw = {
    fit: data.get('fit') ?? undefined,
    sizes: readSizes(),
    sizeText: data.get('sizeText') ?? '',
    color: data.get('color') ?? '',
    design: data.get('design') || undefined,
  };
  const opts = sanitizeOptions(current!, raw);
  // Con cantidades por talle, el total sale de la suma (patrón de cotización por talles).
  const total = sizeTotal(opts);
  return { qty: total || clampQty(qtyInput.value), opts, note: String(data.get('note') ?? '') };
}

/** Grilla de talles con cantidad: se toca el talle y se escribe cuántas unidades. */
function renderSizeGrid(product: Product, fit: SizeTableId | undefined, picked: Record<string, number>) {
  const table = activeTable(product, fit);
  if (!table) return;
  sizesBox.replaceChildren(
    ...table.rows.map(([size]) => {
      const cell = document.createElement('div');
      cell.className = 'size-cell';
      const id = 'ps-size-' + size;
      const label = document.createElement('label');
      label.htmlFor = id;
      label.className = 'size-cell-k';
      label.textContent = size;
      const input = document.createElement('input');
      input.type = 'number';
      input.id = id;
      input.min = '0';
      input.max = '9999';
      input.inputMode = 'numeric';
      input.placeholder = '0';
      input.dataset.size = size;
      input.value = picked[size] ? String(picked[size]) : '';
      input.setAttribute('aria-label', 'Talle ' + size + (special.has(size) ? ', talle especial' : '') + ': cantidad');
      cell.append(label, input);
      if (special.has(size)) {
        cell.classList.add('is-special');
        const tag = document.createElement('span');
        tag.className = 'size-cell-tag';
        tag.textContent = 'especial';
        tag.setAttribute('aria-hidden', 'true');
        cell.append(tag);
      }
      cell.classList.toggle('is-on', Boolean(picked[size]));
      return cell;
    }),
  );
}
sizesBox.addEventListener('focusin', (e) => {
  const input = e.target as HTMLInputElement;
  if (input.matches('[data-size]')) requestAnimationFrame(() => input.select());
});

let flashTimer = 0;
function refreshSheet() {
  if (!current) return;
  const { qty, opts, note } = readOptions();
  const text = buildProductMessage(current, qty, opts, note, purpose);
  if (psPreview.textContent !== text && psPreview.textContent) {
    clearTimeout(flashTimer);
    flashTimer = window.setTimeout(() => !reduced.matches && restart(psPreview, 'is-flash'), 120);
  }
  psPreview.textContent = text;
  psSend.href = waLink(text);
  const pending = pendingFor(current, opts);
  $('[data-ps-pending]', sheet).textContent = pending.length ? `Te consultamos: ${joinEs(pending)}` : 'Todo elegido ✓';
  const specialPicked = Object.keys(opts.sizes ?? {}).filter((s) => special.has(s));
  for (const cell of $$('.size-cell', sizesBox)) {
    cell.classList.toggle('is-on', Boolean(opts.sizes?.[$('[data-size]', cell).dataset.size!]));
  }
  const bySizes = sizeTotal(opts) > 0;
  if (bySizes) qtyInput.value = String(qty);
  qtyInput.readOnly = bySizes;
  for (const b of $$<HTMLButtonElement>('[data-ps-step]', sheet)) b.disabled = bySizes;
  $('[data-ps-quicks]', sheet).hidden = bySizes;
  $('[data-ps-qty-hint]', sheet).hidden = !bySizes;
  $('[data-ps-qty-label]', sheet).textContent = bySizes ? 'Cantidad total' : 'Cantidad aproximada';
  const warn = $('[data-ps-special]', sheet);
  warn.hidden = specialPicked.length === 0;
  warn.textContent = specialSizeNote;
  const design = designOptions.find((d) => d.id === opts.design);
  const hint = $('[data-ps-design-hint]', sheet);
  hint.hidden = !design;
  hint.textContent = design?.hint ?? '';
  for (const chip of $$<HTMLButtonElement>('[data-ps-quick]', sheet)) chip.classList.toggle('is-on', Number(chip.dataset.psQuick) === qty);
}

function openProduct(id: string, opener?: Element | null) {
  const product = byId.get(id);
  if (!product) return;
  current = product;
  const existing = findItem(id);
  form.reset();

  $('[data-ps-cat]', sheet).textContent = catName(product);
  $('[data-ps-name]', sheet).textContent = product.name;
  const note = $('[data-ps-note]', sheet);
  note.textContent = product.note ?? 'Consultá por modelos y opciones disponibles.';

  const media = $('[data-ps-media]', sheet);
  const pic = cloneProductPicture(id, '(min-width: 900px) 34vw, 70vw');
  if (pic) {
    $<HTMLImageElement>('img', pic).alt = product.name;
    media.replaceChildren(pic);
  }

  qtyInput.value = String(existing?.qty ?? 1);

  const tables = product.sizeTables ?? [];
  $('[data-ps-fit-field]', sheet).hidden = tables.length < 2;
  if (tables.length > 1) {
    fitsBox.replaceChildren(
      ...tables.map((t) => {
        const table = sizeTables.find((s) => s.id === t)!;
        const label = document.createElement('label');
        label.className = 'seg-opt';
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'fit';
        input.value = t;
        input.checked = existing?.fit === t;
        const span = document.createElement('span');
        span.textContent = table.fit;
        label.append(input, span);
        return label;
      }),
    );
  } else fitsBox.replaceChildren();
  $('[data-ps-sizes-field]', sheet).hidden = tables.length === 0;
  renderSizeGrid(product, existing?.fit, existing?.sizes ?? {});

  const askSizesText = tables.length === 0 && product.asks.includes('talles');
  $('[data-ps-sizetext-field]', sheet).hidden = !askSizesText;
  $<HTMLInputElement>('#ps-sizetext').value = existing?.sizeText ?? '';
  $('[data-ps-color-field]', sheet).hidden = !product.asks.includes('colores');
  $<HTMLInputElement>('#ps-color').value = existing?.color ?? '';
  const design = existing?.design ?? '';
  for (const r of $$<HTMLInputElement>('input[name="design"]', sheet)) r.checked = r.value === design;
  syncPurposeRadios();

  $('[data-ps-add-label]', sheet).textContent = existing ? 'Actualizar consulta' : 'Agregar a mi consulta';
  psAdd.classList.toggle('is-added', Boolean(existing));
  psAdd.setAttribute('aria-label', existing ? `Actualizar ${product.name} en mi consulta` : `Agregar ${product.name} a mi consulta`);
  psPreview.textContent = '';
  refreshSheet();
  $('.ps-layout', sheet).scrollTop = 0;
  $('.ps-scroll', sheet).scrollTop = 0;
  openDialog(sheet, opener);
}

form.addEventListener('input', (e) => {
  const t = e.target as HTMLInputElement;
  if (t.name === 'purpose') setPurpose(t.value);
  else refreshSheet();
});
form.addEventListener('change', (e) => {
  const target = e.target as HTMLInputElement;
  if (target.name === 'fit' && current) {
    const picked = readSizes();
    renderSizeGrid(current, target.value as SizeTableId, picked);
  }
  if (target === qtyInput) qtyInput.value = String(clampQty(qtyInput.value));
  refreshSheet();
});
form.addEventListener('submit', (e) => e.preventDefault());
for (const b of $$<HTMLButtonElement>('[data-ps-step]', sheet)) {
  b.addEventListener('click', () => {
    qtyInput.value = String(clampQty(clampQty(qtyInput.value) + Number(b.dataset.psStep)));
    refreshSheet();
  });
}
for (const b of $$<HTMLButtonElement>('[data-ps-quick]', sheet)) {
  b.addEventListener('click', () => {
    qtyInput.value = b.dataset.psQuick!;
    refreshSheet();
  });
}
psAdd.addEventListener('click', () => {
  if (!current) return;
  const { qty, opts, note } = readOptions();
  const product = current;
  const wasIn = Boolean(findItem(product.id));
  upsert({ id: product.id, qty, ...opts });
  if (note.trim() && !quoteNote.value.includes(note.trim())) {
    quoteNote.value = [quoteNote.value.trim(), `${product.name}: ${note.trim()}`].filter(Boolean).join('\n');
  }
  const media = $('[data-ps-media]', sheet);
  const rect = media.getBoundingClientRect();
  const ghost = media.cloneNode(true) as HTMLElement;
  openers.set(sheet, null);
  sheet.close();
  // La ficha se cierra; la imagen sale volando desde donde estaba.
  if (!reduced.matches && rect.width) {
    Object.assign(ghost.style, { position: 'fixed', left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px`, margin: '0', background: 'none', zIndex: '69', pointerEvents: 'none' });
    document.body.append(ghost);
    fly(ghost);
    ghost.remove();
  }
  const card = document.querySelector<HTMLElement>(`.card[data-product="${product.id}"] .card-link`);
  (quoteDialog.open ? null : card)?.focus({ preventScroll: true });
  toast(wasIn ? `Actualizaste ${product.name}` : `Agregaste ${product.name}`, { label: 'Ver consulta', run: () => openQuote(quoteTarget()) });
});

$('[data-ps-guide]', sheet).addEventListener('click', (e) => {
  if (!current) return;
  const { opts } = readOptions();
  const table = activeTable(current, opts.fit);
  if (table) openSizes(table.id, e.currentTarget as Element, current, Object.keys(opts.sizes ?? {}));
});

document.addEventListener('click', (e) => {
  const trigger = (e.target as Element).closest<HTMLElement>('[data-open-product]');
  if (!trigger || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  const sizesDialog = trigger.closest('dialog');
  if (sizesDialog?.open) sizesDialog.close();
  openProduct(trigger.dataset.openProduct!, trigger);
});

/* ---------- Guía de talles ---------- */
function setupSizes(root: HTMLElement) {
  const tabs = $$<HTMLButtonElement>('[data-size-tab]', root);
  const panes = $('[data-size-panes]', root);
  const select = (id: string, { scroll = true, focus = false } = {}) => {
    for (const t of tabs) {
      const on = t.dataset.sizeTab === id;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    }
    const pane = $(`[data-size-pane="${id}"]`, panes);
    if (scroll && panes.scrollWidth > panes.clientWidth) {
      panes.scrollTo({ left: pane.offsetLeft - panes.offsetLeft, behavior: smooth() });
    }
  };
  for (const t of tabs) t.addEventListener('click', () => select(t.dataset.sizeTab!));
  root.querySelector('[role="tablist"]')?.addEventListener('keydown', (e) => {
    const ev = e as KeyboardEvent;
    if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
    const i = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
    const next = tabs[(i + (ev.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
    select(next.dataset.sizeTab!, { focus: true });
  });
  // Al deslizar entre tablas, la pestaña acompaña.
  let queued = false;
  panes.addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const i = Math.round(panes.scrollLeft / Math.max(1, panes.clientWidth));
        const id = tabs[i]?.dataset.sizeTab;
        if (id) select(id, { scroll: false });
      });
    },
    { passive: true },
  );
  return select;
}

const sectionSizes = setupSizes($('#talles [data-sizes]'));
const sizeDialog = $<HTMLDialogElement>('#size-dialog');
const dialogSizes = setupSizes($('[data-sizes]', sizeDialog));

function openSizes(tableId: string, opener: Element | null, product?: Product, picked: string[] = []) {
  const context = $('[data-size-context]', sizeDialog);
  context.textContent = product
    ? `${product.name}. Medidas en centímetros${picked.length ? `; marcamos ${picked.length > 1 ? 'los talles que elegiste' : 'el talle que elegiste'}` : ''}.`
    : 'Medidas en centímetros.';
  const chosen = new Set(picked);
  for (const pane of $$('[data-size-pane]', sizeDialog)) {
    const same = pane.dataset.sizePane === tableId;
    for (const row of $$('[data-size-row]', pane)) row.classList.toggle('is-picked', same && chosen.has(row.dataset.sizeRow!));
  }
  openDialog(sizeDialog, opener);
  requestAnimationFrame(() => dialogSizes(tableId, { scroll: true }));
}

document.addEventListener('click', (e) => {
  const trigger = (e.target as Element).closest<HTMLElement>('[data-open-size]');
  if (!trigger || e.metaKey || e.ctrlKey) return;
  e.preventDefault();
  const product = trigger.dataset.sizeProduct ? byId.get(trigger.dataset.sizeProduct) : undefined;
  const item = product ? findItem(product.id) : undefined;
  const table = product ? activeTable(product, item?.fit)!.id : trigger.dataset.openSize!;
  openSizes(table, trigger, product, Object.keys(item?.sizes ?? {}));
});

function openHash() {
  const m = /^#talles-(\w+)$/.exec(location.hash);
  if (m && sizeTables.some((t) => t.id === m[1])) sectionSizes(m[1]);
}
addEventListener('hashchange', openHash);
openHash();

/* ---------- Carriles horizontales ---------- */
for (const rail of $$('[data-rail]')) {
  const track = $('[data-rail-track]', rail);
  const prev = rail.querySelector<HTMLButtonElement>('[data-rail-prev]');
  const next = rail.querySelector<HTMLButtonElement>('[data-rail-next]');
  const bar = rail.querySelector<HTMLElement>('[data-rail-bar]');
  const step = () => {
    const first = track.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return (first?.offsetWidth ?? 240) + gap;
  };
  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    const scrollable = max > 2;
    rail.querySelector<HTMLElement>('.rail-controls')?.toggleAttribute('hidden', !scrollable);
    if (prev) prev.disabled = track.scrollLeft <= 2;
    if (next) next.disabled = track.scrollLeft >= max - 2;
    if (bar) {
      const ratio = track.clientWidth / Math.max(track.scrollWidth, 1);
      bar.parentElement!.hidden = !scrollable;
      bar.style.setProperty('--p-w', `${ratio * 100}%`);
      bar.style.setProperty('--p-x', `${(max > 0 ? track.scrollLeft / max : 0) * ((1 - ratio) / ratio) * 100}%`);
    }
  };
  prev?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: smooth() }));
  next?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: smooth() }));
  let queued = false;
  track.addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        update();
      });
    },
    { passive: true },
  );
  new ResizeObserver(update).observe(track);
}

/* ---------- Aparición sin animaciones por scroll ---------- */
if (!reduced.matches && !CSS.supports('animation-timeline: view()') && 'IntersectionObserver' in window) {
  const targets = $$('.card, .rail-item, .step, [data-reveal]').filter((el) => el.getBoundingClientRect().top > innerHeight);
  document.documentElement.classList.add('io-reveal');
  for (const el of $$('.card, .rail-item, .step, [data-reveal]')) if (!targets.includes(el)) el.classList.add('is-in');
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
  );
  for (const el of targets) io.observe(el);
}

/* ---------- Entradas por intención ---------- */
for (const link of $$<HTMLAnchorElement>('[data-intent]')) {
  link.addEventListener('click', () => {
    const intent = link.dataset.intent!;
    setPurpose(intent);
    if (intent === 'empresa') {
      window.setTimeout(
        () => toast('Cotización para tu empresa: sumá productos con +', { label: 'Mi consulta', run: () => openQuote(quoteTarget()) }),
        reduced.matches ? 0 : 500,
      );
    }
  });
}

/* Enlaces dentro de un panel que llevan a una sección de la página. */
for (const link of $$<HTMLAnchorElement>('[data-close-to]')) {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const dialog = link.closest('dialog');
    if (dialog) {
      openers.set(dialog, null);
      dialog.close();
    }
    const target = document.querySelector<HTMLElement>(link.hash);
    requestAnimationFrame(() => target?.scrollIntoView({ behavior: smooth() }));
  });
}

/* ---------- Atajos del menú ---------- */
$('[data-menu-quote]', menu).addEventListener('click', () => fromMenu(() => openQuote(quoteTarget())));
for (const chip of $$<HTMLButtonElement>('[data-menu-filter]', menu)) {
  chip.addEventListener('click', () =>
    fromMenu(() => {
      searchInput.value = '';
      const button = filterButtons.find((b) => b.dataset.filter === chip.dataset.menuFilter)!;
      selectFilter(button);
      $('.catalog-body').scrollIntoView({ behavior: smooth() });
    }),
  );
}
$<HTMLFormElement>('[data-menu-search]', menu).addEventListener('submit', (e) => {
  e.preventDefault();
  const query = $<HTMLInputElement>('#menu-search-input').value.trim();
  fromMenu(() => {
    searchInput.value = query;
    searchInput.dispatchEvent(new Event('input', { bubbles: true }));
    $('.catalog-body').scrollIntoView({ behavior: smooth() });
  });
});

/* ---------- Estado inicial ---------- */
syncPurposeRadios();
refreshCounters();

/* Efectos de mouse: se cargan después, solo si aportan. */
const fine = matchMedia('(hover: hover) and (pointer: fine)');
if (fine.matches && !reduced.matches) {
  const load = () => import('./effects.ts');
  if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 2500 });
  else setTimeout(load, 1200);
}

export {};
