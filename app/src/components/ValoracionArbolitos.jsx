import { useState } from "react";

function IconoArbolito({ activo, tamanio = "md" }) {
  const dimensiones = {
    sm: 18,
    md: 24,
    lg: 30,
  };
  const px = dimensiones[tamanio] || 24;

  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={"arbolito-svg " + (activo ? "activo" : "inactivo")}
    >
      <path
        d="M12 2L6.5 9.5H9.2L5 15.5H8.5L4.5 20H19.5L15.5 15.5H19L14.8 9.5H17.5L12 2Z"
        fill="currentColor"
      />
      <rect x="10.8" y="19.5" width="2.4" height="3" rx="0.6" fill="currentColor" />
    </svg>
  );
}

export default function ValoracionArbolitos({
  valor = 0,
  interactivo = false,
  onChange,
  tamanio = "md",
  mostrarTexto = false,
  etiqueta = "Valoración en arbolitos",
}) {
  const [hoverValor, setHoverValor] = useState(0);
  const valorVisual = interactivo && hoverValor > 0 ? hoverValor : valor;

  if (!interactivo) {
    const valorNumerico = Number(valor) || 0;
    const redondeado = Math.round(valorNumerico);
    return (
      <div
        className="arbolitos-lectura"
        role="img"
        aria-label={valorNumerico.toFixed(1) + " de 5 arbolitos"}
      >
        <div className="arbolitos-grupo">
          {[1, 2, 3, 4, 5].map((nivel) => (
            <IconoArbolito
              key={nivel}
              activo={nivel <= redondeado}
              tamanio={tamanio}
            />
          ))}
        </div>
        {mostrarTexto && (
          <span className="arbolitos-texto-valor">
            {valorNumerico.toFixed(1)} / 5
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className="arbolitos-selector"
      role="group"
      aria-label={etiqueta}
      onMouseLeave={() => setHoverValor(0)}
    >
      {[1, 2, 3, 4, 5].map((nivel) => (
        <button
          key={nivel}
          type="button"
          className={"btn-arbolito " + (nivel <= valorVisual ? "seleccionado" : "")}
          aria-pressed={nivel === valor}
          aria-label={nivel + " " + (nivel === 1 ? "arbolito" : "arbolitos")}
          onMouseEnter={() => setHoverValor(nivel)}
          onFocus={() => setHoverValor(nivel)}
          onBlur={() => setHoverValor(0)}
          onClick={() => onChange && onChange(nivel)}
        >
          <IconoArbolito activo={nivel <= valorVisual} tamanio={tamanio} />
        </button>
      ))}
      <span className="arbolitos-texto-valor" aria-live="polite">
        {valor > 0
          ? valor + " " + (valor === 1 ? "arbolito" : "arbolitos")
          : "Selecciona de 1 a 5"}
      </span>
    </div>
  );
}
