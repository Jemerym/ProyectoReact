// Motivos de la consulta (lista desplegable del formulario de Contacto).
// "valor" es lo que se guarda en la BD (tabla contacto, columna motivo) y "texto" lo que ve la persona.
export const MOTIVOS = [
  { valor: "CONSULTA_GENERAL", texto: "Consulta general" },
  { valor: "ERROR_ENVIO", texto: "Error en el envío o despacho" },
  { valor: "PRODUCTO_MAL_ESTADO", texto: "Producto en mal estado" },
  { valor: "PROBLEMA_PAGO", texto: "Problema con el pago" },
  { valor: "RECLAMO", texto: "Reclamo" },
  { valor: "SUGERENCIA", texto: "Sugerencia" },
  { valor: "OTRO", texto: "Otro" },
] as const;

// Texto legible de un motivo guardado (si es desconocido, lo muestra tal cual)
export function textoMotivo(valor?: string | null): string {
  return MOTIVOS.find((m) => m.valor === valor)?.texto ?? valor ?? "Consulta general";
}
