import { useState, useEffect } from "react";
import { Link } from "react-router";
import { API_URL } from "../api.js";
import RutasDestacadas from "../components/RutasDestacadas.jsx";
import ClimaActual from "../components/ClimaActual.jsx";
import ProximosFeriados from "../components/ProximosFeriados.jsx";

export default function Inicio() {
  const [rutas, setRutas] = useState([]);
  const [totalEmprendimientos, setTotalEmprendimientos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarRutas() {
      try {
        const respuesta = await fetch(`${API_URL}/rutas`);
        if (!respuesta.ok) {
          throw new Error(`La API respondió ${respuesta.status}`);
        }
        setRutas(await respuesta.json());
      } catch {
        setError("No se pudieron cargar las rutas. ¿Está corriendo la API?");
      } finally {
        setCargando(false);
      }
    }

    async function cargarResumenEmprendimientos() {
      try {
        const respuesta = await fetch(`${API_URL}/emprendimientos`);
        if (respuesta.ok) {
          const datos = await respuesta.json();
          if (Array.isArray(datos)) {
            setTotalEmprendimientos(datos.length);
          }
        }
      } catch {
        // Silencioso: no duplica alertas cuando la API local no está corriendo
      }
    }

    cargarRutas();
    cargarResumenEmprendimientos();
  }, []);

  const rutasActivas = rutas.filter((r) => r.estado === "Activa").length;

  return (
    <div className="home-layout">
      <section className="info-section" aria-labelledby="titulo-bienvenida">
        <div className="info-block">
          <h1 id="titulo-bienvenida" className="titulo-principal">
            Bienvenidos a EcoRuta Temuco
          </h1>
          <p className="texto-intro">
            Descubre los mejores senderos sostenibles y apoya a los emprendimientos
            locales de La Araucanía. Nuestra plataforma te conecta con la naturaleza
            de forma responsable.
          </p>

          {(rutas.length > 0 || totalEmprendimientos !== null) && (
            <div className="resumen-metricas" aria-label="Resumen de la plataforma">
              {rutas.length > 0 && (
                <span className="metrica-pill">
                  <strong>{rutasActivas}</strong>{" "}
                  {rutasActivas === 1 ? "ruta activa" : "rutas activas"}
                </span>
              )}
              {totalEmprendimientos !== null && (
                <span className="metrica-pill">
                  <strong>{totalEmprendimientos}</strong>{" "}
                  {totalEmprendimientos === 1
                    ? "emprendimiento local"
                    : "emprendimientos locales"}
                </span>
              )}
            </div>
          )}

          <ul className="lista-beneficios">
            <li>Rutas verificadas y seguras en La Araucanía.</li>
            <li>Conexión directa con emprendimientos turísticos locales.</li>
            <li>Información del clima y feriados en tiempo real para planificar tu salida.</li>
          </ul>

          <div className="inicio-acciones">
            <Link to="/rutas" className="btn-whatsapp btn-inline">
              Explorar todas las rutas
            </Link>
            <Link to="/emprendimientos" className="btn-secundario-inicio">
              Ver emprendimientos
            </Link>
          </div>
        </div>

        <ClimaActual />
        <ProximosFeriados />
      </section>

      <div className="top-routes-section">
        {cargando && (
          <p className="lista estado" role="status">
            Cargando rutas...
          </p>
        )}

        {!cargando && error && (
          <p className="lista estado error" role="alert">
            {error}
          </p>
        )}

        {!cargando && !error && <RutasDestacadas rutas={rutas.slice(0, 3)} />}
      </div>
    </div>
  );
}