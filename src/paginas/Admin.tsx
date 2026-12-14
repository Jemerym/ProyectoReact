import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { API, API_CONTACTOS } from "../api/config";
import { obtenerUsuario } from "../api/sesion";
import { reponerStock, STOCK_BAJO } from "../api/stock";
import {
  calcularKpis, pedidosEnRango, pedidosPorEstado, pesos, productosMasVendidos, RANGOS, ventasPorPeriodo,
  type Rango,
} from "../api/estadisticas";
import { GraficoEstados, GraficoMasVendidos, GraficoVentas } from "../componentes/moleculas/Graficos";
import type { Pedido } from "../componentes/organismos/TablaPedido";

interface Producto {
    id: number;
    codigo: string;
    nombre: string;
    stock: number;
}

interface Resumen {
    productos: Producto[] | null;
    pedidos: Pedido[] | null;
    mensajesPendientes: number | null;
    usuarios: number | null;
}

async function pedir<T>(url: string): Promise<T> {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Error HTTP ${res.status}`);
    return res.json();
}

// Fila de la alerta de stock: cantidad + botón "Reponer" (Enter también envía)
function FilaAlerta({ producto, alReponer }: { producto: Producto; alReponer: (p: Producto) => void }) {
    const [cantidad, setCantidad] = useState("10");
    const [error, setError] = useState("");
    const [enviando, setEnviando] = useState(false);

    async function enviar(e: FormEvent) {
        e.preventDefault();
        const n = Number(cantidad);
        if (!Number.isInteger(n) || n <= 0) { setError("Ingresa una cantidad mayor a 0"); return; }
        setEnviando(true);
        setError("");
        try {
            const actualizado = await reponerStock(producto.id, n);
            alReponer({ ...producto, stock: actualizado.stock });
        } catch (err) {
            setError(err instanceof Error ? err.message : "No se pudo reponer");
        } finally {
            setEnviando(false);
        }
    }

    return (
        <li className="alerta-fila">
            <div>
                <span className="fw-semibold">{producto.nombre}</span>{" "}
                <span className="text-muted">({producto.codigo})</span>
                <div>
                    {producto.stock === 0
                        ? <span className="badge bg-danger">⛔ Agotado</span>
                        : <span className="badge bg-warning text-dark">⚠ Quedan {producto.stock}</span>}
                </div>
            </div>
            <form className="alerta-reponer" onSubmit={enviar}>
                <input
                    type="number" min={1} className="form-control form-control-sm" value={cantidad}
                    onChange={(e) => setCantidad(e.target.value)} aria-label={`Cantidad a reponer de ${producto.nombre}`}
                />
                <button type="submit" className="btn btn-dark btn-sm fw-bold" disabled={enviando}>
                    {enviando ? "..." : "Reponer"}
                </button>
            </form>
            {error && <div className="text-danger small w-100">{error}</div>}
        </li>
    );
}

// Panel principal del administrador: resumen de cada microservicio, gráficos y alertas de stock.
function Admin() {
    const usuario = obtenerUsuario();
    const [dias, setDias] = useState<Rango>(30);
    const [resumen, setResumen] = useState<Resumen>({
        productos: null, pedidos: null, mensajesPendientes: null, usuarios: null,
    });

    useEffect(() => {
        // allSettled: si un microservicio está apagado, los demás se muestran igual.
        Promise.allSettled([
            pedir<Producto[]>(`${API}/productos`),
            pedir<Pedido[]>(`${API}/pedidos`),
            pedir<{ estado: string }[]>(`${API_CONTACTOS}/contactos`),
            pedir<unknown[]>(`${API}/usuarios`),
        ]).then(([productos, pedidos, contactos, usuarios]) => {
            setResumen({
                productos: productos.status === "fulfilled" ? productos.value : null,
                pedidos: pedidos.status === "fulfilled" ? pedidos.value : null,
                mensajesPendientes: contactos.status === "fulfilled"
                    ? contactos.value.filter((c) => c.estado !== "RESPONDIDO").length : null,
                usuarios: usuarios.status === "fulfilled" ? usuarios.value.length : null,
            });
        });
    }, []);

    function productoActualizado(p: Producto) {
        setResumen((r) => ({ ...r, productos: (r.productos ?? []).map((x) => (x.id === p.id ? p : x)) }));
    }

    const alertas = (resumen.productos ?? []).filter((p) => p.stock <= STOCK_BAJO).sort((a, b) => a.stock - b.stock);
    const agotados = alertas.filter((p) => p.stock === 0).length;
    const pedidosPorEnviar = resumen.pedidos ? resumen.pedidos.filter((p) => p.estado === "PAGADO").length : null;

    const enRango = useMemo(() => pedidosEnRango(resumen.pedidos ?? [], dias), [resumen.pedidos, dias]);
    const kpis = calcularKpis(enRango);

    const tarjetas = [
        { titulo: "Productos", valor: resumen.productos?.length,
          detalle: `${agotados} agotados · ${alertas.length - agotados} con stock bajo`, link: "/admin/productos", boton: "Administrar productos" },
        { titulo: "Pedidos por enviar", valor: pedidosPorEnviar, detalle: "en estado PAGADO", link: "/admin/pedidos", boton: "Ver pedidos" },
        { titulo: "Mensajes pendientes", valor: resumen.mensajesPendientes, detalle: "sin responder", link: "/admin/mensajes", boton: "Ver mensajes" },
        { titulo: "Usuarios", valor: resumen.usuarios, detalle: "registrados", link: "/admin/usuarios", boton: "Ver usuarios" },
    ];

    return (
        <div className="container mt-4 mb-5">
            <h1 className="fw-bold">Panel de administración</h1>
            <p className="text-muted">Hola, {usuario?.nombre}. Este es el resumen de la tienda.</p>

            <div className="row g-4 mt-1">
                {tarjetas.map((t) => (
                    <div className="col-12 col-sm-6 col-lg-3" key={t.titulo}>
                        <div className="card shadow-sm h-100 p-3 bg-dark text-white rounded-4">
                            <h5 className="text-warning">{t.titulo}</h5>
                            <p className="display-6 fw-bold m-0">{t.valor ?? "—"}</p>
                            <p className="text-light small">{t.valor === undefined || t.valor === null ? "No disponible" : t.detalle}</p>
                            <Link to={t.link} className="btn btn-warning btn-sm fw-bold mt-auto">{t.boton}</Link>
                        </div>
                    </div>
                ))}
            </div>

            {alertas.length > 0 && (
                <div className="card shadow-sm p-3 mt-4" aria-label="Alertas de stock">
                    <h4 className="fw-bold">Alertas de stock (≤ {STOCK_BAJO})</h4>
                    <p className="text-muted small mb-2">Repone desde aquí sin entrar a Productos.</p>
                    <ul className="list-unstyled m-0">
                        {alertas.map((p) => <FilaAlerta key={p.id} producto={p} alReponer={productoActualizado} />)}
                    </ul>
                </div>
            )}

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-5 mb-3">
                <h2 className="h4 fw-bold m-0">Ventas y pedidos</h2>
                <div className="btn-group graf-periodo" role="group" aria-label="Período">
                    {RANGOS.map((r) => (
                        <button
                            key={r.dias} type="button" aria-pressed={dias === r.dias}
                            className={`btn btn-outline-dark ${dias === r.dias ? "activo" : ""}`}
                            onClick={() => setDias(r.dias)}
                        >
                            {r.texto}
                        </button>
                    ))}
                </div>
            </div>

            {resumen.pedidos === null ? (
                <div className="alert alert-secondary">Los gráficos no están disponibles: no se pudo leer el microservicio de pedidos.</div>
            ) : (
                <>
                    <div className="row g-3 mb-3">
                        <div className="col-12 col-md-4"><div className="graf-kpi"><small>Ventas</small><strong>{pesos(kpis.ventas)}</strong></div></div>
                        <div className="col-6 col-md-4"><div className="graf-kpi"><small>Pedidos</small><strong>{kpis.pedidos}</strong></div></div>
                        <div className="col-6 col-md-4"><div className="graf-kpi"><small>Ticket promedio</small><strong>{pesos(kpis.ticketPromedio)}</strong></div></div>
                    </div>
                    <div className="row g-4">
                        <div className="col-12">
                            <div className="card shadow-sm p-3">
                                <GraficoVentas puntos={ventasPorPeriodo(enRango, dias)} agrupado={dias > 30 ? "semana" : "día"} />
                            </div>
                        </div>
                        <div className="col-12 col-lg-6">
                            <div className="card shadow-sm p-3 h-100"><GraficoMasVendidos productos={productosMasVendidos(enRango)} /></div>
                        </div>
                        <div className="col-12 col-lg-6">
                            <div className="card shadow-sm p-3 h-100"><GraficoEstados conteo={pedidosPorEstado(enRango)} /></div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default Admin;
