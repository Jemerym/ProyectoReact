import "./resenas.css";

// Muestra un puntaje de 0 a 5 con estrellas (acepta decimales: 4.3 pinta 4 estrellas y un poco de la quinta).
// El número siempre se muestra en texto al lado, para que no dependa solo del color.
function Estrellas({ valor, total, mostrarNumero = true }: { valor: number; total?: number; mostrarNumero?: boolean }) {
  const pct = Math.max(0, Math.min(100, (valor / 5) * 100));
  return (
    <span className="estrellas-fila">
      <span
        className="estrellas"
        role="img"
        aria-label={`${valor.toFixed(1)} de 5 estrellas`}
        style={{ ["--pct" as string]: `${pct}%` }}
      >
        ★★★★★
      </span>
      {mostrarNumero && (
        <span className="estrellas-texto">
          {valor.toFixed(1)}
          {total !== undefined && <span className="text-muted"> ({total})</span>}
        </span>
      )}
    </span>
  );
}

export default Estrellas;
