/**
 * Cliente de la API Apps Script (la misma de simulacros.sinapsispreu.com).
 * POST con Content-Type text/plain para evitar el preflight CORS que Apps Script no maneja.
 */
import type { Producto } from './catalogo';

const limpiar = (v: unknown): string => String(v ?? '').replace(/^﻿/, '').trim();
const API_URL = limpiar(import.meta.env.VITE_API_URL);
const API_TOKEN = limpiar(import.meta.env.VITE_API_TOKEN);

/** En producción la URL es el Worker de Cloudflare, que agrega el token en el servidor (la web no lleva token). */
export const apiDisponible = (): boolean => Boolean(API_URL);
const conToken = (): string => (API_TOKEN ? `&token=${encodeURIComponent(API_TOKEN)}` : '');

interface Respuesta<T> { success: boolean; data?: T; error?: string }

async function leer<T>(r: Response): Promise<T> {
  const j = (await r.json()) as Respuesta<T>;
  if (!j.success || j.data === undefined) throw new Error(j.error || 'No pudimos conectar. Inténtalo de nuevo.');
  return j.data;
}

export async function getCatalogo(): Promise<Producto[]> {
  if (!apiDisponible()) throw new Error('API no configurada');
  const url = `${API_URL}?action=getCatalogo${conToken()}`;
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 8000);
  try {
    const d = await leer<{ productos: Producto[] }>(await fetch(url, { signal: ctl.signal }));
    return d.productos;
  } finally { clearTimeout(t); }
}

export interface ItemPedido { id: string; cantidad: number; opcion?: string }
export interface DatosPedido { nombre: string; celular: string; dni?: string; pago: 'yape' | 'plin'; nota?: string; items: ItemPedido[] }
export interface PedidoCreado { pedido: string; total: number; items: { nombre: string; opcion: string; cantidad: number; subtotal: number }[] }

export async function crearPedido(d: DatosPedido): Promise<PedidoCreado> {
  if (!apiDisponible()) throw new Error('API no configurada');
  const url = `${API_URL}?action=crearPedido${conToken()}`;
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ ...d, origen: location.hostname || 'sinapsispreu.com' }),
  });
  return leer<PedidoCreado>(r);
}
