import { Link } from "react-router-dom";
import FormularioRegistro from "../componentes/organismos/FormularioRegistro";
import TarjetaAcceso from "../componentes/organismos/TarjetaAcceso";

function Registro() {
    return (
        <TarjetaAcceso titulo="Crear Cuenta" subtitulo="Regístrate y pide tu gas en minutos">
            <FormularioRegistro />

            <div className="separador">¿Ya tienes una cuenta?</div>
            <Link to="/login" className="btn btn-volcan-borde w-100">
                Iniciar sesión
            </Link>
        </TarjetaAcceso>
    );
}

export default Registro;
