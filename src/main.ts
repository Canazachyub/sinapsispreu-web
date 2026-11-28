import './estilos.css';
import { montarIconos } from './iconos';
import { CATALOGO_RESPALDO, CATEGORIAS, OPCIONES, imagenDe, soles, type Producto } from './catalogo';
import * as carrito from './carrito';
import { apiDisponible, crearPedido, getCatalogo, type PedidoCreado } from './api';
import { AVISOS_CINTA, FECHA_PRIMERA_OPORTUNIDAD, PAGO, SIMULACROS_URL, WHATSAPP_PRINCIPAL } from './config';

const $ = <T extends HTMLElement = HTMLElement>(s: string): T => document.querySelector(s) as T;
const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const wa = (texto: string, num = WHATSAPP_PRINCIPAL): string => `https://wa.me/${num}?text=${encodeURIComponent(texto)}`;

let catalogo: Producto[] = CATALOGO_RESPALDO;
let categoria = 'todo';
let busqueda = '';
let paso: 'carrito' | 'datos' | 'listo' = 'carrito';
let ultimoPedido: (PedidoCreado & { manual?: boolean }) | null = null;

montarIconos();

// ------------------------------------------------------------ cinta (Pamer)
function montarCinta(id: string, avisos: string[]): void {
  const el = document.getElementById(id); if (!el) return;
  const grupo = avisos.map((a) => `<span>${esc(a)}</span><i>✦</i>`).join('');
  el.innerHTML = grupo + grupo + grupo;
}
montarCinta('cinta', AVISOS_CINTA);
montarCinta('cintaPie', ['Simulacros activos', 'Aprendes más', 'Practicas mejor', 'Ingresas']);

// ------------------------------------------------------------ hero slider
(function hero() {
  const pista = $('#heroPista');
  const slides = Array.from(pista.children) as HTMLElement[];
  const puntos = $('#heroPuntos');
  puntos.innerHTML = slides.map((_, i) => `<button aria-label="Ir al destacado ${i + 1}" data-ir="${i}"></button>`).join('');
  let actual = 0, timer = 0;
  const ir = (i: number) => {
    actual = (i + slides.length) % slides.length;
    pista.style.transform = `translateX(-${actual * 100}%)`;
    slides.forEach((s, k) => s.setAttribute('aria-hidden', String(k !== actual)));
    puntos.querySelectorAll('button').forEach((b, k) => b.classList.toggle('on', k === actual));
  };
  const auto = () => { clearInterval(timer); timer = window.setInterval(() => ir(actual + 1), 6500); };
  document.querySelectorAll<HTMLElement>('[data-hero]').forEach((b) => b.addEventListener('click', () => { ir(actual + Number(b.dataset.hero)); auto(); }));
  puntos.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-ir]'); if (b) { ir(Number(b.dataset.ir)); auto(); } });
  let x0 = 0;
  pista.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  pista.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) { ir(actual + (dx < 0 ? 1 : -1)); auto(); } });
  const pausa = matchMedia('(prefers-reduced-motion: reduce)').matches;
  ir(0); if (!pausa) auto();
})();

// ------------------------------------------------------------ tienda
function pintarTabs(): void {
  $('#tabs').innerHTML = CATEGORIAS
    .filter((c) => c.id === 'todo' || catalogo.some((p) => p.categoria === c.id))
    .map((c) => `<button role="tab" aria-selected="${c.id === categoria}" class="${c.id === categoria ? 'on' : ''}" data-tab="${c.id}">${esc(c.nombre)}</button>`).join('');
}

