import { useState, useEffect } from "react";
import { Link } from "react-router";
import { API_URL } from "../api.js";
import ValoracionArbolitos from "../components/ValoracionArbolitos.jsx";

function normalizarTexto(texto) {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function Rutas() {
  const [rutas, setRutas] = useState([]);
  const [opiniones, setOpiniones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [dificultad, setDificultad] = useState("todas");
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    async function cargarCatalogo() {
      try {
        const resRutas = await fetch(API_URL + "/rutas");
        if (!resRutas.ok) {
          throw new Error("La API respondió " + resRutas.status);
        }
        setRutas(await resRutas.json());

        try {
          const resOpiniones = await fetch(API_URL + "/opiniones");
          if (resOpiniones.ok) {
            const datosOp = await resOpiniones.json();
            setOpiniones(Array.isArray(datosOp) ? datosOp : []);
          }
        } catch {
          // Si opiniones no responde, el catálogo de rutas sigue operativo
        }
      } catch {
        setError("No se pudieron cargar las rutas. ¿Está corriendo la API?");
      } finally {
        setCargando(false);
      }
    }

    cargarCatalogo();
  }, []);

  if (cargando) {
    return (
      <p className="lista estado" role="status">
        Cargando rutas...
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

  const termino = normalizarTexto(busqueda.trim());

  const visibles = rutas.filter((ruta) => {
    const coincideDificultad =
      dificultad === "todas" || ruta.dificultad === dificultad;
    const coincideBusqueda =
      termino === "" ||
      normalizarTexto(ruta.nombre).includes(termino) ||
      normalizarTexto(ruta.descripcion).includes(termino) ||
      normalizarTexto(ruta.ubicacion).includes(termino);

    return coincideDificultad && coincideBusqueda;
  });

  const hayFiltrosActivos = dificultad !== "todas" || busqueda.trim() !== "";

  function limpiarFiltros() {
    setDificultad("todas");
    setBusqueda("");
  }

  function obtenerResumenRuta(rutaId) {
    const ops = opiniones.filter((op) => Number(op.rutaId) === Number(rutaId));
    if (ops.length === 0) return { promedio: 0, total: 0 };
    const suma = ops.reduce((acc, op) => acc + Number(op.arbolitos || 0), 0);
    return { promedio: suma / ops.length, total: ops.length };
  }

  return (
    <section aria-labelledby="titulo-catalogo-rutas">
      <h1 id="titulo-catalogo-rutas" className="titulo-pagina">
        Catálogo de Rutas
      </h1>

      <div className="panel-busqueda">
        <div className="campo-busqueda">
          <label htmlFor="buscar-rutas" className="filtro-etiqueta">
            Buscar ruta por nombre o descripción:
          </label>
          <input
            id="buscar-rutas"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Ej. Ñielol, Conguillío, volcán..."
            autoComplete="off"
          />
        </div>

        <div className="filtros-fila" role="group" aria-label="Filtrar rutas por dificultad">
          <span className="filtro-etiqueta">Dificultad:</span>
          <button
            type="button"
            aria-pressed={dificultad === "todas"}
            onClick={() => setDificultad("todas")}
          >
            Todas
          </button>
          <button
            type="button"
            aria-pressed={dificultad === "baja"}
            onClick={() => setDificultad("baja")}
          >
            Baja
          </button>
          <button
            type="button"
            aria-pressed={dificultad === "media"}
            onClick={() => setDificultad("media")}
          >
            Media
          </button>
          <button
            type="button"
            aria-pressed={dificultad === "alta"}
            onClick={() => setDificultad("alta")}
          >
            Alta
          </button>
        </div>

        <div className="barra-resultados">
          <p className="contador-resultados" role="status" aria-live="polite">
            Mostrando <strong>{visibles.length}</strong> de{" "}
            <strong>{rutas.length}</strong>{" "}
            {rutas.length === 1 ? "ruta" : "rutas"}
          </p>

          {hayFiltrosActivos && (
            <button
              type="button"
              className="btn-limpiar"
              onClick={limpiarFiltros}
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      <div className="card-grid">
        {visibles.map((ruta) => {
          const estaAbierta = ruta.estado === "Activa";
          const resumen = obtenerResumenRuta(ruta.id);

          return (
            <article
              className={"card" + (!estaAbierta ? " card-ruta-cerrada" : "")}
              key={ruta.id}
            >
              <div className="card-imagen-wrap">
                <img src={ruta.imagen} alt={ruta.alt} />
                <span
                  className={
                    "badge-estado card-badge-overlay " +
                    (estaAbierta ? "abierta" : "cerrada")
                  }
                >
                  {estaAbierta ? "Abierta" : "Cerrada"}
                </span>
              </div>

              <div className="card-content">
                <h2>{ruta.nombre}</h2>

                <div className="card-rating-fila">
                  {resumen.total > 0 ? (
                    <>
                      <ValoracionArbolitos
                        valor={resumen.promedio}
                        tamanio="sm"
                        mostrarTexto
                      />
                      <span className="card-rating-conteo">
                        ({resumen.total})
                      </span>
                    </>
                  ) : (
                    <span className="card-rating-conteo">Sin opiniones aún</span>
                  )}
                </div>

                <dl className="details">
                  <dt>Distancia</dt>
                  <dd>{ruta.distanciaKm} km</dd>

                  <dt>Dificultad</dt>
                  <dd style={{ textTransform: "capitalize" }}>{ruta.dificultad}</dd>
                </dl>

                <Link
                  to={"/rutas/" + ruta.id}
                  className="view-more btn-whatsapp"
                  aria-label={"Ver detalles de " + ruta.nombre}
                >
                  Ver Detalles
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {visibles.length === 0 && (
        <div className="estado" role="status">
          <p>No se encontraron rutas con los filtros seleccionados.</p>
          {hayFiltrosActivos && (
            <button
              type="button"
              className="btn-whatsapp btn-inline"
              style={{ marginTop: "1rem" }}
              onClick={limpiarFiltros}
            >
              Mostrar todas las rutas
            </button>
          )}
        </div>
      )}
    </section>
  );
}
