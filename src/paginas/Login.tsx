import FormularioLogin from "../componentes/organismos/FormularioLogin";
import TarjetaAcceso from "../componentes/organismos/TarjetaAcceso";
import { Link } from "react-router-dom";

function Login() {
    return (
        <TarjetaAcceso titulo="Iniciar sesión" subtitulo="Qué bueno verte de nuevo">
            <FormularioLogin />

            <div className="separador">¿No tienes una cuenta?</div>
            <Link to="/registro" className="btn btn-volcan-borde w-100">
                Crear cuenta
            </Link>
        </TarjetaAcceso>
    );
}

export default Login;
    