import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import { API_URL } from "../api.js";
import SeccionVisitasOpiniones from "../components/SeccionVisitasOpiniones.jsx";
import EmprendimientosRuta from "../components/EmprendimientosRuta.jsx";

export default function DetalleRuta() {
  const { id } = useParams();
  const [ruta, setRuta] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarRuta() {
      setCargando(true);
      setError("");

      try {
        const respuesta = await fetch(API_URL + "/rutas/" + id);

        if (respuesta.status === 404) {
          setRuta(null);
          return;
        }

        if (!respuesta.ok) {
          throw new Error("La API respondió " + respuesta.status);
        }

        setRuta(await respuesta.json());
      } catch {
        setError("No se pudo cargar el detalle de la ruta. ¿Está corriendo la API?");
      } finally {
        setCargando(false);
      }
    }

    cargarRuta();
  }, [id]);

  if (cargando) {
    return (
      <p className="lista estado" role="status">
        Cargando detalle de la ruta...
      </p>
    );
  }

  if (error) {
    return (
      <p className="lista estado error" role="alert">
        {error}
      </p>
    );
  }

  if (!ruta) {
    return (
      <section className="info-block no-encontrada" aria-labelledby="titulo-no-encontrada">
        <h1 id="titulo-no-encontrada" className="titulo-404">
          Ruta no encontrada
        </h1>
        <p className="texto-intro">
          No existe una ruta registrada con el número {id}.
        </p>
        <Link to="/rutas" className="btn-whatsapp btn-inline">
          Volver al catálogo
        </Link>
      </section>
    );
  }

  const estaAbierta = ruta.estado === "Activa";
  const tieneMapa = Boolean(ruta.coordenadas?.lat && ruta.coordenadas?.lng);
  const coords = tieneMapa ? ruta.coordenadas.lat + "," + ruta.coordenadas.lng : "";
  const urlMapaEmbed = tieneMapa
    ? "https://maps.google.com/maps?q=" + coords + "&z=12&output=embed"
    : "";
  const urlMapaExterno = tieneMapa
    ? "https://www.google.com/maps/search/?api=1&query=" + coords
    : "";

  return (
    <div className="detalle-contenedor">
      <article className="info-block detalle-card">
        <img
          src={ruta.imagen}
          alt={ruta.alt}
          className="detalle-imagen"
        />

        <div className="detalle-contenido">
          <div className="detalle-encabezado">
            <h1 className="detalle-titulo">{ruta.nombre}</h1>
            <span className={"badge-estado " + (estaAbierta ? "abierta" : "cerrada")}>
              {estaAbierta ? "Abierta" : "Cerrada"}
            </span>
          </div>

          {!estaAbierta && (
            <p className="estado error estado-interno" role="alert">
              Esta ruta se encuentra temporalmente cerrada por administración o mantenimiento.
            </p>
          )}

          <dl className="detalle-meta">
            <div>
              <dt>Ubicación</dt>
              <dd>{ruta.ubicacion || "La Araucanía"}</dd>
            </div>
            <div>
              <dt>Distancia</dt>
              <dd>{ruta.distanciaKm} km</dd>
            </div>
            <div>
              <dt>Duración estimada</dt>
              <dd>{ruta.duracion || "Por confirmar"}</dd>
            </div>
            <div>
              <dt>Dificultad</dt>
              <dd style={{ textTransform: "capitalize" }}>{ruta.dificultad}</dd>
            </div>
            <div>
              <dt>Accesible</dt>
              <dd>{ruta.accesible ? "Sí" : "No"}</dd>
            </div>
            <div>
              <dt>Estado</dt>
              <dd>{estaAbierta ? "Abierta" : "Cerrada"}</dd>
            </div>
          </dl>

          <h2 className="detalle-subtitulo">Sobre esta ruta</h2>
          <p className="detalle-descripcion">{ruta.descripcion}</p>

          <div className="detalle-avisos-grid">
            {ruta.recomendacion && (
              <section className="detalle-nota" aria-labelledby="titulo-recomendacion">
                <h2 id="titulo-recomendacion" className="detalle-nota-titulo">
                  Recomendación para el recorrido
                </h2>
                <p>{ruta.recomendacion}</p>
              </section>
            )}

            <section className="detalle-nota sello-ecoruta" aria-labelledby="titulo-sello">
              <h2 id="titulo-sello" className="detalle-nota-titulo">
                Sello EcoRuta · No dejes rastro
              </h2>
              <p>
                Respeta la flora y fauna nativa, mantente en el sendero marcado y regresa con todos tus residuos.
              </p>
            </section>
          </div>

          {tieneMapa && (
            <section className="detalle-mapa-seccion" aria-labelledby="titulo-mapa">
              <div className="mapa-cabecera">
                <h2 id="titulo-mapa" className="detalle-subtitulo" style={{ marginBottom: 0 }}>
                  Ubicación en el mapa
                </h2>
                <a
                  href={urlMapaExterno}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-limpiar"
                  aria-label={"Abrir ubicación de " + ruta.nombre + " en Google Maps"}
                >
                  Abrir en Google Maps ↗
                </a>
              </div>

              <div className="mapa-contenedor">
                <iframe
                  src={urlMapaEmbed}
                  className="mapa-iframe"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={"Mapa interactivo de " + ruta.nombre}
                />
              </div>
            </section>
          )}

          <div className="detalle-acciones">
            <Link to="/rutas" className="btn-whatsapp btn-inline">
              ← Volver a todas las rutas
            </Link>
          </div>
        </div>
      </article>

      <SeccionVisitasOpiniones ruta={ruta} />
      <EmprendimientosRuta rutaId={ruta.id} />
    </div>
  );
}
