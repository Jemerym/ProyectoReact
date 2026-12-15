import Boton from "../atomos/Boton";
import BotonEliminar from "../atomos/BotonEliminar";
import BotonModificar from "../atomos/BotonModificar";
import Estrellas from "./Estrellas";

interface CardProductosProps {
  id: number;
  codigo: string;
  nombre: string;
  categoria: string;
  stock: number;
  precio: number;
  descripcion: string;
  imagen: string;
  // Promedio de reseñas (opcional): si el producto aún no tiene, no se muestra nada.
  resumen?: { promedio: number; total: number };
  onEliminar?: () => void;
  onModificar?: () => void;
}

// Texto y color de la etiqueta de stock
function etiquetaStock(stock: number) {
  if (stock <= 0) return { texto: "Agotado", clase: "agotado" };
  if (stock <= 5) return { texto: `¡Quedan ${stock}!`, clase: "pocos" };
  return { texto: `Stock: ${stock}`, clase: "hay" };
}

function CardProductos({ id, nombre, categoria, stock, precio, descripcion, imagen, resumen, onEliminar, onModificar }: CardProductosProps) {
    const etiqueta = etiquetaStock(stock);

    return (
        <div className={`card card-producto h-100 ${stock <= 0 ? "sin-stock" : ""}`}>
            <div className="imagen">
                <span className="chip chip-categoria">{categoria}</span>
                <span className={`chip chip-stock ${etiqueta.clase}`}>{etiqueta.texto}</span>
                <img src={imagen} alt={nombre} />
            </div>

            <div className="card-body d-flex flex-column">
                <h5 className="card-title">{nombre}</h5>
                {resumen && resumen.total > 0 && (
                    <div className="mb-1"><Estrellas valor={resumen.promedio} total={resumen.total} /></div>
                )}
                <p className="descripcion mb-2">{descripcion}</p>
                <div className="precio mt-auto mb-2">
                    ${Number(precio).toLocaleString('es-CL')}
                </div>
                <Boton id={id}/>
                {/* Botones que se muestran dependiendo del rol del usuario */}
                {(onModificar || onEliminar) && (
                    <div className="d-flex gap-2 mt-2">
                        {onModificar && <BotonModificar alClickear={onModificar} />}
                        {onEliminar && <BotonEliminar alClikear={onEliminar} />}
                    </div>
                )}
            </div>
        </div>
    );
}

export default CardProductos;
