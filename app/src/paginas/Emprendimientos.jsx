import { useState, useEffect } from "react";
import { API_URL } from "../api.js";

function normalizarTexto(texto) {
  return String(texto || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default function Emprendimientos() {
  const [emprendimientos, setEmprendimientos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [categoria, setCategoria] = useState("todas");
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    async function cargarEmprendimientos() {
      try {
        const respuesta = await fetch(API_URL + "/emprendimientos");
        if (!respuesta.ok) {
          throw new Error("La API respondió " + respuesta.status);
        }
        setEmprendimientos(await respuesta.json());
      } catch {
        setError("No se pudieron cargar los emprendimientos. ¿Está corriendo la API?");
      } finally {
        setCargando(false);
      }
    }

    cargarEmprendimientos();
  }, []);

  if (cargando) {
    return (
      <p className="lista estado" role="status">
        Cargando emprendimientos...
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

  const aprobados = emprendimientos.filter(
    (emp) => emp.estado_solicitud === "aprobado"
  );

  const termino = normalizarTexto(busqueda.trim());

  const visibles = aprobados.filter((emp) => {
    const coincideCategoria =
      categoria === "todas" || emp.categoria === categoria;
    const coincideBusqueda =
      termino === "" ||
      normalizarTexto(emp.nombre_local).includes(termino) ||
      normalizarTexto(emp.comuna).includes(termino) ||
      normalizarTexto(emp.descripcion).includes(termino);

    return coincideCategoria && coincideBusqueda;
  });

  const hayFiltrosActivos = categoria !== "todas" || busqueda.trim() !== "";

  function limpiarFiltros() {
    setCategoria("todas");
    setBusqueda("");
  }

  return (
    <section aria-labelledby="titulo-emprendimientos">
      <h1 id="titulo-emprendimientos" className="titulo-pagina">
        Catálogo de Emprendimientos
      </h1>

      <div className="panel-busqueda">
        <div className="campo-busqueda">
          <label htmlFor="buscar-emprendimientos" className="filtro-etiqueta">
            Buscar por nombre, comuna o rubro:
          </label>
          <input
            id="buscar-emprendimientos"
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Ej. Temuco, Pucón, cabañas, piñones..."
            autoComplete="off"
          />
        </div>

        <div className="filtros-fila" role="group" aria-label="Filtrar emprendimientos por categoría">
          <span className="filtro-etiqueta">Categoría:</span>
          <button
            type="button"
            aria-pressed={categoria === "todas"}
            onClick={() => setCategoria("todas")}
          >
            Todas
          </button>
          <button
            type="button"
            aria-pressed={categoria === "gastronomia"}
            onClick={() => setCategoria("gastronomia")}
          >
            Gastronomía
          </button>
          <button
            type="button"
            aria-pressed={categoria === "alojamiento"}
            onClick={() => setCategoria("alojamiento")}
          >
            Alojamiento
          </button>
          <button
            type="button"
            aria-pressed={categoria === "artesania"}
            onClick={() => setCategoria("artesania")}
          >
            Artesanía
          </button>
        </div>

        <div className="barra-resultados">
          <p className="contador-resultados" role="status" aria-live="polite">
            Mostrando <strong>{visibles.length}</strong> de{" "}
            <strong>{aprobados.length}</strong>{" "}
            {aprobados.length === 1 ? "emprendimiento" : "emprendimientos"}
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
        {visibles.map((emp) => (
          <article className="card" key={emp.id}>
            <div className="card-content">
              <h2>{emp.nombre_local}</h2>
              <p className="card-descripcion">"{emp.descripcion}"</p>

              <dl className="details">
                <dt>Rubro</dt>
                <dd style={{ textTransform: "capitalize" }}>{emp.categoria}</dd>

                <dt>Ubicación</dt>
                <dd style={{ textTransform: "capitalize" }}>{emp.comuna}</dd>

                <dt>Contacto</dt>
                <dd>{emp.telefono}</dd>
              </dl>

              <a
                href={"tel:" + String(emp.telefono || "").replace(/\s+/g, "")}
                className="view-more btn-whatsapp"
                aria-label={"Llamar a " + emp.nombre_local + " al " + emp.telefono}
              >
                Contactar PYME
              </a>
            </div>
          </article>
        ))}
      </div>

      {visibles.length === 0 && (
        <div className="estado" role="status">
          <p>No se encontraron emprendimientos con los filtros seleccionados.</p>
          {hayFiltrosActivos && (
            <button
              type="button"
              className="btn-whatsapp btn-inline"
              style={{ marginTop: "1rem" }}
              onClick={limpiarFiltros}
            >
              Mostrar todos los emprendimientos
            </button>
          )}
        </div>
      )}
    </section>
  );
}
