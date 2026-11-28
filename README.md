# sinapsispreu.com

Landing y tienda de Sinapsis Preu (Vite + TypeScript).

- `npm run dev` → http://localhost:5180
- Pedidos: acción `crearPedido` del backend (Apps Script `pedidos.gs`, repo simulauna) a través del Worker `sinapsis-api`.
- Catálogo y precios: hoja `catalogo` del CORE (la web los lee con `getCatalogo`).
- Datos de contacto y Yape/Plin: `src/config.ts`.
- Cada push a `main` se publica en GitHub Pages (dominio en `public/CNAME`).
