import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { obtenerUsuario, cerrarSesion as borrarSesion } from '../../api/sesion';
import { EVENTO_CARRITO, obtenerCarrito } from '../../api/carrito';
import Icono from '../atomos/Icono';

function Navbar() {
  // useLocation hace que el Navbar se vuelva a dibujar al cambiar de página,
  // así lee la sesión actualizada después de iniciar o cerrar sesión.
  const { pathname } = useLocation();
  const navegacion = useNavigate();

  const usuario = obtenerUsuario();
  const esAdmin = usuario?.rol === "ADMIN";
  const usuarioId = usuario ? usuario.id : null;  // el admin también tiene carrito

  // Contador del carrito: se actualiza cada vez que el carrito cambia (evento de api/carrito.ts)
  const [enCarrito, setEnCarrito] = useState(0);

  useEffect(() => {
    const alCambiar = (e: Event) => setEnCarrito((e as CustomEvent<number>).detail);
    window.addEventListener(EVENTO_CARRITO, alCambiar);
    return () => window.removeEventListener(EVENTO_CARRITO, alCambiar);
  }, []);

  // Al cambiar de página o de usuario se vuelve a leer el carrito desde el microservicio
  useEffect(() => {
    if (usuarioId) obtenerCarrito(usuarioId).catch(() => {});
  }, [usuarioId, pathname]);

  const cantidadCarrito = usuarioId ? enCarrito : 0;

  const cerrarSesion = () => {
    borrarSesion();
    navegacion("/");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark py-1 px-3">
      <Link to="/" className="logo text-white text-decoration-none">
        EL <span>VOLCÁN</span>
      </Link>

      <button
        className="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#navbarNav"
        aria-controls="navbarNav"
        aria-expanded="false"
        aria-label="Toggle navigation"
      >
        <span className="navbar-toggler-icon"></span>
      </button>

      <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
        <ul className="navbar-nav links">
          <li className="nav-item"><Link className="nav-link" to="/">Inicio</Link></li>
          <li className="nav-item"><Link className="nav-link" to="/productos">Catalogo</Link></li>
          <li className="nav-item"><Link className="nav-link" to="/nosotros">Nosotros</Link></li>
          {!esAdmin && (
            <li className="nav-item"><Link className="nav-link" to="/contacto">Contacto</Link></li>
          )}
          <li className="nav-item">
            <Link className="nav-link nav-carrito" to="/carrito" aria-label={`Carrito (${cantidadCarrito} productos)`}>
              <Icono nombre="carrito" tamano={20} />
              Carrito
              {cantidadCarrito > 0 && (
                <span className="contador-carrito" key={cantidadCarrito}>{cantidadCarrito}</span>
              )}
            </Link>
          </li>
          {usuario && !esAdmin && (
            <li className="nav-item"><Link className="nav-link" to="/mis-pedidos">Mis pedidos</Link></li>
          )}
          {usuario && !esAdmin && (
            <li className="nav-item"><Link className="nav-link" to="/mis-mensajes">Mis mensajes</Link></li>
          )}
          {usuario && !esAdmin && (
            <li className="nav-item"><Link className="nav-link" to="/mis-direcciones">Direcciones</Link></li>
          )}
          {/* El admin gestiona todo desde el panel (que tiene su propia barra) */}
          {esAdmin && (
            <li className="nav-item"><Link className="nav-link fw-bold text-warning" to="/admin">Panel admin</Link></li>
          )}
          <li className="nav-item">
            {usuario ? (
              <a
                href="#logout"
                className="nav-link"
                onClick={(e) => {
                  e.preventDefault();
                  cerrarSesion();
                }}
              >
                Cerrar Sesion ({usuario.nombre})
              </a>
            ) : (
              <Link className="nav-link" to="/login">Iniciar Sesion</Link>
            )}
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;
