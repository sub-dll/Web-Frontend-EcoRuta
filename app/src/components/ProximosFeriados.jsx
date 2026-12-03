import { useState, useEffect } from "react";

const URL_FERIADOS = "https://date.nager.at/api/v3/NextPublicHolidays/CL";

export default function ProximosFeriados() {
  const [feriados, setFeriados] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarFeriados() {
      try {
        const respuesta = await fetch(URL_FERIADOS);
        if (!respuesta.ok) {
          throw new Error(`La API respondió ${respuesta.status}`);
        }
        const datos = await respuesta.json();
        setFeriados(Array.isArray(datos) ? datos.slice(0, 4) : []);
      } catch {
        setError("No se pudieron cargar los próximos feriados en este momento.");
      } finally {
        setCargando(false);
      }
    }

    cargarFeriados();
  }, []);

  return (
    <section className="seccion-api api-externa" aria-labelledby="titulo-feriados">
      <h2 id="titulo-feriados" className="titulo-seccion-api">
        Próximos feriados en Chile para planificar tu ruta
      </h2>

      {cargando && (
        <p className="estado estado-interno" role="status">
          Cargando calendario de feriados...
        </p>
      )}

      {!cargando && error && (
        <p className="estado error estado-interno" role="alert">
          {error}
        </p>
      )}

      {!cargando && !error && feriados.length === 0 && (
        <p>No hay feriados próximos disponibles por ahora.</p>
      )}

      {!cargando && !error && feriados.length > 0 && (
        <ul className="lista-feriados">
          {feriados.map((feriado) => (
            <li className="item-api" key={`${feriado.date}-${feriado.localName}`}>
              <div>
                <strong style={{ color: "#a7f3d0" }}>{feriado.localName}</strong>
                <p style={{ fontSize: "0.95rem", color: "#e2e8f0" }}>{feriado.date}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="fuente-api">
        Fuente:{" "}
        <a
          href="https://date.nager.at/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Nager.Date Public Holidays API
        </a>
      </p>
    </section>
  );
}