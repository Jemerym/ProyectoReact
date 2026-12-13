import { useEffect, useState } from "react";
import { API_CONTACTOS } from "../api/config";
import { obtenerUsuario } from "../api/sesion";
import EstadoVacio from "../componentes/moleculas/EstadoVacio";
import { FilasEsqueleto } from "../componentes/moleculas/Esqueletos";
import { textoMotivo } from "../api/motivos";
import type { Contacto } from "./ListadoContactos";

const fecha = (texto?: string | null) => (texto ? new Date(texto).toLocaleString("es-CL") : "");

// Mensajes que el cliente envió desde "Contacto" y las respuestas del administrador.
// GET /api/contactos?correo=<correo de la sesión>
function MisMensajes() {
  const [mensajes, setMensajes] = useState<Contacto[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const usuario = obtenerUsuario();
    if (!usuario) return;

    fetch(`${API_CONTACTOS}/contactos?correo=${encodeURIComponent(usuario.correo)}`)
      .then((res) => {
        if (!res.ok) throw new Error("Error al cargar mensajes");
        return res.json();
      })
      .then((datos) => setMensajes(datos))
      .catch(() => alert("No se pudieron cargar tus mensajes"))
      .finally(() => setCargando(false));
  }, []);

  return (
    <div className="container mt-5" style={{ maxWidth: 800 }}>
      <h2 className="mb-4 text-center titulo-seccion">Mis mensajes</h2>

      {cargando && <FilasEsqueleto cantidad={2} alto={140} />}
      {!cargando && mensajes.length === 0 && (
        <EstadoVacio
          icono="correo"
          titulo="Aún no has enviado mensajes."
          texto="Si tienes una duda, escríbenos y aquí verás nuestra respuesta."
          boton={{ texto: "Ir a Contacto", link: "/contacto" }}
        />
      )}

      {mensajes.map((m) => (
        <div className="card card-pedido p-3 p-md-4 mb-3" key={m.id}>
          <div className="d-flex justify-content-between align-items-start gap-2">
            <div className="text-muted small">Enviado el {fecha(m.fechaCreacion)}</div>
            <span className={`estado-pedido ${m.estado === "RESPONDIDO" ? "estado-ENTREGADO" : "estado-ENVIADO"}`}>
              {m.estado === "RESPONDIDO" ? "RESPONDIDO" : "EN REVISIÓN"}
            </span>
          </div>
          <div className="mt-2"><span className="badge text-bg-dark">{textoMotivo(m.motivo)}</span></div>
          <p className="mt-2 mb-2" style={{ whiteSpace: "pre-wrap" }}>{m.mensaje}</p>

          {m.respuesta ? (
            <div className="border-start border-4 ps-3 py-2 mt-1 bg-light rounded-end" style={{ borderColor: "var(--volcan-naranjo)" }}>
              <div className="small fw-bold">Respuesta de El Volcán · <span className="text-muted fw-normal">{fecha(m.fechaRespuesta)}</span></div>
              <p className="m-0" style={{ whiteSpace: "pre-wrap" }}>{m.respuesta}</p>
            </div>
          ) : (
            <p className="text-muted small m-0">Todavía no tenemos respuesta. Te responderemos pronto.</p>
          )}
        </div>
      ))}
    </div>
  );
}

export default MisMensajes;