function tarjeta(p: Producto): string {
  const opciones = OPCIONES[p.id];
  return `<article class="prod">
    <div class="prod-img">
      ${p.etiqueta ? `<span class="badge">${esc(p.etiqueta)}</span>` : ''}
      <img src="${imagenDe(p)}" alt="${esc(p.nombre)}" loading="lazy" width="400" height="400">
    </div>
    <div class="prod-info">
      <h3>${esc(p.nombre)}</h3>
      <p>${esc(p.descripcion)}</p>
      <div class="prod-precio">${soles(p.precio)}</div>
      ${opciones ? `<select class="prod-opcion" data-opcion-de="${p.id}" aria-label="Elige el área">${opciones.map((o) => `<option>${esc(o)}</option>`).join('')}</select>` : ''}
      <button class="btn btn-marino prod-btn" data-agregar="${p.id}"><svg><use href="#i-carrito"/></svg>Agregar al carrito</button>
    </div>
  </article>`;
}

function pintarProductos(): void {
  const q = busqueda.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const lista = catalogo.filter((p) => (categoria === 'todo' || p.categoria === categoria) && (!q || norm(p.nombre + ' ' + p.descripcion).includes(q)));
  const aviso = $('#avisoBusqueda');
  aviso.hidden = !q;
  aviso.innerHTML = q ? `${lista.length ? `${lista.length} resultado(s) para «${esc(busqueda)}»` : `No encontramos «${esc(busqueda)}». <a href="${wa('Hola, busco: ' + busqueda)}" target="_blank" rel="noopener">Pregúntanos por WhatsApp</a>`} · <button class="lnk" data-limpiar>Ver todo</button>` : '';
  $('#productos').innerHTML = lista.map(tarjeta).join('');
}

function irATienda(cat: string): void {
  categoria = cat; busqueda = ''; ($('#q') as HTMLInputElement).value = '';
  pintarTabs(); pintarProductos();
  $('#tienda').scrollIntoView({ behavior: 'smooth' });
}

// precios de los banners desde el catálogo vivo
function pintarPreciosSueltos(): void {
  document.querySelectorAll<HTMLElement>('[data-precio]').forEach((el) => {
    const p = catalogo.find((x) => x.id === el.dataset.precio);
    if (p) el.textContent = p.precio % 1 ? p.precio.toFixed(2) : String(p.precio);
  });
  document.querySelectorAll<HTMLImageElement>('img[data-img]').forEach((img) => {
    const p = catalogo.find((x) => x.id === img.dataset.img);
    if (p) img.src = imagenDe(p);
  });
}

// ------------------------------------------------------------ carrito (cajón)
const cajon = $('#cajon'), velo = $('#velo');
function abrirCajon(): void {
  paso = paso === 'listo' && carrito.lineasCarrito().length ? 'carrito' : paso;
  pintarCajon();
  $('#aviso').classList.remove('on');
  cajon.classList.add('abierto'); cajon.setAttribute('aria-hidden', 'false'); velo.hidden = false;
  document.body.classList.add('sin-scroll');
  setTimeout(() => cajon.querySelector<HTMLElement>('button, input')?.focus(), 250);
}
function cerrarCajon(): void {
  cajon.classList.remove('abierto'); cajon.setAttribute('aria-hidden', 'true'); velo.hidden = true;
  document.body.classList.remove('sin-scroll');
  if (paso === 'listo') paso = 'carrito';
}

function textoPedido(p: { pedido?: string; nombre?: string }): string {
  const ls = carrito.lineasCarrito();
  const det = ultimoPedido
    ? ultimoPedido.items.map((i) => `• ${i.cantidad} × ${i.nombre}${i.opcion ? ' (' + i.opcion + ')' : ''} — ${soles(i.subtotal)}`).join('\n')
    : ls.map((l) => { const pr = catalogo.find((x) => x.id === l.id)!; return `• ${l.cantidad} × ${pr.nombre}${l.opcion ? ' (' + l.opcion + ')' : ''} — ${soles(pr.precio * l.cantidad)}`; }).join('\n');
  const total = ultimoPedido ? ultimoPedido.total : carrito.resumen(catalogo).total;
  return `Hola Sinapsis, ${p.pedido ? `hice el pedido *${p.pedido}*` : 'quiero hacer este pedido'}${p.nombre ? ` (a nombre de ${p.nombre})` : ''}:\n${det}\n*Total: ${soles(total)}*\n${PAGO.numero ? `Pago por Yape/Plin al ${PAGO.numero} y te envío la captura.` : '¿Me pasan los datos para pagar con Yape o Plin?'}`;
}

