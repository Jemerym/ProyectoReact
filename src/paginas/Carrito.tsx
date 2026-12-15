import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import BotonEliminar from "../componentes/atomos/BotonEliminar";
import EstadoVacio from "../componentes/moleculas/EstadoVacio";
import { FilasEsqueleto } from "../componentes/moleculas/Esqueletos";
import { API, leerError } from "../api/config";
import { obtenerUsuario } from "../api/sesion";
import { crearDireccion, listarDirecciones, MAXIMO_DIRECCIONES, type Direccion } from "../api/direcciones";
import {
  cambiarCantidad,
  obtenerCarrito,
  quitarDelCarrito,
  vaciarCarrito,
  type CarritoDatos,
  type ItemCarrito,
} from "../api/carrito";

function Carrito() {
  const navegacion = useNavigate();
  const usuario = obtenerUsuario();
  const usuarioId = usuario?.id;

  const [carrito, setCarrito] = useState<CarritoDatos | null>(null);
  const [cargando, setCargando] = useState(true);
  const [direccion, setDireccion] = useState("");
  const [guardadas, setGuardadas] = useState<Direccion[]>([]);
  const [guardarDireccion, setGuardarDireccion] = useState(false);
  const [etiquetaNueva, setEtiquetaNueva] = useState("Casa");
  const [metodoPago, setMetodoPago] = useState("TARJETA");
  const [pagando, setPagando] = useState(false);

  // El carrito se lee desde el microservicio (MySQL), no desde localStorage.
  useEffect(() => {
    if (!usuarioId) return;
    obtenerCarrito(usuarioId)
      .then((datos) => setCarrito(datos))
      .catch(() => alert("No se pudo cargar el carrito"))
      .finally(() => setCargando(false));
  }, [usuarioId]);

  // Direcciones guardadas: se sugiere la principal; si falla, el cliente escribe la dirección a mano.
  useEffect(() => {
    if (!usuarioId) return;
    listarDirecciones(usuarioId)
      .then((lista) => {
        setGuardadas(lista);
        const principal = lista.find((d) => d.principal) ?? lista[0];
        if (principal) setDireccion((actual) => actual || principal.direccion);
      })
      .catch(() => {});
  }, [usuarioId]);

  // Sin sesión no hay carrito: cada carrito pertenece a un usuario.
  if (!usuarioId) {
    return (
      <div className="container mt-5" style={{ maxWidth: 720 }}>
        <h2 className="mb-4 text-center titulo-seccion">Carrito de Compras</h2>
        <EstadoVacio
          icono="usuario"
          titulo="Inicia sesión para ver tu carrito."
          texto="Tu carrito se guarda en tu cuenta, así no pierdes nada aunque cambies de equipo."
          boton={{ texto: "Iniciar sesión", link: "/login" }}
        />
      </div>
    );
  }

  const items: ItemCarrito[] = carrito?.items ?? [];

  const actualizar = async (accion: () => Promise<CarritoDatos>) => {
    try {
      setCarrito(await accion());
    } catch (error) {
      alert(error instanceof Error ? error.message : "No se pudo actualizar el carrito");
    }
  };

  const eliminar = (productoId: number) => actualizar(() => quitarDelCarrito(usuarioId, productoId));

  const cambiar = (item: ItemCarrito, cantidad: number) =>
    actualizar(() => cambiarCantidad(usuarioId, item.productoId, cantidad));

  const vaciar = async () => {
    try {
      await vaciarCarrito(usuarioId);
      setCarrito({ usuarioId, items: [], total: 0 });
    } catch (error) {
      alert(error instanceof Error ? error.message : "No se pudo vaciar el carrito");
    }
  };

  // Paga el carrito. React solo manda qué productos y cuántos:
  // el microservicio de pedidos pide los precios reales a productos, descuenta el stock
  // (y lo devuelve si algo falla) y guarda el pedido. Después se vacía el carrito.
  const pagar = async () => {
    if (pagando) return;

    if (direccion.trim() === "") {
      alert("Debe ingresar la dirección de entrega");
      return;
    }

    setPagando(true);
    try {
      const res = await fetch(`${API}/pedidos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuarioId,
          direccionEntrega: direccion.trim(),
          metodoPago,
          items: items.map((p) => ({ productoId: p.productoId, cantidad: p.cantidad })),
        }),
      });
      if (!res.ok) {
        // Ej: "Stock insuficiente para Cilindro GLP 11 kg"
        throw new Error(await leerError(res, "No se pudo registrar el pedido"));
      }
      const pedido = await res.json();

      // El pedido ya quedó guardado; si vaciar falla solo se avisa en consola.
      await vaciarCarrito(usuarioId).catch((e) => console.error("No se pudo vaciar el carrito:", e));
      setCarrito({ usuarioId, items: [], total: 0 });

      // Si pidió guardar la dirección, se guarda sin bloquear la compra (el pedido ya está hecho).
      if (guardarDireccion && puedeGuardarDireccion) {
        await crearDireccion(usuarioId, etiquetaNueva.trim() || "Casa", direccion.trim()).catch(() => {});
      }

      alert(`La compra fue realizada con exito. Pedido N° ${pedido.id}`);
      navegacion("/mis-pedidos");
    } catch (error) {
      console.error("Error al pagar:", error);
      alert(error instanceof Error && error.message !== "Failed to fetch"
        ? error.message
        : "No se pudo conectar con el servidor. Intente nuevamente.");
    } finally {
      setPagando(false);
    }
  };

  // Se ofrece guardar la dirección solo si es nueva y aún hay espacio (máximo 5).
  const puedeGuardarDireccion =
    direccion.trim() !== "" &&
    guardadas.length < MAXIMO_DIRECCIONES &&
    !guardadas.some((d) => d.direccion.trim().toLowerCase() === direccion.trim().toLowerCase());

  return (
    <div className="container mt-5">
      <h2 className="mb-4 text-center titulo-seccion">Carrito de Compras</h2>

      {cargando ? (
        <FilasEsqueleto cantidad={3} />
      ) : items.length === 0 ? (
        <EstadoVacio
          icono="carrito"
          titulo="El carrito está vacío."
          texto="Agrega cilindros, reguladores o accesorios desde el catálogo."
          boton={{ texto: "Volver al catálogo", link: "/productos" }}
        />
      ) : (
        <div className="card card-pedido p-3 p-md-4">
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Precio</th>
                  <th>Cantidad</th>
                  <th>Subtotal</th>
                  <th style={{ width: "120px" }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {items.map((p) => (
                  <tr key={p.productoId}>
                    <td>
                      <img src={p.imagen} alt={p.nombre} width="52" height="52" className="me-2 bg-white border rounded-3" style={{ objectFit: "contain" }} />
                      {p.nombre}
                    </td>
                    <td>${p.precio.toLocaleString("es-CL")}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <button
                          className="btn btn-outline-secondary btn-sm"
                          aria-label={`Quitar una unidad de ${p.nombre}`}
                          onClick={() => cambiar(p, p.cantidad - 1)}
                          disabled={pagando}
                        >
                          −
                        </button>
                        <span>{p.cantidad}</span>
                        <button
                          className="btn btn-outline-secondary btn-sm"
                          aria-label={`Agregar una unidad de ${p.nombre}`}
                          onClick={() => cambiar(p, p.cantidad + 1)}
                          disabled={pagando}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>${p.subtotal.toLocaleString("es-CL")}</td>
                    <td>
                      <BotonEliminar alClikear={() => eliminar(p.productoId)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Datos de entrega y pago */}
          <div className="row g-3 mt-1">
            <div className="col-12 col-md-8">
              <label className="form-label" htmlFor="direccion">Dirección de entrega</label>
              {guardadas.length > 0 && (
                <select
                  className="form-select mb-2"
                  aria-label="Mis direcciones guardadas"
                  value={guardadas.find((d) => d.direccion === direccion)?.id ?? ""}
                  onChange={(e) => {
                    const elegida = guardadas.find((d) => String(d.id) === e.target.value);
                    setDireccion(elegida ? elegida.direccion : "");
                  }}
                >
                  <option value="">Escribir otra dirección</option>
                  {guardadas.map((d) => (
                    <option key={d.id} value={d.id}>{d.etiqueta} — {d.direccion}</option>
                  ))}
                </select>
              )}
              <input
                id="direccion"
                type="text"
                className="form-control"
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                placeholder="Ej: Av. Providencia 1234, Santiago"
              />
              {puedeGuardarDireccion && (
                <div className="d-flex flex-wrap align-items-center gap-2 mt-2">
                  <div className="form-check m-0">
                    <input
                      id="guardar-direccion" type="checkbox" className="form-check-input"
                      checked={guardarDireccion} onChange={(e) => setGuardarDireccion(e.target.checked)}
                    />
                    <label htmlFor="guardar-direccion" className="form-check-label">Guardar esta dirección</label>
                  </div>
                  {guardarDireccion && (
                    <input
                      className="form-control form-control-sm w-auto" aria-label="Nombre de la dirección"
                      maxLength={40} value={etiquetaNueva} onChange={(e) => setEtiquetaNueva(e.target.value)}
                    />
                  )}
                </div>
              )}
            </div>
            <div className="col-12 col-md-4">
              <label className="form-label" htmlFor="metodoPago">Método de pago</label>
              <select
                id="metodoPago"
                className="form-select"
                value={metodoPago}
                onChange={(e) => setMetodoPago(e.target.value)}
              >
                <option value="TARJETA">Tarjeta</option>
                <option value="TRANSFERENCIA">Transferencia</option>
                <option value="EFECTIVO">Efectivo</option>
              </select>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
            <button className="btn btn-outline-danger btn-sm" onClick={vaciar} disabled={pagando}>
              Vaciar Carrito
            </button>
            <h4 className="m-0 fw-bold" style={{ color: "var(--volcan-naranjo)" }}>Total a pagar: ${(carrito?.total ?? 0).toLocaleString("es-CL")}</h4>

            <button className="btn btn-volcan btn-lg px-4" onClick={pagar} disabled={pagando}>
              {pagando ? "Procesando..." : "Pagar"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Carrito;
