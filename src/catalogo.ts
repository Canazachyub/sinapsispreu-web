/**
 * Catálogo de la tienda. La fuente de verdad es la hoja `catalogo` del Sheets (pedidos.gs, acción getCatalogo):
 * si la API responde, sus precios y productos reemplazan a estos. Esta lista es el respaldo para que la
 * tienda funcione aunque la API no conteste.
 */
export interface Producto {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  categoria: string;
  etiqueta: string;
}

export const CATEGORIAS: { id: string; nombre: string }[] = [
  { id: 'todo', nombre: 'Todo' },
  { id: 'libros', nombre: 'Libros' },
  { id: 'cepre', nombre: 'CEPREUNA' },
  { id: 'simulacros', nombre: 'Simulacros' },
  { id: 'examenes', nombre: 'Exámenes pasados' },
];

export const CATALOGO_RESPALDO: Producto[] = [
  { id: 'plataforma-una-mes', nombre: 'Plataforma UNA Puno · Plan mensual', descripcion: 'Simulacros ILIMITADOS con tu nota sobre 3 000 y banqueo UNA por tema, con clave y solución, durante 30 días. Para General, 1.ª Oportunidad, CEPREUNA y Extraordinario.', precio: 30, categoria: 'simulacros', etiqueta: 'Ilimitado 30 días' },
  { id: 'libro-tipo-unap', nombre: 'Libro Tipo UNAP', descripcion: 'Preguntas de admisión de los 18 cursos ordenadas por tema. Ediciones Ciencias, Matemáticas y Letras. Incluye Quizizz de todas las preguntas.', precio: 29.9, categoria: 'libros', etiqueta: 'Incluye Quizizz' },
  { id: 'pack-cepreuna', nombre: 'Pack CEPREUNA', descripcion: 'Solucionarios, Quizizz, simulacros y clases grabadas del ciclo, de la semana 1 a la 16.', precio: 50, categoria: 'cepre', etiqueta: 'Semanas 1–16' },
  { id: 'simulacro-unap', nombre: 'Simulacro UNAP físico / virtual', descripcion: 'Examen simulacro calificado según el prospecto de admisión, para Ingenierías, Biomédicas y Sociales.', precio: 10, categoria: 'simulacros', etiqueta: '' },
  { id: 'cuadernillos-3-areas', nombre: 'Cuadernillos resueltos · 3 áreas', descripcion: 'Ingenierías, Biomédicas y Sociales, con solución paso a paso.', precio: 30, categoria: 'libros', etiqueta: '' },
  { id: 'quizizz-cepreuna-area', nombre: 'Quizizz CEPREUNA por área', descripcion: 'Preguntas reales fijas que reducen tu banco de estudio. Elige Ingenierías, Biomédicas o Sociales.', precio: 20, categoria: 'cepre', etiqueta: '' },
  { id: 'examenes-general', nombre: 'Exámenes pasados · General', descripcion: 'Archivo de exámenes anteriores del examen General de la UNA.', precio: 10, categoria: 'examenes', etiqueta: '' },
  { id: 'examenes-cepreuna', nombre: 'Exámenes pasados · CEPREUNA', descripcion: 'Archivo de exámenes anteriores de CEPREUNA.', precio: 10, categoria: 'examenes', etiqueta: '' },
];

/** Productos que piden elegir área al agregarlos. */
export const OPCIONES: Record<string, string[]> = {
  'quizizz-cepreuna-area': ['Ingenierías', 'Biomédicas', 'Sociales'],
  'simulacro-unap': ['Ingenierías', 'Biomédicas', 'Sociales'],
};

/** Imagen por producto (mockups). Si no hay, se usa una imagen genérica de la categoría. */
const IMAGENES: Record<string, string> = {
  'plataforma-una-mes': '/img/prod/plataforma-una-mes.webp',
  'libro-tipo-unap': '/img/prod/libro-tipo-unap.webp',
  'pack-cepreuna': '/img/prod/pack-cepreuna.webp',
  'simulacro-unap': '/img/prod/simulacro-unap.webp',
  'cuadernillos-3-areas': '/img/prod/cuadernillos-3-areas.webp',
  'quizizz-cepreuna-area': '/img/prod/quizizz-cepreuna-area.webp',
  'examenes-general': '/img/prod/examenes-general.webp',
  'examenes-cepreuna': '/img/prod/examenes-cepreuna.webp',
};
const POR_CATEGORIA: Record<string, string> = {
  libros: '/img/prod/libro-tipo-unap.webp', cepre: '/img/prod/pack-cepreuna.webp', simulacros: '/img/prod/simulacro-unap.webp', examenes: '/img/prod/examenes-general.webp',
};
export const imagenDe = (p: Producto): string => IMAGENES[p.id] ?? POR_CATEGORIA[p.categoria] ?? '/img/prod/libro-tipo-unap.webp';

export const soles = (n: number): string => 'S/ ' + n.toFixed(2);
