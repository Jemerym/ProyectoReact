import { useState } from "react"
import CampoFormulario from "../moleculas/CampoFormulario";
import type { SubmitEvent } from "react";
import { API_CONTACTOS } from "../../api/config";
import { obtenerUsuario } from "../../api/sesion";
import { MOTIVOS } from "../../api/motivos";

function FormularioContacto(){
    // Si el cliente ya inició sesión, se rellenan sus datos (así sus respuestas aparecen en "Mis mensajes")
    const sesion = obtenerUsuario();
    const [nombre, setNombre] = useState(sesion?.nombre ?? "");
    const [correo, setCorreo] = useState(sesion?.correo ?? "");
    const [motivo, setMotivo] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [enviando, setEnviando] = useState(false);

    
    const manejarEnvio = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (enviando) return;

        if (nombre.trim() === "") {
            alert("Debe ingresar su nombre")
            return;
        }
        // El microservicio de mensajeria acepta hasta 150 caracteres
        if (nombre.length > 150) {
            alert("No debe pasar de 150 caracteres")
            return;
        }
        if (correo.trim() === "") {
            alert("Debe ingresar su correo");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)){
            alert("Debe ingresar un correo valido");
            return;
        }
        if (motivo === "") {
            alert("Debe elegir el motivo de su consulta")
            return;
        }
        if (mensaje.trim() === "") {
            alert("Debe ingresar su consulta")
            return;
        }

        setEnviando(true);

        try{
            const respuesta = await fetch(
                `${API_CONTACTOS}/contactos`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        nombreCompleto: nombre.trim(),
                        correo: correo.trim(),
                        motivo,
                        mensaje: mensaje.trim(),
                    }),
                }
            );

            if(!respuesta.ok){
                throw new Error(`Error HTTP ${respuesta.status}`);
            }
            alert("Mensaje guardado correctamente");

            if (!sesion) {
                setNombre("");
                setCorreo("");
            }
            setMotivo("");
            setMensaje("");
        } catch (error) {
            console.error("Error al enviar el contacto:", error);
            alert("No se pudo enviar el mensaje. Intente nuevamente.");
        } finally {
            setEnviando(false);
        }
    } 
    
    return(

        <form onSubmit={manejarEnvio} noValidate>
            <CampoFormulario
                etiqueta="Nombre completo"
                tipo="text"
                nombre="nombre"
                valor={nombre}
                alCambiar={setNombre}
            />

             <CampoFormulario
                etiqueta="Correo electronico"
                tipo="email"
                nombre="correo"
                valor={correo}
                alCambiar={setCorreo}
            />
            <div className="mb-3">
                <label className="form-label" htmlFor="motivo">Motivo de la consulta</label>
                <select
                    id="motivo"
                    name="motivo"
                    className="form-select"
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                >
                    <option value="">Selecciona un motivo...</option>
                    {MOTIVOS.map((m) => (
                        <option key={m.valor} value={m.valor}>{m.texto}</option>
                    ))}
                </select>
            </div>
            <CampoFormulario
                etiqueta="Consulta"
                tipo="text"
                nombre="mensaje"
                valor={mensaje}
                alCambiar={setMensaje}
            />
            <button type="submit" className='btn btn-volcan w-100 fw-bold' disabled={enviando}>
                {enviando ? "Enviando..." : "Enviar mensaje"}
            </button>
        </form>

    )
}

export default FormularioContacto