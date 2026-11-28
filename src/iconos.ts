/** Sprite de íconos SVG (trazos estilo Lucide, ISC). Se usan con <svg><use href="#i-nombre"/></svg>. */
const T = (d: string) => `<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}</g>`;

const ICONOS: Record<string, string> = {
  casa: T('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/>'),
  bolsa: T('<path d="M6 7h12l1 14H5Z"/><path d="M9 7a3 3 0 0 1 6 0"/>'),
  menu: T('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  x: T('<path d="M18 6 6 18M6 6l12 12"/>'),
  buscar: T('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  carrito: T('<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3h3l2.6 12.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.5L21.5 8H6.4"/>'),
  flecha: T('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  izq: T('<path d="m15 18-6-6 6-6"/>'),
  der: T('<path d="m9 18 6-6-6-6"/>'),
  check: T('<path d="M20 6 9 17l-5-5"/>'),
  escudo: T('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>'),
  celular: T('<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>'),
  estrella: '<path fill="currentColor" d="m12 2 3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.8 5.7 21.4l1.5-7.1L1.8 9.4 9 8.6Z"/>',
  gorro: T('<path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>'),
  libro: T('<path d="M4 19.5V5a2 2 0 0 1 2-2h14v16H6.5a2.5 2.5 0 0 0 0 5H20"/>'),
  play: T('<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m10 9 5 3-5 3Z"/>'),
  calendario: T('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
  brujula: T('<circle cx="12" cy="12" r="10"/><path d="m16 8-2 6-6 2 2-6Z"/>'),
  menos: T('<path d="M5 12h14"/>'),
  mas: T('<path d="M12 5v14M5 12h14"/>'),
  basura: T('<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'),
  wa: '<path fill="currentColor" d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.82 11.82 0 018.413 3.488 11.82 11.82 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>',
  fb: '<path fill="currentColor" d="M24 12.07C24 5.44 18.63.07 12 .07S0 5.44 0 12.07c0 5.99 4.39 10.95 10.13 11.85v-8.38H7.08v-3.47h3.05V9.43c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.69.24 2.69.24v2.95h-1.51c-1.49 0-1.96.93-1.96 1.87v2.25h3.33l-.53 3.47h-2.8v8.38C19.61 23.03 24 18.06 24 12.07z"/>',
  tt: '<path fill="currentColor" transform="scale(.094)" d="M224 72.1c-21.7 0-39.6-17.8-39.6-39.6V24h-36.5v128.6a28.4 28.4 0 11-15.7-25.3V88.2a64.3 64.3 0 1051.8 63.1V99.4c11 6.4 23.9 10.1 37.7 10.1V72.1z"/>',
};

export function montarIconos(): void {
  const simbolos = Object.entries(ICONOS).map(([n, d]) => `<symbol id="i-${n}" viewBox="0 0 24 24">${d}</symbol>`).join('');
  const cont = document.getElementById('iconos');
  if (cont) cont.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${simbolos}</svg>`;
}