function pintarCajon(): void {
  const cuerpo = $('#cajonCuerpo'), pie = $('#cajonPie');
  const ls = carrito.lineasCarrito();
  const { total, cantidad } = carrito.resumen(catalogo);

  if (paso === 'listo' && ultimoPedido) {
    $('#cajonTit').textContent = '¡Pedido registrado!';
    const pago = PAGO.numero
      ? `<div class="pago-datos"><span class="yp">Yape</span><span class="pl">Plin</span><div><b>${esc(PAGO.numero)}</b><small>${esc(PAGO.titular)}</small></div></div><p>Paga <b>${soles(ultimoPedido.total)}</b> y envíanos la captura por WhatsApp.</p>`
      : `<p>Toca el botón y te enviamos por WhatsApp los datos para pagar <b>${soles(ultimoPedido.total)}</b> con Yape o Plin.</p>`;
    cuerpo.innerHTML = `<div class="listo">
      <div class="listo-ok"><svg><use href="#i-check"/></svg></div>
      ${ultimoPedido.manual ? '<p>Termina tu pedido por WhatsApp:</p>' : `<p>Tu número de pedido es</p><b class="listo-id">${esc(ultimoPedido.pedido)}</b>`}
      ${pago}
      <ul class="listo-items">${ultimoPedido.items.map((i) => `<li><span>${i.cantidad} × ${esc(i.nombre)}${i.opcion ? ` <small>(${esc(i.opcion)})</small>` : ''}</span><b>${soles(i.subtotal)}</b></li>`).join('')}</ul>
    </div>`;
    pie.innerHTML = `<a class="btn btn-wa btn-bloque" id="btnWaPedido" href="${wa(textoPedido({ pedido: ultimoPedido.manual ? '' : ultimoPedido.pedido }))}" target="_blank" rel="noopener"><svg><use href="#i-wa"/></svg>Enviar mi pedido por WhatsApp</a>
      <button class="btn btn-linea btn-bloque" data-cerrar>Seguir viendo</button>`;
    return;
  }

  if (!ls.length) {
    paso = 'carrito';
    $('#cajonTit').textContent = 'Tu carrito';
    cuerpo.innerHTML = `<div class="vacio"><svg><use href="#i-carrito"/></svg><p>Tu carrito está vacío.</p><button class="btn btn-marino" data-ir-tienda>Ver la tienda</button>
      <p class="mut">¿Solo quieres practicar? <a href="${SIMULACROS_URL}" rel="noopener">Tu 1.er simulacro es gratis ›</a></p></div>`;
    pie.innerHTML = '';
    return;
  }

  if (paso === 'datos') {
    $('#cajonTit').textContent = 'Tus datos';
    cuerpo.innerHTML = `<form id="formPedido" class="form" novalidate>
      <p class="mut">Pedido de ${cantidad} producto(s) · <b>${soles(total)}</b> · <button type="button" class="lnk" data-paso="carrito">editar</button></p>
      <label>Nombre y apellido<input name="nombre" required minlength="3" maxlength="80" autocomplete="name" placeholder="Ej.: Rosa Mamani"></label>
      <label>Celular (WhatsApp)<input name="celular" required inputmode="numeric" maxlength="11" autocomplete="tel-national" placeholder="9XX XXX XXX"></label>
      <label>DNI <small>(opcional, para activar servicios online)</small><input name="dni" inputmode="numeric" maxlength="8" placeholder="8 dígitos"></label>
      <fieldset><legend>¿Cómo pagarás?</legend>
        <label class="radio"><input type="radio" name="pago" value="yape" checked><span class="yp">Yape</span></label>
        <label class="radio"><input type="radio" name="pago" value="plin"><span class="pl">Plin</span></label>
      </fieldset>
      <label>Nota <small>(opcional)</small><input name="nota" maxlength="200" placeholder="Ej.: lo recojo en Puno"></label>
      <p class="form-error" id="formError" role="alert" hidden></p>
    </form>`;
    pie.innerHTML = `<div class="total"><span>Total</span><b>${soles(total)}</b></div>
      <button class="btn btn-amarillo btn-bloque btn-xl" type="submit" form="formPedido" id="btnConfirmar">Confirmar pedido</button>
      <p class="mut centro">Aún no pagas nada: primero te confirmamos por WhatsApp.</p>`;
    return;
  }

  $('#cajonTit').textContent = `Tu carrito (${cantidad})`;
  cuerpo.innerHTML = `<ul class="lineas">${ls.map((l, i) => {
    const p = catalogo.find((x) => x.id === l.id)!;
    return `<li><img src="${imagenDe(p)}" alt="" width="64" height="64">
      <div><b>${esc(p.nombre)}</b>${l.opcion ? `<small>${esc(l.opcion)}</small>` : ''}<span class="lin-precio">${soles(p.precio * l.cantidad)}</span>
        <div class="cant"><button data-menos="${i}" aria-label="Quitar uno"><svg><use href="#i-menos"/></svg></button><span>${l.cantidad}</span><button data-mas="${i}" aria-label="Agregar uno"><svg><use href="#i-mas"/></svg></button>
        <button class="quitar" data-quitar="${i}" aria-label="Eliminar"><svg><use href="#i-basura"/></svg></button></div></div></li>`;
  }).join('')}</ul>
  ${sugerencia(ls.map((l) => l.id))}`;
  pie.innerHTML = `<div class="total"><span>Total</span><b>${soles(total)}</b></div>
    <button class="btn btn-amarillo btn-bloque btn-xl" data-paso="datos">Continuar con mi pedido <svg><use href="#i-flecha"/></svg></button>
    <p class="mut centro">Pagas con Yape o Plin · te atendemos por WhatsApp</p>`;
}

