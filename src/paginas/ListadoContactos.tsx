import { useEffect, useState } from "react";
import { API_CONTACTOS, leerError } from "../api/config";
import { MOTIVOS, textoMotivo } from "../api/motivos";

export interface Contacto {
    id: number;
    nombreCompleto: string;
    correo: string;
    mensaje: string;
    estado: string;
    motivo?: string;
    fechaCreacion?: string;
    respuesta?: string | null;
    fechaRespuesta?: string | null;
}

type Filtro = "PENDIENTE" | "RESPONDIDO" | "TODOS";

const fecha = (texto?: string | null) => (texto ? new Date(texto).toLocaleString("es-CL") : "");

// Panel del administrador: lee los mensajes de contacto y los responde.
// La respuesta se guarda en mensajeria y el cliente la ve en "Mis mensajes".
function ListadoContacto() {
    const [contactos, setContactos] = useState<Contacto[]>([]);
    const [cargando, setCargando] = useState(true);
    const [filtro, setFiltro] = useState<Filtro>("PENDIENTE");
    const [filtroMotivo, setFiltroMotivo] = useState(""); // "" = todos los motivos
    const [respondiendo, setRespondiendo] = useState<number | null>(null); // id del mensaje con el formulario abierto
    const [texto, setTexto] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [aviso, setAviso] = useState<string | null>(null);

    useEffect(() => {
        fetch(`${API_CONTACTOS}/contactos`)
            .then((respuesta) => {
                if (!respuesta.ok) {
                    throw new Error("Error al consultar los contactos");
                }
                return respuesta.json();
            })
            .then((datos) => setContactos(datos))
            .catch(() => alert("No se pudieron cargar los contactos"))
            .finally(() => setCargando(false));
    }, []);

    const abrir = (id: number) => {
        setRespondiendo(id);
        setTexto("");
        setAviso(null);
    };

    // POST /api/contactos/{id}/responder  { respuesta }
    const responder = async (contacto: Contacto) => {
        if (enviando) return;
        if (texto.trim() === "") {
            alert("Escribe una respuesta");
            return;
        }
        setEnviando(true);
        try {
            const res = await fetch(`${API_CONTACTOS}/contactos/${contacto.id}/responder`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ respuesta: texto.trim() }),
            });
            if (!res.ok) {
                throw new Error(await leerError(res, "No se pudo enviar la respuesta"));
            }
            const actualizado: Contacto = await res.json();
            setContactos((lista) => lista.map((c) => (c.id === actualizado.id ? actualizado : c)));
            setRespondiendo(null);
            setTexto("");
            setAviso(`Respuesta enviada. ${actualizado.nombreCompleto} la verá en "Mis mensajes".`);
        } catch (error) {
            alert(error instanceof Error ? error.message : "No se pudo enviar la respuesta");
        } finally {
            setEnviando(false);
        }
    };

    const pendientes = contactos.filter((c) => c.estado !== "RESPONDIDO").length;
    // Más nuevos primero
    const visibles = contactos
        .filter((c) => filtroMotivo === "" || (c.motivo ?? "CONSULTA_GENERAL") === filtroMotivo)
        .filter((c) => filtro === "TODOS" || (filtro === "PENDIENTE" ? c.estado !== "RESPONDIDO" : c.estado === "RESPONDIDO"))
        .sort((a, b) => (b.fechaCreacion ?? "").localeCompare(a.fechaCreacion ?? ""));

    const pestañas: { valor: Filtro; texto: string }[] = [
        { valor: "PENDIENTE", texto: `Pendientes (${pendientes})` },
        { valor: "RESPONDIDO", texto: `Respondidos (${contactos.length - pendientes})` },
        { valor: "TODOS", texto: `Todos (${contactos.length})` },
    ];

    return (
        <div className="container mt-4" style={{ maxWidth: 960 }}>
            <h2 className="fw-bold mb-3">Contactos recibidos</h2>

            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <ul className="nav nav-pills gap-2">
                {pestañas.map((p) => (
                    <li className="nav-item" key={p.valor}>
                        <button
                            className={`nav-link ${filtro === p.valor ? "active bg-dark" : "text-dark bg-white border"}`}
                            onClick={() => setFiltro(p.valor)}
                        >
                            {p.texto}
                        </button>
                    </li>
                ))}
            </ul>
            <select
                className="form-select w-auto"
                aria-label="Filtrar por motivo"
                value={filtroMotivo}
                onChange={(e) => setFiltroMotivo(e.target.value)}
            >
                <option value="">Todos los motivos</option>
                {MOTIVOS.map((m) => <option key={m.valor} value={m.valor}>{m.texto}</option>)}
            </select>
            </div>

            {aviso && (
                <div className="alert alert-success d-flex justify-content-between align-items-center" role="status">
                    <span>{aviso}</span>
                    <button className="btn-close" aria-label="Cerrar aviso" onClick={() => setAviso(null)} />
                </div>
            )}

            {cargando && <p className="text-center">Cargando...</p>}
            {!cargando && visibles.length === 0 && (
                <p className="text-center text-muted fs-5 mt-4">
                    {filtro === "PENDIENTE" ? "No hay mensajes pendientes. ¡Todo al día!" : "No hay mensajes."}
                </p>
            )}

            {visibles.map((contacto) => (
                <div className="card card-pedido p-3 p-md-4 mb-3" key={contacto.id}>
                    <div className="d-flex justify-content-between align-items-start gap-2">
                        <div>
                            <h5 className="m-0 fw-bold">{contacto.nombreCompleto}</h5>
                            <a href={`mailto:${contacto.correo}`} className="small">{contacto.correo}</a>
                            <div className="text-muted small">{fecha(contacto.fechaCreacion)}</div>
                        </div>
                        <span className={`estado-pedido ${contacto.estado === "RESPONDIDO" ? "estado-ENTREGADO" : "estado-ENVIADO"}`}>
                            {contacto.estado}
                        </span>
                    </div>

                    <div className="mt-3">
                        <span className="badge text-bg-dark">{textoMotivo(contacto.motivo)}</span>
                    </div>
                    <p className="mt-2 mb-2" style={{ whiteSpace: "pre-wrap" }}>{contacto.mensaje}</p>

                    {/* Respuesta ya enviada */}
                    {contacto.respuesta && (
                        <div className="border-start border-4 ps-3 py-2 mt-2 bg-light rounded-end" style={{ borderColor: "var(--volcan-naranjo)" }}>
                            <div className="small fw-bold">Tu respuesta · <span className="text-muted fw-normal">{fecha(contacto.fechaRespuesta)}</span></div>
                            <p className="m-0" style={{ whiteSpace: "pre-wrap" }}>{contacto.respuesta}</p>
                        </div>
                    )}

                    {/* Formulario para responder */}
                    {respondiendo === contacto.id ? (
                        <div className="mt-3">
                            <label className="form-label small fw-bold" htmlFor={`respuesta-${contacto.id}`}>
                                Respuesta para {contacto.nombreCompleto}
                            </label>
                            <textarea
                                id={`respuesta-${contacto.id}`}
                                className="form-control"
                                rows={4}
                                maxLength={2000}
                                value={texto}
                                onChange={(e) => setTexto(e.target.value)}
                                placeholder="Escribe tu respuesta..."
                                autoFocus
                            />
                            <div className="d-flex gap-2 justify-content-end mt-2">
                                <button className="btn btn-outline-secondary btn-sm" onClick={() => setRespondiendo(null)} disabled={enviando}>
                                    Cancelar
                                </button>
                                <button className="btn btn-volcan btn-sm px-3" onClick={() => responder(contacto)} disabled={enviando}>
                                    {enviando ? "Enviando..." : "Enviar respuesta"}
                                </button>
                            </div>
                        </div>
                    ) : (
                        !contacto.respuesta && (
                            <div className="mt-2">
                                <button className="btn btn-volcan btn-sm px-3" onClick={() => abrir(contacto.id)}>
                                    Responder
                                </button>
                            </div>
                        )
                    )}
                </div>
            ))}
        </div>
    );
}
export default ListadoContacto;
