// Direcciones de entrega guardadas (microservicio de usuarios).
import { API, leerError } from "./config";

export interface Direccion {
  id: number;
  usuarioId: number;
  etiqueta: string;
  direccion: string;
  principal: boolean;
}

export const MAXIMO_DIRECCIONES = 5;

const base = (usuarioId: number) => `${API}/usuarios/${usuarioId}/direcciones`;

export async function listarDirecciones(usuarioId: number): Promise<Direccion[]> {
  const res = await fetch(base(usuarioId));
  if (!res.ok) throw new Error(await leerError(res, "No se pudieron cargar las direcciones"));
  const datos = await res.json();
  return Array.isArray(datos) ? datos : [];
}

export async function crearDireccion(usuarioId: number, etiqueta: string, direccion: string): Promise<Direccion> {
  const res = await fetch(base(usuarioId), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ etiqueta, direccion }),
  });
  if (!res.ok) throw new Error(await leerError(res, "No se pudo guardar la dirección"));
  return res.json();
}

export async function marcarPrincipal(usuarioId: number, id: number): Promise<void> {
  const res = await fetch(`${base(usuarioId)}/${id}/principal`, { method: "PUT" });
  if (!res.ok) throw new Error(await leerError(res, "No se pudo cambiar la dirección principal"));
}

export async function eliminarDireccion(usuarioId: number, id: number): Promise<void> {
  const res = await fetch(`${base(usuarioId)}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error(await leerError(res, "No se pudo eliminar la dirección"));
}