/** Venta cruzada simple: sugiere el producto más barato que aún no está en el carrito. */
function sugerencia(enCarrito: string[]): string {
  const s = catalogo.filter((p) => !enCarrito.includes(p.id)).sort((a, b) => a.precio - b.precio)[0];
  if (!s) return '';
  return `<div class="sugerencia"><img src="${imagenDe(s)}" alt="" width="48" height="48"><span><small>Agrégale también</small><b>${esc(s.nombre)}</b> · ${soles(s.precio)}</span><button class="btn btn-linea btn-mini" data-agregar="${s.id}">+ Agregar</button></div>`;
}

async function enviarPedido(form: HTMLFormElement): Promise<void> {
  const f = new FormData(form);
  const nombre = String(f.get('nombre') || '').trim();
  const celular = String(f.get('celular') || '').replace(/\D/g, '').replace(/^51(?=9\d{8}$)/, '');
  const dni = String(f.get('dni') || '').replace(/\D/g, '');
  const err = $('#formError');
  const fallo = (m: string) => { err.textContent = m; err.hidden = false; };
  if (nombre.length < 3) return fallo('Escribe tu nombre y apellido.');
  if (!/^9\d{8}$/.test(celular)) return fallo('Tu celular debe tener 9 dígitos y empezar con 9.');
  if (dni && dni.length !== 8) return fallo('El DNI debe tener 8 dígitos (o déjalo vacío).');
  err.hidden = true;
  const btn = $('#btnConfirmar') as HTMLButtonElement;
  btn.disabled = true; btn.textContent = 'Registrando tu pedido…';
  const items = carrito.lineasCarrito().map((l) => ({ id: l.id, cantidad: l.cantidad, opcion: l.opcion || undefined }));
  try {
    ultimoPedido = await crearPedido({ nombre, celular, dni: dni || undefined, pago: (f.get('pago') as 'yape' | 'plin') || 'yape', nota: String(f.get('nota') || '').trim() || undefined, items });
  } catch (e) {
    // Si la API no responde, no se pierde la venta: el pedido se manda directo por WhatsApp.
    const msg = (e as Error).message;
    // Solo se muestran los errores de datos del cliente; cualquier otro problema (red, servidor, Worker) pasa a WhatsApp.
    if (apiDisponible() && /celular|nombre|carrito|producto|pedidos|pago|DNI|correo/i.test(msg)) {
      btn.disabled = false; btn.textContent = 'Confirmar pedido'; return fallo(msg);
    }
    ultimoPedido = {
      pedido: '', manual: true,
      total: carrito.resumen(catalogo).total,
      items: carrito.lineasCarrito().map((l) => { const p = catalogo.find((x) => x.id === l.id)!; return { nombre: p.nombre, opcion: l.opcion, cantidad: l.cantidad, subtotal: p.precio * l.cantidad }; }),
    };
  }
  const nombreCorto = nombre.split(' ')[0];
  const textoListo = textoPedido({ pedido: ultimoPedido.manual ? '' : ultimoPedido.pedido, nombre: nombreCorto });
  paso = 'listo';
  carrito.vaciar();
  pintarCajon();
  const a = document.getElementById('btnWaPedido') as HTMLAnchorElement | null;
  if (a) a.href = wa(textoListo);
}

