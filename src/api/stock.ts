// Reposición de stock desde el panel del administrador.
import { API, leerError } from "./config";

// Un producto con este stock o menos se considera "stock bajo".
export const STOCK_BAJO = 5;

export interface ProductoStock {
  id: number;
  nombre: string;
  stock: number;
}

// PUT /api/productos/{id}/reponer?cantidad=N  -> suma N unidades y devuelve el producto actualizado
export async function reponerStock(productoId: number, cantidad: number): Promise<ProductoStock> {
  const res = await fetch(`${API}/productos/${productoId}/reponer?cantidad=${cantidad}`, { method: "PUT" });
  if (!res.ok) {
    throw new Error(await leerError(res, "No se pudo reponer el stock"));
  }
  return res.json();
}
