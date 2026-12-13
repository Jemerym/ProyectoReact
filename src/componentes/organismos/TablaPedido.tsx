import { Fragment, type ReactNode } from "react";

export interface ItemPedido {
  productoId: number;
  nombre: string;
  precioUnitario: number;
  cantidad: number;
}

export interface Pedido {
  id: number;
  usuarioId: number;
  total: number;
  metodoPago: string;
  direccionEntrega: string;
  estado: "PAGADO" | "ENVIADO" | "ENTREGADO" | "CANCELADO";
  fechaCreacion: string;
  items: ItemPedido[];
}

// Pasos de la línea de avance (CANCELADO no tiene línea)
const PASOS = ["PAGADO", "ENVIADO", "ENTREGADO"] as const;
const NOMBRE_PASO: Record<string, string> = { PAGADO: "Pagado", ENVIADO: "Enviado", ENTREGADO: "Entregado" };

// Etiqueta de color según el estado (los colores están en volcan.css: .estado-PAGADO, .estado-ENVIADO...)
export function EstadoPedido({ estado }: { estado: string }) {
  return <span className={`estado-pedido estado-${estado}`}>{estado}</span>;
}

// Pagado → Enviado → Entregado, pintando en naranjo los pasos ya cumplidos
function LineaAvance({ estado }: { estado: string }) {
  const actual = PASOS.indexOf(estado as (typeof PASOS)[number]);
  return (
    <div className="avance" aria-label={`Avance del pedido: ${estado}`}>
      {PASOS.map((paso, i) => (
        <Fragment key={paso}>
          {i > 0 && <div className={`avance-linea ${i <= actual ? "hecha" : ""}`} />}
          <div className={`avance-paso ${i <= actual ? "hecho" : ""}`}>
            <span className="avance-punto">{i <= actual ? "✓" : ""}</span>
            {NOMBRE_PASO[paso]}
          </div>
        </Fragment>
      ))}
    </div>
  );
}

type Props = {
  pedido: Pedido;
  children?: ReactNode; // espacio para acciones extra (ej: botones del administrador)
};

// Card con el detalle de un pedido. La usan "Mis pedidos" y el panel de pedidos del admin.
function TablaPedido({ pedido, children }: Props) {
  return (
    <div className={`card card-pedido p-3 p-md-4 mb-4 ${pedido.estado === "CANCELADO" ? "cancelado" : ""}`}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <h5 className="m-0 fw-bold">Pedido N° {pedido.id}</h5>
        <EstadoPedido estado={pedido.estado} />
      </div>
      {pedido.estado !== "CANCELADO" && <LineaAvance estado={pedido.estado} />}
      <p className="mb-1 text-muted">
        {new Date(pedido.fechaCreacion).toLocaleString("es-CL")} · {pedido.metodoPago}
      </p>
      <p className="mb-2">Entrega: {pedido.direccionEntrega}</p>

      <div className="table-responsive">
        <table className="table table-sm align-middle mb-2">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Precio</th>
              <th>Cantidad</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>
            {pedido.items.map((item) => (
              <tr key={item.productoId}>
                <td>{item.nombre}</td>
                <td>${item.precioUnitario.toLocaleString("es-CL")}</td>
                <td>{item.cantidad}</td>
                <td>${(item.precioUnitario * item.cantidad).toLocaleString("es-CL")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <h5 className="m-0 fw-bold">Total: ${pedido.total.toLocaleString("es-CL")}</h5>
        {children}
      </div>
    </div>
  );
}

export default TablaPedido;
