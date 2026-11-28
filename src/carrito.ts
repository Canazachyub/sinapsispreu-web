/** Estado del carrito, guardado en el navegador (si el almacenamiento falla, sigue funcionando en memoria). */
import type { Producto } from './catalogo';

export interface Linea { id: string; opcion: string; cantidad: number }

const CLAVE = 'sinapsis_carrito_v1';
let lineas: Linea[] = cargar();
const oyentes: (() => void)[] = [];

function cargar(): Linea[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) || '[]');
    return Array.isArray(v) ? v.filter((l) => l && typeof l.id === 'string' && l.cantidad > 0) : [];
  } catch { return []; }
}
function guardar(): void {
  try { localStorage.setItem(CLAVE, JSON.stringify(lineas)); } catch { /* modo privado: solo memoria */ }
  oyentes.forEach((f) => f());
}

export const alCambiar = (f: () => void): void => { oyentes.push(f); };
export const lineasCarrito = (): Linea[] => lineas.slice();

export function agregar(id: string, opcion = ''): void {
  const l = lineas.find((x) => x.id === id && x.opcion === opcion);
  if (l) l.cantidad = Math.min(20, l.cantidad + 1);
  else lineas.push({ id, opcion, cantidad: 1 });
  guardar();
}
export function cambiarCantidad(i: number, delta: number): void {
  const l = lineas[i]; if (!l) return;
  l.cantidad += delta;
  if (l.cantidad <= 0) lineas.splice(i, 1); else l.cantidad = Math.min(20, l.cantidad);
  guardar();
}
export function quitar(i: number): void { lineas.splice(i, 1); guardar(); }
export function vaciar(): void { lineas = []; guardar(); }

/** Quita del carrito lo que ya no existe en el catálogo (p.ej. un producto desactivado en el Sheets). */
export function depurar(catalogo: Producto[]): void {
  const ids = new Set(catalogo.map((p) => p.id));
  const antes = lineas.length;
  lineas = lineas.filter((l) => ids.has(l.id));
  if (lineas.length !== antes) guardar();
}

export function resumen(catalogo: Producto[]): { cantidad: number; total: number } {
  let cantidad = 0, total = 0;
  for (const l of lineas) {
    const p = catalogo.find((x) => x.id === l.id); if (!p) continue;
    cantidad += l.cantidad; total += p.precio * l.cantidad;
  }
  return { cantidad, total: Math.round(total * 100) / 100 };
}
