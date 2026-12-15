import { API } from "../api/config";
import { useEffect, useState } from "react";
import CardProductos from "../componentes/moleculas/CardProductos";
import EstadoVacio from "../componentes/moleculas/EstadoVacio";
import { GrillaEsqueleto } from "../componentes/moleculas/Esqueletos";
import { obtenerUsuario } from "../api/sesion";
import { obtenerResumenes, type ResumenProducto } from "../api/resenas";
import { cantidadesPorProducto, obtenerCarrito } from "../api/carrito";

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

const API_URL = `${API}/productos`;

function Productos() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  // Cantidades que el usuario ya tiene en su carrito (guardado en la BD): { productoId: cantidad }
  const [enCarrito, setEnCarrito] = useState<Record<number, number>>({});
  // Buscador y filtro por categoría ("" = todas)
  const [resumenes, setResumenes] = useState<Record<number, ResumenProducto>>({});
  const [busqueda, setBusqueda] = useState("");
  const [categoriaElegida, setCategoriaElegida] = useState("");
  const usuario = obtenerUsuario();
  const usuarioId = usuario?.id;

  const cargarProductos = () => {
    fetch(API_URL)
      .then((res) => {
        if (!res.ok) throw new Error("Error al cargar productos");
        return res.json();
      })
      .then((data) => setProductos(data))
      .catch(() => alert("No se pudieron cargar los productos"))
      .finally(() => setCargando(false));
  };

  useEffect(() => {
    cargarProductos();
    obtenerResumenes().then(setResumenes);
  }, []);

  useEffect(() => {
    if (!usuarioId) return;
    obtenerCarrito(usuarioId)
      .then((carrito) => setEnCarrito(cantidadesPorProducto(carrito)))
      .catch((err) => console.error("Error cargando carrito:", err));
  }, [usuarioId]);

  // Todas las categorías (para el selector)
  const categorias = [...new Set(productos.map((p) => p.categoria))];

  // Productos que cumplen la búsqueda y la categoría elegida
  const texto = busqueda.trim().toLowerCase();
  const filtrados = productos.filter((p) =>
    (categoriaElegida === "" || p.categoria === categoriaElegida) &&
    (texto === "" || p.nombre.toLowerCase().includes(texto) || p.categoria.toLowerCase().includes(texto))
  );
  const categoriasVisibles = categorias.filter((c) => filtrados.some((p) => p.categoria === c));

  return (
    <div className="container mt-5">
      <div className="text-center">
        <h1 className="titulo-seccion">Catálogo</h1>
        <p className="text-muted mt-3">Todo lo que necesitas para tu gas, en un solo lugar</p>
      </div>

      <div className="row g-2 justify-content-center mt-3">
        <div className="col-12 col-md-6">
          <input
            type="search"
            className="form-control form-control-lg"
            placeholder="🔍  Buscar productos (ej: cilindro, regulador...)"
            aria-label="Buscar productos"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
        <div className="col-12 col-md-3">
          <select
            className="form-select form-select-lg"
            aria-label="Filtrar por categoría"
            value={categoriaElegida}
            onChange={(e) => setCategoriaElegida(e.target.value)}
          >
            <option value="">Todas las categorías</option>
            {categorias.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {cargando && (
        <div className="mt-5">
          <GrillaEsqueleto cantidad={8} />
        </div>
      )}

      {productos.length > 0 && filtrados.length === 0 && (
        <div className="mt-5">
          <EstadoVacio
            icono="buscar"
            titulo="No se encontraron productos."
            texto="Prueba con otra palabra o elige otra categoría."
          />
        </div>
      )}

      {categoriasVisibles.map((categoria) => (
        <section key={categoria}>
          <h2 className="titulo-categoria h4">{categoria}</h2>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
            {filtrados
              .filter((p) => p.categoria === categoria)
              .map((p) => {
                const stockDisponible = p.stock - (enCarrito[p.id] || 0);
                return (
                  <div className="col" key={p.id}>
                    <CardProductos
                      {...p}
                      stock={stockDisponible}
                      resumen={resumenes[p.id]}
                    />
                  </div>
                );
              })}
          </div>
        </section>
      ))}
    </div>
  );
}

export default Productos;
