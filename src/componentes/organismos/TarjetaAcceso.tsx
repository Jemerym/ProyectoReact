import type { ReactNode } from "react";

type Props = {
  titulo: string;
  subtitulo: string;
  children: ReactNode;
};

// Tarjeta centrada con el logo arriba. La usan Login y Registro.
function TarjetaAcceso({ titulo, subtitulo, children }: Props) {
  return (
    <div className="pantalla-acceso">
      <div className="tarjeta-acceso">
        <div className="tarjeta-acceso-cabecera">
          <div className="logo-acceso">🔥 EL <span>VOLCÁN</span></div>
          <p>{subtitulo}</p>
        </div>
        <div className="tarjeta-acceso-cuerpo">
          <h1 className="h4 fw-bold text-center mb-4">{titulo}</h1>
          {children}
        </div>
      </div>
    </div>
  );
}

export default TarjetaAcceso;
