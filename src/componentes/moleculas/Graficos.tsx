// Gráficos del resumen del administrador, dibujados con SVG/HTML (sin librerías externas).
// Cada gráfico trae: tooltip al pasar el mouse o enfocar con teclado, y un botón "Ver tabla".
import { useEffect, useRef, useState, type ReactNode } from "react";
import "./graficos.css";
import {
  escalaBonita, formatoEje, pesos,
  type ConteoEstado, type ProductoVendido, type PuntoVenta,
} from "../../api/estadisticas";

interface Tip { x: number; y: number; titulo: string; detalle: string }
interface Tabla { columnas: string[]; filas: (string | number)[][] }
interface Herramientas {
  mostrar: (e: React.MouseEvent | React.FocusEvent, titulo: string, detalle: string) => void;
  ocultar: () => void;
}

// Ancho disponible del contenedor (en jsdom no existe ResizeObserver: se usa 640)
function useAncho(ref: React.RefObject<HTMLDivElement | null>) {
  const [ancho, setAncho] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medir = () => { if (el.clientWidth > 0) setAncho(el.clientWidth); };
    medir();
    if (typeof ResizeObserver === "undefined") return;
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref]);
  return ancho;
}

// Marco común: título, botón de tabla y capa del tooltip
function Marco({ titulo, subtitulo, tabla, vacio, children }: {
  titulo: string; subtitulo: string; tabla: Tabla; vacio?: string;
  children: (h: Herramientas, ancho: number) => ReactNode;
}) {
  const [caja, setCaja] = useState<HTMLElement | null>(null);
  const lienzo = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);
  const [verTabla, setVerTabla] = useState(false);
  const ancho = useAncho(lienzo);

  const herramientas: Herramientas = {
    mostrar: (e, t, d) => {
      const marco = caja?.getBoundingClientRect();
      const marca = (e.currentTarget as Element).getBoundingClientRect();
      if (!marco) return;
      setTip({ x: marca.left - marco.left + marca.width / 2, y: marca.top - marco.top, titulo: t, detalle: d });
    },
    ocultar: () => setTip(null),
  };

  return (
    <figure className="graf" ref={setCaja}>
      <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
        <div>
          <h3 className="graf-titulo">{titulo}</h3>
          <p className="graf-sub">{subtitulo}</p>
        </div>
        <button type="button" className="btn btn-outline-secondary btn-sm text-nowrap" onClick={() => setVerTabla((v) => !v)}>
          {verTabla ? "Ver gráfico" : "Ver tabla"}
        </button>
      </div>

      {verTabla ? (
        <div className="table-responsive">
          <table className="table table-sm mb-0">
            <thead><tr>{tabla.columnas.map((c) => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>{tabla.filas.map((f, i) => <tr key={i}>{f.map((v, j) => <td key={j}>{v}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ) : vacio ? (
        <p className="graf-vacio mb-0">{vacio}</p>
      ) : (
        <div className="graf-lienzo" ref={lienzo}>{children(herramientas, ancho)}</div>
      )}

      {tip && !verTabla && (
        <div className="graf-tip" style={{ left: tip.x, top: tip.y }} role="tooltip">
          <strong>{tip.titulo}</strong>
          <span>{tip.detalle}</span>
        </div>
      )}
    </figure>
  );
}

// ---------- Ventas por día / semana ----------
export function GraficoVentas({ puntos, agrupado }: { puntos: PuntoVenta[]; agrupado: "día" | "semana" }) {
  const total = puntos.reduce((s, p) => s + p.valor, 0);
  const tabla: Tabla = {
    columnas: [agrupado === "día" ? "Día" : "Semana", "Pedidos", "Ventas"],
    filas: puntos.map((p) => [p.detalle, p.pedidos, pesos(p.valor)]),
  };
  return (
    <Marco
      titulo={`Ventas por ${agrupado}`}
      subtitulo="Pedidos pagados, enviados y entregados (sin cancelados)"
      tabla={tabla}
      vacio={total === 0 ? "Sin ventas en este período" : undefined}
    >
      {(h, ancho) => <ColumnasVentas puntos={puntos} ancho={ancho} h={h} />}
    </Marco>
  );
}

function ColumnasVentas({ puntos, ancho, h }: { puntos: PuntoVenta[]; ancho: number; h: Herramientas }) {
  const alto = 230, izq = 56, der = 8, arriba = 22, abajo = 28;
  const [activo, setActivo] = useState<number | null>(null);
  const max = Math.max(...puntos.map((p) => p.valor));
  const { paso, cantidad } = escalaBonita(max);
  const tope = paso * cantidad;
  const anchoUtil = Math.max(ancho - izq - der, 40);
  const banda = anchoUtil / puntos.length;
  const grosor = Math.min(24, Math.max(3, banda - 2));
  const altoUtil = alto - arriba - abajo;
  const y = (v: number) => arriba + altoUtil - (v / tope) * altoUtil;
  const cadaCuantos = Math.max(1, Math.ceil(64 / banda)); // una etiqueta de eje cada ~64px
  const indicePico = puntos.findIndex((p) => p.valor === max);

  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} height={alto} role="img" aria-label="Gráfico de ventas">
      {Array.from({ length: cantidad + 1 }, (_, i) => i * paso).map((v) => (
        <g key={v}>
          <line className={v === 0 ? "graf-eje" : "graf-grilla"} x1={izq} x2={ancho - der} y1={y(v)} y2={y(v)} />
          <text x={izq - 8} y={y(v) + 4} textAnchor="end">{formatoEje(v)}</text>
        </g>
      ))}
      {puntos.map((p, i) => {
        const cx = izq + banda * i + banda / 2;
        const x = cx - grosor / 2;
        const top = y(p.valor);
        const altura = y(0) - top;
        const r = Math.min(4, altura);
        return (
          <g key={p.clave}>
            {p.valor > 0 && (
              <path
                className={`graf-barra ${activo === i ? "activa" : ""}`}
                d={`M${x},${y(0)} V${top + r} Q${x},${top} ${x + r},${top} H${x + grosor - r} Q${x + grosor},${top} ${x + grosor},${top + r} V${y(0)} Z`}
              />
            )}
            {i % cadaCuantos === 0 && <text x={cx} y={alto - 8} textAnchor="middle">{p.etiqueta}</text>}
            {i === indicePico && p.valor > 0 && (
              <text className="graf-valor" x={cx} y={top - 6} textAnchor="middle">{pesos(p.valor)}</text>
            )}
            {/* zona de hover más grande que la barra */}
            <rect
              className="graf-zona" x={izq + banda * i} y={arriba} width={banda} height={altoUtil}
              tabIndex={0} aria-label={`${p.detalle}: ${pesos(p.valor)} en ${p.pedidos} pedidos`}
              onMouseEnter={(e) => { setActivo(i); h.mostrar(e, pesos(p.valor), `${p.detalle} · ${p.pedidos} ${p.pedidos === 1 ? "pedido" : "pedidos"}`); }}
              onFocus={(e) => { setActivo(i); h.mostrar(e, pesos(p.valor), `${p.detalle} · ${p.pedidos} ${p.pedidos === 1 ? "pedido" : "pedidos"}`); }}
              onMouseLeave={() => { setActivo(null); h.ocultar(); }}
              onBlur={() => { setActivo(null); h.ocultar(); }}
            />
          </g>
        );
      })}
    </svg>
  );
}

// ---------- Productos más vendidos ----------
export function GraficoMasVendidos({ productos }: { productos: ProductoVendido[] }) {
  const max = Math.max(1, ...productos.map((p) => p.unidades));
  const tabla: Tabla = {
    columnas: ["Producto", "Unidades", "Ingresos"],
    filas: productos.map((p) => [p.nombre, p.unidades, pesos(p.ingresos)]),
  };
  return (
    <Marco
      titulo="Productos más vendidos"
      subtitulo="Unidades vendidas en el período (sin cancelados)"
      tabla={tabla}
      vacio={productos.length === 0 ? "Sin ventas en este período" : undefined}
    >
      {(h) => (
        <div>
          {productos.map((p) => (
            <div
              className="graf-fila" key={p.productoId} tabIndex={0}
              aria-label={`${p.nombre}: ${p.unidades} unidades`}
              onMouseEnter={(e) => h.mostrar(e, `${p.unidades} unidades`, `${p.nombre} · ${pesos(p.ingresos)}`)}
              onFocus={(e) => h.mostrar(e, `${p.unidades} unidades`, `${p.nombre} · ${pesos(p.ingresos)}`)}
              onMouseLeave={h.ocultar} onBlur={h.ocultar}
            >
              <span className="graf-fila-nombre" title={p.nombre}>{p.nombre}</span>
              <div className="graf-pista">
                <div className="graf-fila-barra" style={{ width: `${(p.unidades / max) * 100}%` }}>
                  <span className="graf-fila-valor">{p.unidades}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Marco>
  );
}

// ---------- Pedidos por estado (barra segmentada) ----------
const COLOR_ESTADO: Record<string, { fondo: string; texto: string }> = {
  PAGADO: { fondo: "var(--graf-pagado)", texto: "#ffffff" },
  ENVIADO: { fondo: "var(--graf-enviado)", texto: "#0b0b0b" },
  ENTREGADO: { fondo: "var(--graf-entregado)", texto: "#ffffff" },
  CANCELADO: { fondo: "var(--graf-cancelado)", texto: "#0b0b0b" },
};

export function GraficoEstados({ conteo }: { conteo: ConteoEstado[] }) {
  const total = conteo.reduce((s, c) => s + c.cantidad, 0);
  const tabla: Tabla = {
    columnas: ["Estado", "Pedidos", "Porcentaje"],
    filas: conteo.map((c) => [c.estado, c.cantidad, total ? `${Math.round((c.cantidad / total) * 100)}%` : "0%"]),
  };
  return (
    <Marco
      titulo="Pedidos por estado"
      subtitulo={`${total} ${total === 1 ? "pedido" : "pedidos"} en el período`}
      tabla={tabla}
      vacio={total === 0 ? "Sin pedidos en este período" : undefined}
    >
      {(h) => (
        <>
          <div className="graf-segmentos" role="img" aria-label="Pedidos por estado">
            {conteo.filter((c) => c.cantidad > 0).map((c) => {
              const pct = Math.round((c.cantidad / total) * 100);
              const detalle = `${c.cantidad} ${c.cantidad === 1 ? "pedido" : "pedidos"} · ${pct}%`;
              return (
                <div
                  key={c.estado} className="graf-segmento" tabIndex={0}
                  aria-label={`${c.estado}: ${detalle}`}
                  style={{ flexGrow: c.cantidad, flexBasis: 0, background: COLOR_ESTADO[c.estado].fondo, color: COLOR_ESTADO[c.estado].texto }}
                  onMouseEnter={(e) => h.mostrar(e, c.estado, detalle)}
                  onFocus={(e) => h.mostrar(e, c.estado, detalle)}
                  onMouseLeave={h.ocultar} onBlur={h.ocultar}
                >
                  {pct >= 12 ? `${pct}%` : ""}
                </div>
              );
            })}
          </div>
          <ul className="graf-leyenda">
            {conteo.map((c) => (
              <li key={c.estado}>
                <span className="graf-llave" style={{ background: COLOR_ESTADO[c.estado].fondo }} />
                {c.estado} <strong>{c.cantidad}</strong>
              </li>
            ))}
          </ul>
        </>
      )}
    </Marco>
  );
}
