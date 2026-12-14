// Cálculos del resumen del administrador. Son funciones puras: reciben los pedidos que ya
// entrega el microservicio de pedidos y devuelven los datos que dibujan los gráficos.
import type { Pedido } from "../componentes/organismos/TablaPedido";

export type Rango = 7 | 30 | 90;

export const RANGOS: { dias: Rango; texto: string }[] = [
  { dias: 7, texto: "7 días" },
  { dias: 30, texto: "30 días" },
  { dias: 90, texto: "90 días" },
];

export const ESTADOS_PEDIDO = ["PAGADO", "ENVIADO", "ENTREGADO", "CANCELADO"] as const;

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

// "2026-11-23" de una fecha (hora local)
export function aFechaIso(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

// "2026-11-23" -> "23 nov"
export function etiquetaDia(iso: string): string {
  return `${Number(iso.slice(8, 10))} ${MESES[Number(iso.slice(5, 7)) - 1]}`;
}

function aUtc(iso: string): number {
  return Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));
}

// Cuántos días antes de "hoy" ocurrió un pedido (0 = hoy). NaN si no tiene fecha válida.
function diasAtras(pedido: Pedido, hoy: Date): number {
  const iso = (pedido.fechaCreacion ?? "").slice(0, 10);
  if (iso.length !== 10) return NaN;
  return Math.round((aUtc(aFechaIso(hoy)) - aUtc(iso)) / 86400000);
}

// Pedidos de los últimos N días (incluye hoy)
export function pedidosEnRango(pedidos: Pedido[], dias: number, hoy: Date = new Date()): Pedido[] {
  return pedidos.filter((p) => {
    const d = diasAtras(p, hoy);
    return d >= 0 && d < dias;
  });
}

// Una venta es un pedido que no fue cancelado
export const sinCancelados = (pedidos: Pedido[]) => pedidos.filter((p) => p.estado !== "CANCELADO");

export interface Kpis {
  ventas: number;
  pedidos: number;
  ticketPromedio: number;
}

export function calcularKpis(pedidosDelRango: Pedido[]): Kpis {
  const ventas = sinCancelados(pedidosDelRango);
  const total = ventas.reduce((suma, p) => suma + (p.total ?? 0), 0);
  return { ventas: total, pedidos: ventas.length, ticketPromedio: ventas.length ? Math.round(total / ventas.length) : 0 };
}

export interface PuntoVenta {
  clave: string;
  etiqueta: string;
  valor: number;   // total vendido ($)
  pedidos: number; // cantidad de pedidos
  detalle: string; // "23 nov" o "17 nov – 23 nov"
}

// Ventas por día (7 y 30 días) o por semana (90 días). El último punto siempre es el más reciente.
export function ventasPorPeriodo(pedidos: Pedido[], dias: number, hoy: Date = new Date()): PuntoVenta[] {
  const semanal = dias > 30;
  const cantidad = semanal ? Math.ceil(dias / 7) : dias;
  const tamano = semanal ? 7 : 1;

  const puntos: PuntoVenta[] = Array.from({ length: cantidad }, (_, i) => {
    // i = 0 es el período más antiguo
    const desdeAtras = (cantidad - 1 - i) * tamano + (tamano - 1); // días atrás del primer día del bloque
    const hastaAtras = (cantidad - 1 - i) * tamano;               // días atrás del último día del bloque
    const inicio = new Date(hoy); inicio.setDate(inicio.getDate() - desdeAtras);
    const fin = new Date(hoy); fin.setDate(fin.getDate() - hastaAtras);
    const a = aFechaIso(inicio), b = aFechaIso(fin);
    return {
      clave: a,
      etiqueta: etiquetaDia(a),
      valor: 0,
      pedidos: 0,
      detalle: semanal ? `${etiquetaDia(a)} – ${etiquetaDia(b)}` : etiquetaDia(a),
    };
  });

  sinCancelados(pedidos).forEach((p) => {
    const d = diasAtras(p, hoy);
    if (!(d >= 0 && d < dias)) return;
    const indice = cantidad - 1 - Math.floor(d / tamano);
    puntos[indice].valor += p.total ?? 0;
    puntos[indice].pedidos += 1;
  });
  return puntos;
}

export interface ConteoEstado {
  estado: (typeof ESTADOS_PEDIDO)[number];
  cantidad: number;
}

// Pedidos por estado, siempre en el mismo orden (el color sigue al estado, no a su tamaño)
export function pedidosPorEstado(pedidos: Pedido[]): ConteoEstado[] {
  return ESTADOS_PEDIDO.map((estado) => ({ estado, cantidad: pedidos.filter((p) => p.estado === estado).length }));
}

export interface ProductoVendido {
  productoId: number;
  nombre: string;
  unidades: number;
  ingresos: number;
}

// Los productos con más unidades vendidas (sin contar pedidos cancelados)
export function productosMasVendidos(pedidos: Pedido[], cuantos = 5): ProductoVendido[] {
  const mapa = new Map<number, ProductoVendido>();
  sinCancelados(pedidos).forEach((p) =>
    (p.items ?? []).forEach((item) => {
      const actual = mapa.get(item.productoId) ?? { productoId: item.productoId, nombre: item.nombre, unidades: 0, ingresos: 0 };
      actual.unidades += item.cantidad;
      actual.ingresos += item.cantidad * item.precioUnitario;
      mapa.set(item.productoId, actual);
    })
  );
  return [...mapa.values()]
    .sort((a, b) => b.unidades - a.unidades || a.nombre.localeCompare(b.nombre))
    .slice(0, cuantos);
}

export const pesos = (n: number) => `$${Math.round(n).toLocaleString("es-CL")}`;

// Escala "bonita" para el eje Y: pasos de 1, 2, 2.5, 5 o 10 (× potencia de 10)
export function escalaBonita(max: number, marcas = 4): { paso: number; cantidad: number } {
  if (max <= 0) return { paso: 1, cantidad: 1 };
  const bruto = max / marcas;
  const magnitud = Math.pow(10, Math.floor(Math.log10(bruto)));
  const paso = ([1, 2, 2.5, 5, 10].map((f) => f * magnitud).find((c) => c >= bruto)) ?? 10 * magnitud;
  return { paso, cantidad: Math.ceil(max / paso) };
}

// Eje Y: completo bajo 10.000 y compacto desde ahí (10K, 20K, 1,5M)
export function formatoEje(n: number): string {
  if (n >= 1_000_000) return `$${+(n / 1_000_000).toFixed(1)}M`.replace(".", ",");
  if (n >= 10_000) return `$${+(n / 1_000).toFixed(1)}K`.replace(".", ",");
  return `$${n.toLocaleString("es-CL")}`;
}