// ------------------------------------------------------------ contador, barra móvil, aviso
function pintarContadores(): void {
  const { cantidad, total } = carrito.resumen(catalogo);
  for (const id of ['#contador', '#contador2']) { const c = $(id); c.hidden = !cantidad; c.textContent = String(cantidad); }
  const bm = $('#barraMovil'); bm.hidden = !cantidad;
  document.body.classList.toggle('con-barra', cantidad > 0);
  $('#bmCant').textContent = `${cantidad} producto${cantidad === 1 ? '' : 's'}`;
  $('#bmTotal').textContent = soles(total);
}

let avisoT = 0;
function aviso(html: string): void {
  const a = $('#aviso'); a.innerHTML = html; a.classList.add('on');
  clearTimeout(avisoT); avisoT = window.setTimeout(() => a.classList.remove('on'), 3200);
}

function agregarProducto(id: string, origen?: HTMLElement): void {
  const p = catalogo.find((x) => x.id === id); if (!p) return;
  const sel = document.querySelector<HTMLSelectElement>(`[data-opcion-de="${id}"]`);
  const opcion = OPCIONES[id] ? (sel?.value || OPCIONES[id][0]) : '';
  carrito.agregar(id, opcion);
  if (origen?.closest('.cajon')) { pintarCajon(); return; }
  aviso(`<svg><use href="#i-check"/></svg><span><b>${esc(p.nombre)}</b> se agregó a tu carrito</span><button data-abrir-carrito>Ver carrito</button>`);
}

// ------------------------------------------------------------ flyers, universidades, cronograma
function montarFlyers(): void {
  const alt = ['Los simulacros online ya están activos', 'Calificación oficial de 7 universidades', 'Banqueo por curso y por tema', 'Banqueo mix por niveles', '18 000 preguntas reales con clave y solución', 'Tienda Sinapsis', 'Incorpórate hoy'];
  $('#flyers').innerHTML = alt.map((a, i) => `<img src="/img/flyers/slide_0${i + 1}.webp" alt="${a}" loading="lazy" width="1080" height="1350">`).join('');
}
function montarUnis(): void {
  const u = [['una', 'UNA Puno', '60 preg. · 3 000'], ['unsa', 'UNSA', '80 preg. · 100'], ['sanmarcos', 'San Marcos', '100 preg. · 2 000'], ['uni', 'UNI', '3 pruebas · 1 800'], ['unt', 'UNT', '100 preg. · 407,9'], ['unc', 'UNC', '90 preg. · 600'], ['uncp', 'UNCP', '80 preg. · 1 500']];
  $('#unis').innerHTML = u.map(([c, n, d]) => `<a class="uni" href="${SIMULACROS_URL}${c}/" rel="noopener"><img src="/img/u/${c}.webp" alt="" width="56" height="56" loading="lazy"><b>${n}</b><small>${d}</small><span>1.º gratis ›</span></a>`).join('');
}
function cuentaRegresiva(): void {
  const d = Math.ceil((new Date(FECHA_PRIMERA_OPORTUNIDAD).getTime() - Date.now()) / 864e5);
  $('#dias').textContent = d > 0 ? String(d) : '¡Hoy!';
}

