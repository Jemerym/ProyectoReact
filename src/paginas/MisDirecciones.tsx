import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import EstadoVacio from "../componentes/moleculas/EstadoVacio";
import { obtenerUsuario } from "../api/sesion";
import {
  crearDireccion, eliminarDireccion, listarDirecciones, marcarPrincipal, MAXIMO_DIRECCIONES,
  type Direccion,
} from "../api/direcciones";

// El cliente guarda hasta 5 direcciones de entrega y elige una como principal.
function MisDirecciones() {
  const usuario = obtenerUsuario();
  const usuarioId = usuario?.id as number;
  const [direcciones, setDirecciones] = useState<Direccion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [etiqueta, setEtiqueta] = useState("");
  const [direccion, setDireccion] = useState("");
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cargar = () =>
    listarDirecciones(usuarioId)
      .then(setDirecciones)
      .catch((e) => setError(e instanceof Error ? e.message : "No se pudieron cargar las direcciones"))
      .finally(() => setCargando(false));

  useEffect(() => {
    cargar();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function agregar(e: FormEvent) {
    e.preventDefault();
    setGuardando(true);
    setError("");
    try {
      await crearDireccion(usuarioId, etiqueta.trim(), direccion.trim());
      setEtiqueta("");
      setDireccion("");
      await cargar();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar la dirección");
    } finally {
      setGuardando(false);
    }
  }

  async function accion(fn: () => Promise<void>) {
    setError("");
    try {
      await fn();
      await cargar();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo completar la acción");
    }
  }

  const lleno = direcciones.length >= MAXIMO_DIRECCIONES;

  return (
    <div className="container mt-5 mb-5" style={{ maxWidth: "760px" }}>
      <h2 className="mb-4 text-center titulo-seccion">Mis direcciones</h2>

      <div className="card card-pedido p-3 p-md-4 mb-4">
        {cargando ? (
          <p className="text-center m-0">Cargando...</p>
        ) : direcciones.length === 0 ? (
          <EstadoVacio icono="buscar" titulo="Aún no guardas direcciones." texto="Agrega una abajo y la tendrás lista al pagar." />
        ) : (
          direcciones.map((d) => (
            <div className="direccion-fila" key={d.id}>
              <div>
                <strong>{d.etiqueta}</strong>{" "}
                {d.principal && <span className="badge bg-dark">Principal</span>}
                <div className="text-muted">{d.direccion}</div>
              </div>
              <div className="d-flex gap-2">
                {!d.principal && (
                  <button className="btn btn-outline-dark btn-sm" onClick={() => accion(() => marcarPrincipal(usuarioId, d.id))}>
                    Hacer principal
                  </button>
                )}
                <button
                  className="btn btn-outline-danger btn-sm" aria-label={`Eliminar dirección ${d.etiqueta}`}
                  onClick={() => window.confirm(`¿Eliminar la dirección "${d.etiqueta}"?`) && accion(() => eliminarDireccion(usuarioId, d.id))}
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <form className="card card-pedido p-3 p-md-4" onSubmit={agregar}>
        <h3 className="h5 fw-bold">Agregar dirección</h3>
        <div className="row g-2">
          <div className="col-12 col-md-4">
            <label className="form-label" htmlFor="dir-etiqueta">Nombre</label>
            <input id="dir-etiqueta" className="form-control" placeholder="Casa, Trabajo..." maxLength={40}
              value={etiqueta} onChange={(e) => setEtiqueta(e.target.value)} disabled={lleno} />
          </div>
          <div className="col-12 col-md-8">
            <label className="form-label" htmlFor="dir-direccion">Dirección</label>
            <input id="dir-direccion" className="form-control" placeholder="Ej: Av. Providencia 1234, Santiago" maxLength={200}
              value={direccion} onChange={(e) => setDireccion(e.target.value)} disabled={lleno} />
          </div>
        </div>
        {error && <div className="text-danger small mt-2" role="alert">{error}</div>}
        <div className="d-flex justify-content-between align-items-center mt-3">
          <span className="text-muted small">{direcciones.length} de {MAXIMO_DIRECCIONES} guardadas</span>
          <button type="submit" className="btn btn-volcan" disabled={guardando || lleno}>
            {guardando ? "Guardando..." : "Guardar dirección"}
          </button>
        </div>
        {lleno && <div className="text-muted small mt-2">Llegaste al máximo: elimina una para agregar otra.</div>}
      </form>

      <div className="text-center mt-4"><Link to="/carrito">Ir al carrito</Link></div>
    </div>
  );
}

export default MisDirecciones;
