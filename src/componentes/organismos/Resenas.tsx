import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import Estrellas from "../moleculas/Estrellas";
import { crearResena, eliminarResena, obtenerResenas, puedeOpinar, type ResenasDeProducto } from "../../api/resenas";
import { esAdmin, obtenerUsuario } from "../../api/sesion";

const MAX_COMENTARIO = 500;

// Reseñas de un producto: promedio, lista y formulario (solo para quien compró el producto).
function Resenas({ productoId }: { productoId: number }) {
  const usuario = obtenerUsuario();
  const [datos, setDatos] = useState<ResenasDeProducto | null>(null);
  const [error, setError] = useState("");
  const [puede, setPuede] = useState(false);

  const [estrellas, setEstrellas] = useState(0);
  const [comentario, setComentario] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [errorForm, setErrorForm] = useState("");

  const cargar = useCallback(() => {
    obtenerResenas(productoId)
      .then((d) => { setDatos(d); setError(""); })
      .catch((e) => setError(e instanceof Error ? e.message : "No se pudieron cargar las reseñas"));
  }, [productoId]);

  useEffect(() => {
    cargar();
    if (usuario) puedeOpinar(productoId).then(setPuede);
  }, [productoId, cargar, usuario?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const yaOpino = !!usuario && !!datos?.resenas.some((r) => r.usuarioId === usuario.id);

  async function publicar(e: FormEvent) {
    e.preventDefault();
    if (estrellas === 0) { setErrorForm("Elige cuántas estrellas le das"); return; }
    if (comentario.trim() === "") { setErrorForm("Escribe un comentario"); return; }
    setEnviando(true);
    setErrorForm("");
    try {
      await crearResena(productoId, estrellas, comentario.trim());
      setEstrellas(0);
      setComentario("");
      cargar();
    } catch (err) {
      setErrorForm(err instanceof Error ? err.message : "No se pudo publicar la reseña");
    } finally {
      setEnviando(false);
    }
  }

  async function borrar(id: number) {
    if (!window.confirm("¿Borrar esta reseña?")) return;
    try {
      await eliminarResena(id);
      cargar();
    } catch (err) {
      alert(err instanceof Error ? err.message : "No se pudo borrar la reseña");
    }
  }

  return (
    <section className="card shadow-sm p-4" aria-label="Reseñas del producto">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <h3 className="h5 fw-bold m-0">Opiniones de clientes</h3>
        {datos && datos.total > 0 && <Estrellas valor={datos.promedio} total={datos.total} />}
      </div>

      {error && <p className="text-muted">{error}</p>}
      {datos && datos.total === 0 && !error && <p className="text-muted">Todavía no hay opiniones de este producto.</p>}

      {datos?.resenas.map((r) => (
        <article className="resena" key={r.id}>
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <span className="resena-autor">{r.usuarioNombre}</span>{" "}
              <span className="resena-fecha">· {new Date(r.fechaCreacion).toLocaleDateString("es-CL")}</span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <Estrellas valor={r.estrellas} mostrarNumero={false} />
              <span className="estrellas-texto">{r.estrellas}/5</span>
              {usuario && (usuario.id === r.usuarioId || esAdmin(usuario)) && (
                <button type="button" className="btn btn-outline-danger btn-sm py-0" onClick={() => borrar(r.id)} aria-label={`Borrar reseña de ${r.usuarioNombre}`}>
                  Borrar
                </button>
              )}
            </div>
          </div>
          <p className="resena-comentario">{r.comentario}</p>
        </article>
      ))}

      <hr />
      {!usuario ? (
        <p className="mb-0 text-muted">
          <Link to="/login">Inicia sesión</Link> para dejar tu opinión.
        </p>
      ) : yaOpino ? (
        <p className="mb-0 text-muted">Ya dejaste tu opinión sobre este producto. ¡Gracias!</p>
      ) : !puede ? (
        <p className="mb-0 text-muted">Solo los clientes que compraron este producto pueden opinar.</p>
      ) : (
        <form onSubmit={publicar}>
          <h4 className="h6 fw-bold">Deja tu opinión</h4>
          <div className="selector-estrellas mb-2" role="group" aria-label="Tu puntaje">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n} type="button"
                className={n <= estrellas ? "activa" : ""}
                aria-label={`${n} ${n === 1 ? "estrella" : "estrellas"}`}
                aria-pressed={n === estrellas}
                onClick={() => setEstrellas(n)}
              >
                ★
              </button>
            ))}
          </div>
          <label htmlFor="comentario-resena" className="visually-hidden">Comentario</label>
          <textarea
            id="comentario-resena" className="form-control" rows={3} maxLength={MAX_COMENTARIO}
            placeholder="Cuéntanos qué tal te resultó el producto"
            value={comentario} onChange={(e) => setComentario(e.target.value)}
          />
          <div className="d-flex justify-content-between align-items-center mt-2 gap-2">
            <span className="text-muted small">{comentario.length}/{MAX_COMENTARIO}</span>
            <button type="submit" className="btn btn-volcan" disabled={enviando}>
              {enviando ? "Publicando..." : "Publicar opinión"}
            </button>
          </div>
          {errorForm && <div className="text-danger small mt-2" role="alert">{errorForm}</div>}
        </form>
      )}
    </section>
  );
}

export default Resenas;
