import { useState, useEffect } from "react";

const URL_CLIMA =
  "https://api.open-meteo.com/v1/forecast?latitude=-38.7359&longitude=-72.5904&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=America%2FSantiago";

function describirClima(codigo) {
  if (codigo === 0) return { texto: "Cielo despejado", consejo: "Excelente visibilidad para recorrer senderos." };
  if ([1, 2, 3].includes(codigo)) return { texto: "Parcialmente nublado", consejo: "Condiciones agradables para caminar." };
  if ([45, 48].includes(codigo)) return { texto: "Niebla o neblina", consejo: "Lleva linterna y mantente en el sendero marcado." };
  if ([51, 53, 55, 56, 57].includes(codigo)) return { texto: "Llovizna", consejo: "Usa chaqueta impermeable y calzado con buen agarre." };
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(codigo)) return { texto: "Lluvia", consejo: "Precaución por barro y terreno resbaladizo en rutas." };
  if ([71, 73, 75, 77, 85, 86].includes(codigo)) return { texto: "Nieve", consejo: "Equipamiento de invierno obligatorio en zonas altas." };
  if ([95, 96, 99].includes(codigo)) return { texto: "Tormenta eléctrica", consejo: "Se recomienda postergar salidas al aire libre." };
  return { texto: "Condición variable", consejo: "Revisa el equipamiento antes de salir." };
}

export default function ClimaActual() {
  const [clima, setClima] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarClima() {
      try {
        const respuesta = await fetch(URL_CLIMA);
        if (!respuesta.ok) {
          throw new Error(`La API respondió ${respuesta.status}`);
        }
        const datos = await respuesta.json();
        if (!datos.current) {
          throw new Error("Respuesta sin datos actuales");
        }
        setClima(datos.current);
      } catch {
        setError("No se pudo cargar el clima actual de Temuco en este momento.");
      } finally {
        setCargando(false);
      }
    }

    cargarClima();
  }, []);

  const detalle = clima ? describirClima(clima.weather_code) : null;

  return (
    <section className="seccion-api api-externa" aria-labelledby="titulo-clima">
      <h2 id="titulo-clima" className="titulo-seccion-api">
        Clima actual en Temuco y La Araucanía
      </h2>

      {cargando && (
        <p className="estado estado-interno" role="status">
          Cargando condiciones del clima...
        </p>
      )}

      {!cargando && error && (
        <p className="estado error estado-interno" role="alert">
          {error}
        </p>
      )}

      {!cargando && !error && clima && (
        <div className="clima-resumen">
          <div className="clima-datos">
            <p className="clima-temp">{Math.round(clima.temperature_2m)} °C</p>
            <p className="clima-condicion">{detalle.texto}</p>
          </div>

          <dl className="clima-metricas">
            <div>
              <dt>Humedad</dt>
              <dd>{clima.relative_humidity_2m}%</dd>
            </div>
            <div>
              <dt>Viento</dt>
              <dd>{clima.wind_speed_10m} km/h</dd>
            </div>
          </dl>

          <p className="clima-consejo">{detalle.consejo}</p>
        </div>
      )}

      <p className="fuente-api">
        Fuente:{" "}
        <a
          href="https://open-meteo.com/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Open-Meteo Weather API
        </a>
      </p>
    </section>
  );
}