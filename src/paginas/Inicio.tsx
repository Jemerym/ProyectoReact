import { API } from "../api/config";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CardProductos from '../componentes/moleculas/CardProductos';
import { GrillaEsqueleto } from "../componentes/moleculas/Esqueletos";
import Icono from "../componentes/atomos/Icono";

interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  categoria: string;
  stock: number;
  precio: number;
  descripcion: string;
  imagen: string;
}

const VENTAJAS = [
  { icono: "camion", titulo: "Entrega Express", texto: "Llegamos a tu domicilio en tiempo récord para que no te quedes sin gas." },
  { icono: "escudo", titulo: "Pago Seguro", texto: "Tarjeta de débito, crédito, transferencia o efectivo al recibir." },
  { icono: "llama", titulo: "Cilindros Seguros", texto: "Envases con estrictos controles de seguridad e higiene." },
  { icono: "soporte", titulo: "Atención Directa", texto: "Resolvemos tus dudas antes, durante y después de tu pedido." },
];

// Dibujo del volcán (mismo estilo que el banner): cono naranjo con una llama encima.
function DibujoVolcan() {
  return (
    <svg className="hero-volcan" viewBox="0 0 300 300" aria-hidden="true">
      <polygon points="40,290 120,95 180,95 260,290" fill="#ff5e00" />
      <polygon points="120,95 180,95 172,115 128,115" fill="#fff6e9" />
      <path
        className="hero-llama"
        d="M150 10 C160 40 185 55 182 82 C180 98 168 105 150 105 C132 105 120 98 118 82 C115 55 140 40 150 10 Z"
        fill="#fff6e9"
      />
      <path d="M150 70 C156 80 162 86 160 95 L140 95 C138 86 144 80 150 70 Z" fill="#1b1e21" />
    </svg>
  );
}

function Inicio() {
    const [productos, setProductos] = useState<Producto[]>([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        fetch(`${API}/productos`)
            .then((res) => {
                if (!res.ok) throw new Error("Error al cargar productos");
                return res.json();
            })
            .then((data) => setProductos(data))
            .catch((err) => console.error("Error cargando destacados: ", err))
            .finally(() => setCargando(false));
    }, []);

    // Destacados: primero los que tienen stock
    const destacados = [...productos].sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0)).slice(0, 4);

    return (
        <>
            {/* 1. Hero */}
            <section className="hero">
                <div className="container">
                    <div className="row align-items-center g-5">
                        <div className="col-12 col-lg-7">
                            <span className="hero-etiqueta">🔥 Despacho el mismo día</span>
                            <h1>Gas a domicilio, <span>rápido</span> y al mejor precio</h1>
                            <p className="lead mt-3">
                                Cilindros, reguladores y accesorios para tu hogar o negocio,
                                al alcance de un click.
                            </p>
                            <div className="d-flex flex-wrap gap-3 mt-4">
                                <Link to="/productos" className="btn btn-volcan btn-lg px-4">Ver catálogo</Link>
                                <Link to="/nosotros" className="btn btn-outline-light btn-lg px-4">Conócenos</Link>
                            </div>
                            <div className="hero-datos">
                                <div><strong>{productos.length > 0 ? productos.length : "—"}</strong><small>productos</small></div>
                                <div><strong>24 h</strong><small>entrega máxima</small></div>
                                <div><strong>100%</strong><small>cilindros certificados</small></div>
                            </div>
                        </div>
                        <div className="col-lg-5 text-center d-none d-lg-block">
                            <DibujoVolcan />
                        </div>
                    </div>
                </div>
            </section>

            {/* Ventajas (montadas sobre el hero) */}
            <section className="container ventajas">
                <div className="row g-4">
                    {VENTAJAS.map((v) => (
                        <div className="col-12 col-sm-6 col-lg-3" key={v.titulo}>
                            <div className="ventaja">
                                <div className="ventaja-icono"><Icono nombre={v.icono} tamano={26} /></div>
                                <h3>{v.titulo}</h3>
                                <p>{v.texto}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Destacados */}
            <section className="container mt-5 pt-3">
                <div className="text-center mb-4">
                    <h2 className="titulo-seccion">Productos destacados</h2>
                    <p className="text-muted mt-3">Lo más pedido por nuestros clientes</p>
                </div>

                {cargando ? (
                    <GrillaEsqueleto cantidad={4} />
                ) : (
                    <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
                        {destacados.map((item) => (
                            <div className="col" key={item.id}>
                                <CardProductos {...item} />
                            </div>
                        ))}
                    </div>
                )}

                <div className="text-center mt-4">
                    <Link to="/productos" className="btn btn-volcan-borde px-4">Ver todo el catálogo →</Link>
                </div>
            </section>
        </>
    );
}

export default Inicio;
