// Autenticación con JWT: hace que TODAS las peticiones al API Gateway lleven el token de la sesión
// (cabecera "Authorization: Bearer <token>") sin tener que agregarlo en cada fetch del proyecto.
// Si el Gateway responde 401 (token vencido o inválido) se cierra la sesión y se vuelve al login.
import { API } from "./config";
import { cerrarSesion, obtenerToken } from "./sesion";

let instalado = false;

export function instalarAutenticacion() {
  if (instalado) return;
  instalado = true;
  const fetchOriginal = window.fetch.bind(window);

  window.fetch = async (entrada: RequestInfo | URL, opciones?: RequestInit) => {
    const url = typeof entrada === "string" ? entrada : entrada instanceof URL ? entrada.href : entrada.url;
    if (!url.startsWith(API)) {
      return fetchOriginal(entrada, opciones);
    }

    const token = obtenerToken();
    const cabeceras = new Headers(opciones?.headers);
    if (token && !cabeceras.has("Authorization")) {
      cabeceras.set("Authorization", `Bearer ${token}`);
    }
    const respuesta = await fetchOriginal(entrada, { ...opciones, headers: cabeceras });

    // 401 con una sesión guardada = el token venció: se cierra la sesión.
    // (El login con clave incorrecta también da 401, pero ahí no hay sesión guardada.)
    if (respuesta.status === 401 && token) {
      cerrarSesion();
      window.location.assign("/login");
      // La página se está yendo al login: la petición no responde, así ninguna pantalla muestra un error suelto.
      return new Promise<Response>(() => {});
    }
    return respuesta;
  };
}
