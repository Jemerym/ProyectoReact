import { Link } from "react-router-dom";
import Icono from "../atomos/Icono";

type Props = {
  icono: string;
  titulo: string;
  texto?: string;
  boton?: { texto: string; link: string };
};

// Mensaje bonito para cuando no hay nada que mostrar (carrito vacío, sin pedidos, sin resultados...).
function EstadoVacio({ icono, titulo, texto, boton }: Props) {
  return (
    <div className="estado-vacio">
      <div className="estado-vacio-icono">
        <Icono nombre={icono} tamano={40} />
      </div>
      <h3>{titulo}</h3>
      {texto && <p className="mb-4">{texto}</p>}
      {boton && (
        <Link to={boton.link} className="btn btn-volcan px-4 py-2">
          {boton.texto}
        </Link>
      )}
    </div>
  );
}

export default EstadoVacio;
