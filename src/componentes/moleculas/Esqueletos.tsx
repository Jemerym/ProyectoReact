// "Esqueletos" grises animados que se muestran mientras llegan los datos del backend.

// Una card de producto vacía (misma forma que CardProductos)
export function CardEsqueleto() {
  return (
    <div className="card card-producto h-100" aria-hidden="true">
      <div className="esqueleto" style={{ height: 210, borderRadius: 0 }} />
      <div className="card-body">
        <div className="esqueleto mb-2" style={{ height: 20, width: "80%" }} />
        <div className="esqueleto mb-2" style={{ height: 14 }} />
        <div className="esqueleto mb-3" style={{ height: 14, width: "60%" }} />
        <div className="esqueleto mb-3" style={{ height: 28, width: "45%" }} />
        <div className="esqueleto" style={{ height: 38 }} />
      </div>
    </div>
  );
}

// Grilla de N cards vacías
export function GrillaEsqueleto({ cantidad = 4 }: { cantidad?: number }) {
  return (
    <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4" role="status" aria-label="Cargando productos">
      {Array.from({ length: cantidad }, (_, i) => (
        <div className="col" key={i}>
          <CardEsqueleto />
        </div>
      ))}
    </div>
  );
}

// Bloques tipo "fila" (para carrito y pedidos)
export function FilasEsqueleto({ cantidad = 3, alto = 90 }: { cantidad?: number; alto?: number }) {
  return (
    <div role="status" aria-label="Cargando">
      {Array.from({ length: cantidad }, (_, i) => (
        <div key={i} className="esqueleto mb-3" style={{ height: alto, borderRadius: 16 }} />
      ))}
    </div>
  );
}
