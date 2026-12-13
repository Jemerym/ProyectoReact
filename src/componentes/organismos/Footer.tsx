import { Link } from "react-router-dom";
import Icono from "../atomos/Icono";

function Footer() {
    return (
        <footer className="footer-volcan">
            <div className="container">
                <div className="row g-4">
                    <div className="col-12 col-lg-4">
                        <div className="logo text-white mb-2">EL <span>VOLCÁN</span></div>
                        <p className="mb-0">
                            Gas a domicilio, rápido, seguro y al mejor precio para tu hogar o negocio.
                        </p>
                    </div>

                    <div className="col-6 col-lg-2">
                        <h5>Tienda</h5>
                        <ul>
                            <li><Link to="/">Inicio</Link></li>
                            <li><Link to="/productos">Catalogo</Link></li>
                            <li><Link to="/carrito">Carrito</Link></li>
                        </ul>
                    </div>

                    <div className="col-6 col-lg-2">
                        <h5>Empresa</h5>
                        <ul>
                            <li><Link to="/nosotros">Nosotros</Link></li>
                            <li><Link to="/contacto">Contacto</Link></li>
                        </ul>
                    </div>

                    <div className="col-12 col-lg-4">
                        <h5>Atención al cliente</h5>
                        <ul>
                            <li className="d-flex gap-2 align-items-center"><Icono nombre="telefono" tamano={16} /> +56 9 1234 5678</li>
                            <li className="d-flex gap-2 align-items-center"><Icono nombre="correo" tamano={16} /> contacto@elvolcan.cl</li>
                            <li className="d-flex gap-2 align-items-center"><Icono nombre="reloj" tamano={16} /> Lunes a sábado, 8:00 a 21:00</li>
                            <li className="d-flex gap-2 align-items-center"><Icono nombre="ubicacion" tamano={16} /> Santiago, Chile</li>
                        </ul>
                    </div>
                </div>

                <div className="copy d-flex flex-wrap justify-content-between gap-2">
                    <span>&copy; {new Date().getFullYear()} El Volcán. Todos los derechos reservados.</span>
                    <span>Proyecto Duoc UC · Desarrollo Fullstack II</span>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
