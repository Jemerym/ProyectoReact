// Reseñas de productos (microservicio resenas).
import { API, leerError } from "./config";

export interface Resena {
  id: number;
  productoId: number;
  usuarioId: number;
  usuarioNombre: string;
  estrellas: number;
  comentario: string;
  fechaCreacion: string;
}

export interface ResenasDeProducto {
  promedio: number;
  total: number;
  resenas: Resena[];
}

export interface ResumenProducto {
  productoId: number;
  promedio: number;
  total: number;
}

export async function obtenerResenas(productoId: number): Promise<ResenasDeProducto> {
  const res = await fetch(`${API}/resenas/producto/${productoId}`);
  if (!res.ok) throw new Error(await leerError(res, "No se pudieron cargar las reseñas"));
  const datos = await res.json();
  return { promedio: datos.promedio ?? 0, total: datos.total ?? 0, resenas: Array.isArray(datos.resenas) ? datos.resenas : [] };
}

// Promedios de todos los productos, para mostrar estrellas en el catálogo. Si falla, simplemente no se muestran.
export async function obtenerResumenes(): Promise<Record<number, ResumenProducto>> {
  try {
    const res = await fetch(`${API}/resenas/resumen`);
    if (!res.ok) return {};
    const datos = await res.json();
    const mapa: Record<number, ResumenProducto> = {};
    if (Array.isArray(datos)) datos.forEach((r: ResumenProducto) => (mapa[r.productoId] = r));
    return mapa;
  } catch {
    return {};
  }
}

export async function puedeOpinar(productoId: number): Promise<boolean> {
  try {
    const res = await fetch(`${API}/resenas/puede-opinar/${productoId}`);
    if (!res.ok) return false;
    return (await res.json()).puede === true;
  } catch {
    return false;
  }
}

export async function crearResena(productoId: number, estrellas: number, comentario: string): Promise<Resena> {
  const res = await fetch(`${API}/resenas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productoId, estrellas, comentario }),
  });
  if (!res.ok) throw new Error(await leerError(res, "No se pudo publicar la reseña"));
  return res.json();
}

export async function eliminarResena(id: number): Promise<void> {
  const res = await fetch(`${API}/resenas/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error(await leerError(res, "No se pudo borrar la reseña"));
}
