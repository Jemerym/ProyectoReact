import { useEffect, useMemo, useState } from "react";
import { API, leerError } from "../api/config";
import TablaPedido, { type Pedido } from "../componentes/organismos/TablaPedido";

const ESTADOS = ["PAGADO", "ENVIADO", "ENTREGADO"] as const;
const FILTROS_ESTADO = ["TODOS", "PAGADO", "ENVIADO", "ENTREGADO", "CANCELADO"] as const;
type FiltroEstado = (typeof FILTROS_ESTADO)[number];
type Orden = "nuevos" | "antiguos" | "total";

interface UsuarioBasico { id: number; nombre: string; correo: string }

// Panel del administrador: ve todos los pedidos, los filtra y cambia su estado.
function AdminPedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [usuarios, setUsuarios] = useState<UsuarioBasico[]>([]);
  const [cargando, setCargando] = useState(true);

  const [estado, setEstado] = useState<FiltroEstado>("TODOS");
  const [busqueda, setBusqueda] = useState("");
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [orden, setOrden] = useState<Orden>("nuevos");

  const cargarPedidos = () => {
    fetch(`${API}/pedidos`)
      .then((res) => {
        if (!res.ok) throw new Error("Error al cargar pedidos");
        return res.json();
      })
      .then((datos) => setPedidos(datos))
      .catch(() => alert("No se pudieron cargar los pedidos"))
      .finally(() => setCargando(false));
  };

  useEffect(() => {
    cargarPedidos();
    // Los nombres de clientes son opcionales: si usuarios está apagado se muestra "Usuario #id".
    fetch(`${API}/usuarios`)
      .then((res) => (res.ok ? res.json() : []))
      .then((datos) => setUsuarios(Array.isArray(datos) ? datos.filter((u) => typeof u?.nombre === "string") : []))
      .catch(() => setUsuarios([]));
  }, []);

  // PUT /api/pedidos/{id}/estado?estado=ENVIADO
  const cambiarEstado = async (id: number, nuevo: string) => {
    try {
      const res = await fetch(`${API}/pedidos/${id}/estado?estado=${nuevo}`, { method: "PUT" });
      if (!res.ok) throw new Error(await leerError(res, "No se pudo cambiar el estado"));
      const actualizado: Pedido = await res.json();
      setPedidos((lista) => lista.map((p) => (p.id === id ? actualizado : p)));
    } catch (error) {
      alert(error instanceof Error ? error.message : "No se pudo cambiar el estado");
    }
  };

  const usuarioDe = (id: number) => usuarios.find((u) => u.id === id);
  const etiquetaUsuario = (id: number) => {
    const u = usuarioDe(id);
    return u ? `${u.nombre} (#${id})` : `Usuario #${id}`;
  };

  const contar = (e: FiltroEstado) => (e === "TODOS" ? pedidos.length : pedidos.filter((p) => p.estado === e).length);

  const texto = busqueda.trim().toLowerCase();
  const visibles = useMemo(() => {
    const lista = pedidos.filter((p) => {
      if (estado !== "TODOS" && p.estado !== estado) return false;
      const dia = (p.fechaCreacion ?? "").slice(0, 10);
      if (desde && dia < desde) return false;
      if (hasta && dia > hasta) return false;
      if (texto) {
        const u = usuarios.find((x) => x.id === p.usuarioId);
        const campos = [`#${p.id}`, String(p.id), `usuario #${p.usuarioId}`, p.direccionEntrega ?? "", u?.nombre ?? "", u?.correo ?? ""];
        if (!campos.some((c) => c.toLowerCase().includes(texto))) return false;
      }
      return true;
    });
    return lista.sort((a, b) => {
      if (orden === "total") return b.total - a.total;
      const cmp = (a.fechaCreacion ?? "").localeCompare(b.fechaCreacion ?? "") || a.id - b.id;
      return orden === "antiguos" ? cmp : -cmp;
    });
  }, [pedidos, usuarios, estado, desde, hasta, texto, orden]);

  const hayFiltros = estado !== "TODOS" || busqueda !== "" || desde !== "" || hasta !== "" || orden !== "nuevos";
  const limpiar = () => { setEstado("TODOS"); setBusqueda(""); setDesde(""); setHasta(""); setOrden("nuevos"); };

  return (
    <div className="container mt-4">
      <h2 className="mb-4 text-center fw-bold">Pedidos</h2>

      {!cargando && pedidos.length > 0 && (
        <div className="card shadow-sm p-3 mb-4">
          <div className="d-flex flex-wrap gap-2 mb-3" role="group" aria-label="Filtrar por estado">
            {FILTROS_ESTADO.map((e) => (
              <button
                key={e} type="button" aria-pressed={estado === e}
                className={`btn btn-sm ${estado === e ? "btn-dark" : "btn-outline-dark"}`}
                onClick={() => setEstado(e)}
              >
                {e === "TODOS" ? "Todos" : e} <span className="badge bg-secondary ms-1">{contar(e)}</span>
              </button>
            ))}
          </div>
          <div className="row g-2 align-items-end">
            <div className="col-12 col-md-4">
              <label htmlFor="f-busqueda" className="form-label small mb-1">Buscar</label>
              <input
                id="f-busqueda" type="search" className="form-control form-control-sm"
                placeholder="N° pedido, cliente, correo o dirección"
                value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
            <div className="col-6 col-md-2">
              <label htmlFor="f-desde" className="form-label small mb-1">Desde</label>
              <input id="f-desde" type="date" className="form-control form-control-sm" value={desde} max={hasta || undefined} onChange={(e) => setDesde(e.target.value)} />
            </div>
            <div className="col-6 col-md-2">
              <label htmlFor="f-hasta" className="form-label small mb-1">Hasta</label>
              <input id="f-hasta" type="date" className="form-control form-control-sm" value={hasta} min={desde || undefined} onChange={(e) => setHasta(e.target.value)} />
            </div>
            <div className="col-12 col-md-2">
              <label htmlFor="f-orden" className="form-label small mb-1">Ordenar</label>
              <select id="f-orden" className="form-select form-select-sm" value={orden} onChange={(e) => setOrden(e.target.value as Orden)}>
                <option value="nuevos">Más nuevos primero</option>
                <option value="antiguos">Más antiguos primero</option>
                <option value="total">Mayor total</option>
              </select>
            </div>
            <div className="col-12 col-md-2">
              <button type="button" className="btn btn-outline-secondary btn-sm w-100" onClick={limpiar} disabled={!hayFiltros}>
                Limpiar filtros
              </button>
            </div>
          </div>
          <p className="text-muted small mt-3 mb-0" aria-live="polite">
            Mostrando {visibles.length} de {pedidos.length} pedidos
          </p>
        </div>
      )}

      {cargando && <p className="text-center">Cargando...</p>}
      {!cargando && pedidos.length === 0 && <p className="text-center fs-5">No hay pedidos.</p>}
      {!cargando && pedidos.length > 0 && visibles.length === 0 && (
        <p className="text-center fs-5">Ningún pedido coincide con los filtros.</p>
      )}

      {visibles.map((pedido) => (
        <TablaPedido key={pedido.id} pedido={pedido}>
          <div className="d-flex align-items-center gap-2">
            <span className="text-muted small">{etiquetaUsuario(pedido.usuarioId)}</span>
            {pedido.estado === "CANCELADO" ? (
              <span className="text-danger small fw-bold">Cancelado por el cliente</span>
            ) : (
              <select
                className="form-select form-select-sm w-auto"
                aria-label={`Estado del pedido ${pedido.id}`}
                value={pedido.estado}
                onChange={(e) => cambiarEstado(pedido.id, e.target.value)}
              >
                {ESTADOS.map((e) => (
                  <option key={e} value={e}>{e}</option>
                ))}
              </select>
            )}
          </div>
        </TablaPedido>
      ))}
    </div>
  );
}

export default AdminPedidos;