// ------------------------------------------------------------ eventos
document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const el = <T extends HTMLElement = HTMLElement>(s: string) => t.closest<T>(s);
  let x: HTMLElement | null;
  if ((x = el('[data-agregar]'))) { agregarProducto(x.dataset.agregar!, x); return; }
  if ((x = el('[data-comprar]'))) { agregarProducto(x.dataset.comprar!); paso = 'carrito'; abrirCajon(); return; }
  if ((x = el('[data-tab]'))) { categoria = x.dataset.tab!; pintarTabs(); pintarProductos(); return; }
  if ((x = el('[data-cat]'))) { e.preventDefault(); irATienda(x.dataset.cat!); return; }
  if (el('[data-limpiar]')) { busqueda = ''; ($('#q') as HTMLInputElement).value = ''; pintarProductos(); return; }
  if (el('#btnCarrito') || el('#bmVer') || el('#tabCarrito') || el('[data-abrir-carrito]')) { abrirCajon(); return; }
  if (el('#cerrarCajon') || el('[data-cerrar]') || t === velo) { cerrarCajon(); return; }
  if (el('[data-ir-tienda]')) { cerrarCajon(); irATienda('todo'); return; }
  if ((x = el('[data-paso]'))) { paso = x.dataset.paso as typeof paso; pintarCajon(); return; }
  if ((x = el('[data-menos]'))) { carrito.cambiarCantidad(Number(x.dataset.menos), -1); pintarCajon(); return; }
  if ((x = el('[data-mas]'))) { carrito.cambiarCantidad(Number(x.dataset.mas), 1); pintarCajon(); return; }
  if ((x = el('[data-quitar]'))) { carrito.quitar(Number(x.dataset.quitar)); pintarCajon(); return; }
  if ((x = el('[data-flyer]'))) { $('#flyers').scrollBy({ left: Number(x.dataset.flyer) * 340, behavior: 'smooth' }); return; }
  if (el('#btnMenu')) { const n = $('#nav'); const ab = n.classList.toggle('abierto'); $('#btnMenu').setAttribute('aria-expanded', String(ab)); return; }
  if (el('#nav a')) { $('#nav').classList.remove('abierto'); }
});
document.addEventListener('submit', (e) => {
  const f = e.target as HTMLFormElement;
  if (f.id === 'formPedido') { e.preventDefault(); void enviarPedido(f); }
  if (f.id === 'buscador') { e.preventDefault(); $('#tienda').scrollIntoView({ behavior: 'smooth' }); }
});
$('#q').addEventListener('input', (e) => {
  busqueda = (e.target as HTMLInputElement).value.trim();
  if (busqueda) categoria = 'todo';
  pintarTabs(); pintarProductos();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && cajon.classList.contains('abierto')) cerrarCajon(); });

// encabezado compacto al bajar
const hd = $('#hd');
addEventListener('scroll', () => hd.classList.toggle('compacto', scrollY > 120), { passive: true });

carrito.alCambiar(pintarContadores);

// ------------------------------------------------------------ arranque
function pintarTodo(): void { pintarTabs(); pintarProductos(); pintarPreciosSueltos(); pintarContadores(); }
montarFlyers(); montarUnis(); cuentaRegresiva(); pintarTodo();

getCatalogo()
  .then((prods) => { if (prods.length) { catalogo = prods; carrito.depurar(catalogo); pintarTodo(); } })
  .catch(() => { /* se queda con el catálogo de respaldo */ });
