import { useState, useEffect } from "react";
import { API_URL } from "../api.js";
import FormularioEmprendimiento from "./FormularioEmprendimiento.jsx";

export default function EmprendimientosRuta({ rutaId }) {
  const [emprendimientos, setEmprendimientos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [errorAccion, setErrorAccion] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [procesandoId, setProcesandoId] = useState(null);

  useEffect(() => {
    async function cargarEmprendimientos() {
      setCargando(true);
      setErrorCarga("");
      setErrorAccion("");
      setMensaje("");

      try {
        const respuesta = await fetch(`${API_URL}/emprendimientos?rutaId=${rutaId}`);
        if (!respuesta.ok) {
          throw new Error(`La API respondió ${respuesta.status}`);
        }
        setEmprendimientos(await respuesta.json());
      } catch {
        setErrorCarga("No se pudieron cargar los emprendimientos de esta ruta. ¿Está corriendo la API?");
      } finally {
        setCargando(false);
      }
    }

    cargarEmprendimientos();
  }, [rutaId]);

  async function cambiarEstado(emp) {
    setErrorAccion("");
    setMensaje("");
    setProcesandoId(emp.id);

    const nuevoEstado = emp.estado_solicitud === "aprobado" ? "pendiente" : "aprobado";

    try {
      const respuesta = await fetch(`${API_URL}/emprendimientos/${emp.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado_solicitud: nuevoEstado }),
      });

      if (!respuesta.ok) {
        throw new Error(`La API respondió ${respuesta.status}`);
      }

      const actualizado = await respuesta.json();
      setEmprendimientos((prev) =>
        prev.map((item) => (item.id === emp.id ? { ...item, ...actualizado } : item))
      );
      setMensaje(`Estado de «${emp.nombre_local}» actualizado a ${nuevoEstado}.`);
    } catch {
      setErrorAccion("No se pudo actualizar el estado del emprendimiento. ¿Está corriendo la API?");
    } finally {
      setProcesandoId(null);
    }
  }

  async function borrar(emp) {
    setErrorAccion("");
    setMensaje("");
    setProcesandoId(emp.id);

    try {
      const respuesta = await fetch(`${API_URL}/emprendimientos/${emp.id}`, {
        method: "DELETE",
      });

      if (!respuesta.ok) {
        throw new Error(`La API respondió ${respuesta.status}`);
      }

      setEmprendimientos((prev) => prev.filter((item) => item.id !== emp.id));
      setMensaje(`Se eliminó «${emp.nombre_local}» de esta ruta.`);
    } catch {
      setErrorAccion("No se pudo borrar el emprendimiento. ¿Está corriendo la API?");
    } finally {
      setProcesandoId(null);
    }
  }

  function agregar(nuevo) {
    setErrorAccion("");
    setEmprendimientos((prev) => [...prev, nuevo]);
    setMensaje(`Se agregó «${nuevo.nombre_local}» a esta ruta.`);
  }

  if (cargando) {
    return (
      <p className="estado" role="status">
        Cargando emprendimientos asociados...
      </p>
    );
  }

  if (errorCarga) {
    return (
      <p className="estado error" role="alert">
        {errorCarga}
      </p>
    );
  }

  return (
    <section className="seccion-api" aria-labelledby="titulo-emprendimientos-ruta">
      <div className="seccion-api-cabecera">
        <h2 id="titulo-emprendimientos-ruta" className="titulo-seccion-api" style={{ marginBottom: 0 }}>
          Emprendimientos cercanos a esta ruta
        </h2>
        <span className="contador-pill">
          {emprendimientos.length}{" "}
          {emprendimientos.length === 1 ? "registrado" : "registrados"}
        </span>
      </div>

      {errorAccion && (
        <p className="estado error estado-interno" role="alert">
          {errorAccion}
        </p>
      )}

      {mensaje && (
        <p className="estado exito estado-interno" role="status" aria-live="polite">
          {mensaje}
        </p>
      )}

      {emprendimientos.length === 0 ? (
        <p className="texto-vacio-api">
          Aún no hay emprendimientos registrados en esta ruta. Puedes sumar el primero más abajo.
        </p>
      ) : (
        <ul className="lista-emprendimientos-ruta">
          {emprendimientos.map((emp) => {
            const esAprobado = emp.estado_solicitud === "aprobado";
            const ocupado = procesandoId === emp.id;

            return (
              <li className="item-api" key={emp.id}>
                <div className="item-api-info">
                  <div className="item-api-titulo-fila">
                    <h3 className="item-api-titulo">{emp.nombre_local}</h3>
                    <span className={`badge-solicitud ${esAprobado ? "aprobado" : "pendiente"}`}>
                      {esAprobado ? "Aprobado" : "Pendiente"}
                    </span>
                  </div>
                  <p className="item-api-desc">{emp.descripcion}</p>
                  <p className="item-api-meta">
                    <strong style={{ textTransform: "capitalize" }}>{emp.categoria}</strong> ·{" "}
                    <span style={{ textTransform: "capitalize" }}>{emp.comuna}</span> · {emp.telefono}
                  </p>
                </div>

                <div className="acciones-item">
                  <button
                    type="button"
                    className="btn-estado-sm"
                    disabled={ocupado}
                    aria-label={
                      esAprobado
                        ? `Marcar ${emp.nombre_local} como pendiente`
                        : `Aprobar el emprendimiento ${emp.nombre_local}`
                    }
                    onClick={() => cambiarEstado(emp)}
                  >
                    {ocupado ? "..." : esAprobado ? "Dejar pendiente" : "Aprobar"}
                  </button>

                  <button
                    type="button"
                    className="btn-borrar btn-borrar-sm"
                    disabled={ocupado}
                    aria-label={`Borrar el emprendimiento ${emp.nombre_local}`}
                    onClick={() => borrar(emp)}
                  >
                    {ocupado ? "..." : "Borrar"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <FormularioEmprendimiento rutaId={rutaId} onCreada={agregar} />
    </section>
  );
}