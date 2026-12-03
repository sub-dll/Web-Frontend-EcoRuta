import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router";
import { API_URL } from "../api.js";
import { useAuth, obtenerAvatarSrc } from "../context/AuthContext.jsx";
import ValoracionArbolitos from "../components/ValoracionArbolitos.jsx";

export default function Administracion() {
  const { usuario: adminActual } = useAuth();
  const [pestana, setPestana] = useState("rutas");

  const [rutas, setRutas] = useState([]);
  const [emprendimientos, setEmprendimientos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [opiniones, setOpiniones] = useState([]);
  const [visitas, setVisitas] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [errorAccion, setErrorAccion] = useState("");
  const [mensaje, setMensaje] = useState("");

  const [filtroEstadoEmp, setFiltroEstadoEmp] = useState("todos");

  const [rutaEditando, setRutaEditando] = useState(null);
  const [guardandoRuta, setGuardandoRuta] = useState(false);

  const [empEditando, setEmpEditando] = useState(null);
  const [guardandoEmp, setGuardandoEmp] = useState(false);

  const [usuarioDetalleId, setUsuarioDetalleId] = useState(null);

  const cargarTodo = useCallback(async () => {
    setCargando(true);
    setErrorCarga("");

    try {
      const [resRutas, resEmp, resUsr, resOp, resVis] = await Promise.all([
        fetch(API_URL + "/rutas"),
        fetch(API_URL + "/emprendimientos"),
        fetch(API_URL + "/usuarios"),
        fetch(API_URL + "/opiniones"),
        fetch(API_URL + "/visitas"),
      ]);

      if (!resRutas.ok || !resEmp.ok || !resUsr.ok || !resOp.ok) {
        throw new Error("Error al consultar recursos administrativos");
      }

      setRutas(await resRutas.json());
      setEmprendimientos(await resEmp.json());
      setUsuarios(await resUsr.json());
      setOpiniones(await resOp.json());
      setVisitas(resVis.ok ? await resVis.json() : []);
    } catch {
      setErrorCarga(
        "No se pudo cargar el panel de administración. Verifica que la API local esté corriendo."
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarTodo();
  }, [cargarTodo]);

  function cambiarPestana(nueva) {
    setPestana(nueva);
    setErrorAccion("");
    setMensaje("");
    setRutaEditando(null);
    setEmpEditando(null);
  }

  async function alternarEstadoRuta(ruta) {
    setErrorAccion("");
    setMensaje("");
    const nuevoEstado = ruta.estado === "Activa" ? "Inactiva" : "Activa";

    try {
      const respuesta = await fetch(API_URL + "/rutas/" + ruta.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: nuevoEstado }),
      });

      if (!respuesta.ok) {
        throw new Error("La API respondió " + respuesta.status);
      }

      const actualizada = await respuesta.json();
      setRutas((prev) =>
        prev.map((r) => (r.id === ruta.id ? { ...r, ...actualizada } : r))
      );
      setMensaje(
        "La ruta «" +
          ruta.nombre +
          "» ahora está " +
          (nuevoEstado === "Activa" ? "Abierta" : "Cerrada") +
          "."
      );
    } catch {
      setErrorAccion("No se pudo cambiar el estado de la ruta.");
    }
  }

  function iniciarEdicionRuta(ruta) {
    setErrorAccion("");
    setMensaje("");
    setRutaEditando({
      id: ruta.id,
      nombre: ruta.nombre || "",
      ubicacion: ruta.ubicacion || "",
      distanciaKm: ruta.distanciaKm ?? 1,
      duracion: ruta.duracion || "",
      dificultad: ruta.dificultad || "baja",
      accesible: Boolean(ruta.accesible),
      estado: ruta.estado || "Activa",
      imagen: ruta.imagen || "./img/imagen-ejemplo.jpg",
      alt: ruta.alt || "",
      descripcion: ruta.descripcion || "",
      recomendacion: ruta.recomendacion || "",
    });
  }

  async function guardarEdicionRuta(e) {
    e.preventDefault();
    if (!rutaEditando) return;

    setErrorAccion("");
    setMensaje("");

    if (!rutaEditando.nombre.trim() || !rutaEditando.descripcion.trim()) {
      setErrorAccion("El nombre y la descripción de la ruta son obligatorios.");
      return;
    }

    setGuardandoRuta(true);

    try {
      const payload = {
        nombre: rutaEditando.nombre.trim(),
        ubicacion: rutaEditando.ubicacion.trim(),
        distanciaKm: Number(rutaEditando.distanciaKm) || 1,
        duracion: rutaEditando.duracion.trim(),
        dificultad: rutaEditando.dificultad,
        accesible: Boolean(rutaEditando.accesible),
        estado: rutaEditando.estado,
        imagen: rutaEditando.imagen.trim() || "./img/imagen-ejemplo.jpg",
        alt: rutaEditando.alt.trim() || "Fotografía de " + rutaEditando.nombre.trim(),
        descripcion: rutaEditando.descripcion.trim(),
        recomendacion: rutaEditando.recomendacion.trim(),
      };

      const respuesta = await fetch(API_URL + "/rutas/" + rutaEditando.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!respuesta.ok) {
        throw new Error("La API respondió " + respuesta.status);
      }

      const actualizada = await respuesta.json();
      setRutas((prev) =>
        prev.map((r) => (r.id === rutaEditando.id ? { ...r, ...actualizada } : r))
      );
      setMensaje("Ruta «" + payload.nombre + "» actualizada correctamente.");
      setRutaEditando(null);
    } catch {
      setErrorAccion("No se pudieron guardar los cambios de la ruta.");
    } finally {
      setGuardandoRuta(false);
    }
  }

  async function cambiarSolicitudEmp(emp, nuevoEstado) {
    setErrorAccion("");
    setMensaje("");

    try {
      const respuesta = await fetch(API_URL + "/emprendimientos/" + emp.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado_solicitud: nuevoEstado }),
      });

      if (!respuesta.ok) {
        throw new Error("La API respondió " + respuesta.status);
      }

      const actualizado = await respuesta.json();
      setEmprendimientos((prev) =>
        prev.map((item) => (item.id === emp.id ? { ...item, ...actualizado } : item))
      );
      setMensaje(
        "Solicitud de «" + emp.nombre_local + "» marcada como " + nuevoEstado + "."
      );
    } catch {
      setErrorAccion("No se pudo actualizar el estado del emprendimiento.");
    }
  }

  function iniciarEdicionEmp(emp) {
    setErrorAccion("");
    setMensaje("");
    setEmpEditando({
      id: emp.id,
      rutaId: emp.rutaId || 1,
      nombre_local: emp.nombre_local || "",
      categoria: emp.categoria || "gastronomia",
      comuna: emp.comuna || "",
      direccion: emp.direccion || "",
      telefono: emp.telefono || "",
      email: emp.email || "",
      descripcion: emp.descripcion || "",
      estado_solicitud: emp.estado_solicitud || "pendiente",
    });
  }

  async function guardarEdicionEmp(e) {
    e.preventDefault();
    if (!empEditando) return;

    setErrorAccion("");
    setMensaje("");

    if (!empEditando.nombre_local.trim() || !empEditando.comuna.trim()) {
      setErrorAccion("El nombre del local y la comuna son obligatorios.");
      return;
    }

    setGuardandoEmp(true);

    try {
      const payload = {
        rutaId: Number(empEditando.rutaId) || 1,
        nombre_local: empEditando.nombre_local.trim(),
        categoria: empEditando.categoria,
        comuna: empEditando.comuna.trim().toLowerCase(),
        direccion: empEditando.direccion.trim(),
        telefono: empEditando.telefono.trim(),
        email: empEditando.email.trim(),
        descripcion: empEditando.descripcion.trim(),
        estado_solicitud: empEditando.estado_solicitud,
      };

      const respuesta = await fetch(
        API_URL + "/emprendimientos/" + empEditando.id,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!respuesta.ok) {
        throw new Error("La API respondió " + respuesta.status);
      }

      const actualizado = await respuesta.json();
      setEmprendimientos((prev) =>
        prev.map((item) =>
          item.id === empEditando.id ? { ...item, ...actualizado } : item
        )
      );
      setMensaje("Emprendimiento «" + payload.nombre_local + "» actualizado.");
      setEmpEditando(null);
    } catch {
      setErrorAccion("No se pudo guardar la edición del emprendimiento.");
    } finally {
      setGuardandoEmp(false);
    }
  }

  async function eliminarEmprendimiento(emp) {
    setErrorAccion("");
    setMensaje("");

    try {
      const respuesta = await fetch(API_URL + "/emprendimientos/" + emp.id, {
        method: "DELETE",
      });

      if (!respuesta.ok) {
        throw new Error("La API respondió " + respuesta.status);
      }

      setEmprendimientos((prev) => prev.filter((item) => item.id !== emp.id));
      if (empEditando?.id === emp.id) setEmpEditando(null);
      setMensaje("Emprendimiento «" + emp.nombre_local + "» eliminado.");
    } catch {
      setErrorAccion("No se pudo eliminar el emprendimiento.");
    }
  }

  async function alternarRolUsuario(usr) {
    setErrorAccion("");
    setMensaje("");

    if (adminActual && Number(usr.id) === Number(adminActual.id)) {
      setErrorAccion("No puedes quitarte el rol de administrador a tu propia sesión activa.");
      return;
    }

    const nuevoRol = usr.rol === "admin" ? "usuario" : "admin";

    try {
      const respuesta = await fetch(API_URL + "/usuarios/" + usr.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rol: nuevoRol }),
      });

      if (!respuesta.ok) {
        throw new Error("La API respondió " + respuesta.status);
      }

      const actualizado = await respuesta.json();
      setUsuarios((prev) =>
        prev.map((item) => (item.id === usr.id ? { ...item, ...actualizado } : item))
      );
      setMensaje(
        "Rol de «" +
          usr.nombre +
          "» cambiado a " +
          (nuevoRol === "admin" ? "Administrador" : "Usuario") +
          "."
      );
    } catch {
      setErrorAccion("No se pudo actualizar el rol del usuario.");
    }
  }

  async function eliminarUsuario(usr) {
    setErrorAccion("");
    setMensaje("");

    if (adminActual && Number(usr.id) === Number(adminActual.id)) {
      setErrorAccion("No puedes eliminar tu propia cuenta mientras tienes sesión iniciada.");
      return;
    }

    try {
      const respuesta = await fetch(API_URL + "/usuarios/" + usr.id, {
        method: "DELETE",
      });

      if (!respuesta.ok) {
        throw new Error("La API respondió " + respuesta.status);
      }

      setUsuarios((prev) => prev.filter((item) => item.id !== usr.id));
      if (usuarioDetalleId === usr.id) setUsuarioDetalleId(null);
      setMensaje("Usuario «" + usr.nombre + "» eliminado correctamente.");
    } catch {
      setErrorAccion("No se pudo eliminar el usuario.");
    }
  }

  async function eliminarOpinion(op) {
    setErrorAccion("");
    setMensaje("");

    try {
      const respuesta = await fetch(API_URL + "/opiniones/" + op.id, {
        method: "DELETE",
      });

      if (!respuesta.ok) {
        throw new Error("La API respondió " + respuesta.status);
      }

      setOpiniones((prev) => prev.filter((item) => item.id !== op.id));
      setMensaje(
        "Opinión eliminada y promedio de valoraciones actualizado en la ruta."
      );
    } catch {
      setErrorAccion("No se pudo eliminar la opinión.");
    }
  }

  if (cargando) {
    return (
      <p className="estado" role="status">
        Cargando panel de administración...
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

  const rutasAbiertas = rutas.filter((r) => r.estado === "Activa").length;
  const rutasCerradas = rutas.length - rutasAbiertas;
  const empPendientes = emprendimientos.filter(
    (e) => e.estado_solicitud === "pendiente"
  ).length;

  const empFiltrados =
    filtroEstadoEmp === "todos"
      ? emprendimientos
      : emprendimientos.filter((e) => e.estado_solicitud === filtroEstadoEmp);

  return (
    <section className="admin-contenedor" aria-labelledby="titulo-panel-admin">
      <div className="info-block admin-cabecera">
        <div>
          <h1 id="titulo-panel-admin" className="titulo-principal" style={{ marginBottom: "0.25rem" }}>
            Panel de Administración
          </h1>
          <p className="texto-secundario">
            Gestión centralizada de rutas, solicitudes de emprendimientos, cuentas de usuario y moderación de opiniones.
          </p>
        </div>

        <div className="admin-resumen-grid">
          <div className="admin-stat-card">
            <span className="admin-stat-num">{rutasAbiertas} / {rutas.length}</span>
            <span className="admin-stat-label">Rutas abiertas</span>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-num">{empPendientes}</span>
            <span className="admin-stat-label">PYMEs pendientes</span>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-num">{usuarios.length}</span>
            <span className="admin-stat-label">Usuarios</span>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-num">{opiniones.length}</span>
            <span className="admin-stat-label">Opiniones</span>
          </div>
        </div>
      </div>

      <div className="admin-tabs" role="tablist" aria-label="Secciones de administración">
        <button
          type="button"
          role="tab"
          aria-selected={pestana === "rutas"}
          className={"admin-tab-btn " + (pestana === "rutas" ? "activo" : "")}
          onClick={() => cambiarPestana("rutas")}
        >
          Rutas ({rutas.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={pestana === "emprendimientos"}
          className={"admin-tab-btn " + (pestana === "emprendimientos" ? "activo" : "")}
          onClick={() => cambiarPestana("emprendimientos")}
        >
          Emprendimientos ({emprendimientos.length})
          {empPendientes > 0 && (
            <span className="badge-pendiente-tab">{empPendientes}</span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={pestana === "usuarios"}
          className={"admin-tab-btn " + (pestana === "usuarios" ? "activo" : "")}
          onClick={() => cambiarPestana("usuarios")}
        >
          Usuarios ({usuarios.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={pestana === "opiniones"}
          className={"admin-tab-btn " + (pestana === "opiniones" ? "activo" : "")}
          onClick={() => cambiarPestana("opiniones")}
        >
          Opiniones ({opiniones.length})
        </button>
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

      {pestana === "rutas" && (
        <div className="info-block">
          <div className="seccion-api-cabecera">
            <h2 className="titulo-seccion-api" style={{ marginBottom: 0 }}>
              Gestión de rutas ({rutasAbiertas} abiertas · {rutasCerradas} cerradas)
            </h2>
          </div>

          {rutaEditando && (
            <form className="admin-edit-panel form-auth" onSubmit={guardarEdicionRuta}>
              <h3 className="form-api-titulo">
                Editando ruta: {rutaEditando.nombre}
              </h3>

              <div className="form-grid-2">
                <div>
                  <label htmlFor="edit-ruta-nombre">Nombre de la ruta *</label>
                  <input
                    id="edit-ruta-nombre"
                    type="text"
                    value={rutaEditando.nombre}
                    onChange={(e) =>
                      setRutaEditando({ ...rutaEditando, nombre: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label htmlFor="edit-ruta-ubicacion">Ubicación</label>
                  <input
                    id="edit-ruta-ubicacion"
                    type="text"
                    value={rutaEditando.ubicacion}
                    onChange={(e) =>
                      setRutaEditando({ ...rutaEditando, ubicacion: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label htmlFor="edit-ruta-distancia">Distancia (km)</label>
                  <input
                    id="edit-ruta-distancia"
                    type="number"
                    min="1"
                    step="0.5"
                    value={rutaEditando.distanciaKm}
                    onChange={(e) =>
                      setRutaEditando({ ...rutaEditando, distanciaKm: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label htmlFor="edit-ruta-duracion">Duración estimada</label>
                  <input
                    id="edit-ruta-duracion"
                    type="text"
                    value={rutaEditando.duracion}
                    onChange={(e) =>
                      setRutaEditando({ ...rutaEditando, duracion: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label htmlFor="edit-ruta-dificultad">Dificultad</label>
                  <select
                    id="edit-ruta-dificultad"
                    value={rutaEditando.dificultad}
                    onChange={(e) =>
                      setRutaEditando({ ...rutaEditando, dificultad: e.target.value })
                    }
                  >
                    <option value="baja">Baja</option>
                    <option value="media">Media</option>
                    <option value="alta">Alta</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="edit-ruta-estado">Estado de apertura</label>
                  <select
                    id="edit-ruta-estado"
                    value={rutaEditando.estado}
                    onChange={(e) =>
                      setRutaEditando({ ...rutaEditando, estado: e.target.value })
                    }
                  >
                    <option value="Activa">Abierta (Activa)</option>
                    <option value="Inactiva">Cerrada (Inactiva)</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="edit-ruta-imagen">Ruta o URL de imagen</label>
                <input
                  id="edit-ruta-imagen"
                  type="text"
                  value={rutaEditando.imagen}
                  onChange={(e) =>
                    setRutaEditando({ ...rutaEditando, imagen: e.target.value })
                  }
                />
              </div>

              <div>
                <label htmlFor="edit-ruta-desc">Descripción *</label>
                <textarea
                  id="edit-ruta-desc"
                  rows="3"
                  value={rutaEditando.descripcion}
                  onChange={(e) =>
                    setRutaEditando({ ...rutaEditando, descripcion: e.target.value })
                  }
                  required
                />
              </div>

              <div>
                <label htmlFor="edit-ruta-rec">Recomendación para visitantes</label>
                <textarea
                  id="edit-ruta-rec"
                  rows="2"
                  value={rutaEditando.recomendacion}
                  onChange={(e) =>
                    setRutaEditando({ ...rutaEditando, recomendacion: e.target.value })
                  }
                />
              </div>

              <label className="checkbox-inline">
                <input
                  type="checkbox"
                  checked={rutaEditando.accesible}
                  onChange={(e) =>
                    setRutaEditando({ ...rutaEditando, accesible: e.target.checked })
                  }
                />
                <span>Sendero accesible</span>
              </label>

              <div className="inicio-acciones">
                <button
                  type="submit"
                  className="btn-glass-submit btn-inline"
                  disabled={guardandoRuta}
                >
                  {guardandoRuta ? "Guardando..." : "Guardar cambios"}
                </button>
                <button
                  type="button"
                  className="btn-limpiar"
                  onClick={() => setRutaEditando(null)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          <ul className="admin-lista">
            {rutas.map((ruta) => {
              const estaAbierta = ruta.estado === "Activa";
              return (
                <li className="admin-item-card" key={ruta.id}>
                  <div className="admin-item-info">
                    <div className="admin-item-top">
                      <h3 className="item-api-titulo">{ruta.nombre}</h3>
                      <span
                        className={
                          "badge-estado " + (estaAbierta ? "abierta" : "cerrada")
                        }
                      >
                        {estaAbierta ? "Abierta" : "Cerrada"}
                      </span>
                    </div>
                    <p className="item-api-meta">
                      {ruta.ubicacion} · {ruta.distanciaKm} km · Dificultad{" "}
                      <span style={{ textTransform: "capitalize" }}>
                        {ruta.dificultad}
                      </span>{" "}
                      · {ruta.accesible ? "Accesible" : "No accesible"}
                    </p>
                  </div>

                  <div className="admin-item-acciones">
                    <Link
                      to={"/rutas/" + ruta.id}
                      className="btn-estado-sm"
                    >
                      Consultar
                    </Link>

                    <button
                      type="button"
                      className="btn-estado-sm"
                      onClick={() => iniciarEdicionRuta(ruta)}
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      className={estaAbierta ? "btn-borrar btn-borrar-sm" : "btn-estado-sm"}
                      onClick={() => alternarEstadoRuta(ruta)}
                    >
                      {estaAbierta ? "Cerrar ruta" : "Abrir ruta"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {pestana === "emprendimientos" && (
        <div className="info-block">
          <div className="seccion-api-cabecera">
            <h2 className="titulo-seccion-api" style={{ marginBottom: 0 }}>
              Gestión de emprendimientos
            </h2>

            <div className="filtros-fila" role="group" aria-label="Filtrar solicitudes">
              <button
                type="button"
                aria-pressed={filtroEstadoEmp === "todos"}
                onClick={() => setFiltroEstadoEmp("todos")}
              >
                Todos ({emprendimientos.length})
              </button>
              <button
                type="button"
                aria-pressed={filtroEstadoEmp === "pendiente"}
                onClick={() => setFiltroEstadoEmp("pendiente")}
              >
                Pendientes ({empPendientes})
              </button>
              <button
                type="button"
                aria-pressed={filtroEstadoEmp === "aprobado"}
                onClick={() => setFiltroEstadoEmp("aprobado")}
              >
                Publicados
              </button>
              <button
                type="button"
                aria-pressed={filtroEstadoEmp === "rechazado"}
                onClick={() => setFiltroEstadoEmp("rechazado")}
              >
                Rechazados
              </button>
            </div>
          </div>

          {empEditando && (
            <form className="admin-edit-panel form-auth" onSubmit={guardarEdicionEmp}>
              <h3 className="form-api-titulo">
                Editando emprendimiento: {empEditando.nombre_local}
              </h3>

              <div className="form-grid-2">
                <div>
                  <label htmlFor="edit-emp-nombre">Nombre del local *</label>
                  <input
                    id="edit-emp-nombre"
                    type="text"
                    value={empEditando.nombre_local}
                    onChange={(e) =>
                      setEmpEditando({ ...empEditando, nombre_local: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label htmlFor="edit-emp-categoria">Categoría</label>
                  <select
                    id="edit-emp-categoria"
                    value={empEditando.categoria}
                    onChange={(e) =>
                      setEmpEditando({ ...empEditando, categoria: e.target.value })
                    }
                  >
                    <option value="gastronomia">Gastronomía</option>
                    <option value="alojamiento">Alojamiento</option>
                    <option value="artesania">Artesanía</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="edit-emp-comuna">Comuna *</label>
                  <input
                    id="edit-emp-comuna"
                    type="text"
                    value={empEditando.comuna}
                    onChange={(e) =>
                      setEmpEditando({ ...empEditando, comuna: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label htmlFor="edit-emp-telefono">Teléfono</label>
                  <input
                    id="edit-emp-telefono"
                    type="tel"
                    value={empEditando.telefono}
                    onChange={(e) =>
                      setEmpEditando({ ...empEditando, telefono: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label htmlFor="edit-emp-ruta">Ruta asociada</label>
                  <select
                    id="edit-emp-ruta"
                    value={empEditando.rutaId}
                    onChange={(e) =>
                      setEmpEditando({ ...empEditando, rutaId: e.target.value })
                    }
                  >
                    {rutas.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.nombre}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="edit-emp-estado">Estado de solicitud</label>
                  <select
                    id="edit-emp-estado"
                    value={empEditando.estado_solicitud}
                    onChange={(e) =>
                      setEmpEditando({
                        ...empEditando,
                        estado_solicitud: e.target.value,
                      })
                    }
                  >
                    <option value="pendiente">Pendiente de aprobación</option>
                    <option value="aprobado">Aprobado (Publicado)</option>
                    <option value="rechazado">Rechazado</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="edit-emp-desc">Descripción</label>
                <textarea
                  id="edit-emp-desc"
                  rows="3"
                  value={empEditando.descripcion}
                  onChange={(e) =>
                    setEmpEditando({ ...empEditando, descripcion: e.target.value })
                  }
                />
              </div>

              <div className="inicio-acciones">
                <button
                  type="submit"
                  className="btn-glass-submit btn-inline"
                  disabled={guardandoEmp}
                >
                  {guardandoEmp ? "Guardando..." : "Guardar cambios"}
                </button>
                <button
                  type="button"
                  className="btn-limpiar"
                  onClick={() => setEmpEditando(null)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}

          <ul className="admin-lista">
            {empFiltrados.map((emp) => {
              const estado = emp.estado_solicitud || "pendiente";
              const rutaAsoc = rutas.find(
                (r) => Number(r.id) === Number(emp.rutaId)
              );

              return (
                <li
                  className={
                    "admin-item-card " +
                    (estado === "pendiente" ? "admin-item-pendiente" : "")
                  }
                  key={emp.id}
                >
                  <div className="admin-item-info">
                    <div className="admin-item-top">
                      <h3 className="item-api-titulo">{emp.nombre_local}</h3>
                      <span className={"badge-solicitud " + estado}>
                        {estado === "aprobado"
                          ? "Publicado"
                          : estado === "rechazado"
                          ? "Rechazado"
                          : "Pendiente de aprobación"}
                      </span>
                    </div>
                    <p className="item-api-desc">{emp.descripcion}</p>
                    <p className="item-api-meta">
                      <strong style={{ textTransform: "capitalize" }}>
                        {emp.categoria}
                      </strong>{" "}
                      · <span style={{ textTransform: "capitalize" }}>{emp.comuna}</span>{" "}
                      · {emp.telefono}
                      {rutaAsoc && " · Ruta: " + rutaAsoc.nombre}
                    </p>
                  </div>

                  <div className="admin-item-acciones">
                    {estado !== "aprobado" && (
                      <button
                        type="button"
                        className="btn-estado-sm"
                        onClick={() => cambiarSolicitudEmp(emp, "aprobado")}
                      >
                        Aprobar
                      </button>
                    )}

                    {estado !== "rechazado" && (
                      <button
                        type="button"
                        className="btn-estado-sm"
                        onClick={() => cambiarSolicitudEmp(emp, "rechazado")}
                      >
                        Rechazar
                      </button>
                    )}

                    <button
                      type="button"
                      className="btn-estado-sm"
                      onClick={() => iniciarEdicionEmp(emp)}
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      className="btn-borrar btn-borrar-sm"
                      onClick={() => eliminarEmprendimiento(emp)}
                    >
                      Eliminar
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {pestana === "usuarios" && (
        <div className="info-block">
          <div className="seccion-api-cabecera">
            <h2 className="titulo-seccion-api" style={{ marginBottom: 0 }}>
              Usuarios registrados ({usuarios.length})
            </h2>
          </div>

          <ul className="admin-lista">
            {usuarios.map((usr) => {
              const esYo =
                adminActual && Number(usr.id) === Number(adminActual.id);
              const totalVisUsr = visitas.filter(
                (v) => Number(v.usuarioId) === Number(usr.id)
              ).length;
              const totalOpUsr = opiniones.filter(
                (o) => Number(o.usuarioId) === Number(usr.id)
              ).length;
              const abiertoDetalle = usuarioDetalleId === usr.id;

              return (
                <li className="admin-item-card" key={usr.id}>
                  <div className="admin-item-info">
                    <div className="admin-usuario-fila">
                      <img
                        src={obtenerAvatarSrc(usr.nombre, usr.foto)}
                        alt={"Avatar de " + usr.nombre}
                        className="opinion-avatar"
                      />
                      <div>
                        <div className="admin-item-top">
                          <h3 className="item-api-titulo">
                            {usr.nombre}
                            {esYo && <span className="badge-yo">Tu cuenta</span>}
                          </h3>
                          <span
                            className={
                              "badge-rol " +
                              (usr.rol === "admin" ? "admin" : "usuario")
                            }
                          >
                            {usr.rol === "admin" ? "Administrador" : "Usuario"}
                          </span>
                        </div>
                        <p className="item-api-meta">
                          {usr.email} · {totalVisUsr} rutas visitadas · {totalOpUsr} opiniones
                        </p>
                      </div>
                    </div>

                    {abiertoDetalle && (
                      <div className="admin-usuario-detalle">
                        <p>
                          <strong>Descripción:</strong>{" "}
                          {usr.descripcion || "Sin descripción personal."}
                        </p>
                        <p>
                          <strong>Teléfono:</strong>{" "}
                          {usr.telefono || "No registrado"} ·{" "}
                          <strong>Comuna:</strong>{" "}
                          <span style={{ textTransform: "capitalize" }}>
                            {usr.comuna || "No registrada"}
                          </span>{" "}
                          · <strong>Registro:</strong>{" "}
                          {usr.fechaRegistro || "2026"}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="admin-item-acciones">
                    <button
                      type="button"
                      className="btn-estado-sm"
                      onClick={() =>
                        setUsuarioDetalleId(abiertoDetalle ? null : usr.id)
                      }
                    >
                      {abiertoDetalle ? "Ocultar perfil" : "Consultar perfil"}
                    </button>

                    {!esYo && (
                      <>
                        <button
                          type="button"
                          className="btn-estado-sm"
                          onClick={() => alternarRolUsuario(usr)}
                        >
                          {usr.rol === "admin" ? "Hacer usuario" : "Hacer admin"}
                        </button>

                        <button
                          type="button"
                          className="btn-borrar btn-borrar-sm"
                          onClick={() => eliminarUsuario(usr)}
                        >
                          Eliminar
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {pestana === "opiniones" && (
        <div className="info-block">
          <div className="seccion-api-cabecera">
            <div>
              <h2 className="titulo-seccion-api" style={{ marginBottom: "0.2rem" }}>
                Moderación de opiniones ({opiniones.length})
              </h2>
              <p className="texto-secundario">
                Al eliminar una opinión, el promedio de arbolitos de la ruta correspondiente se recalcula automáticamente.
              </p>
            </div>
          </div>

          {opiniones.length === 0 ? (
            <p className="texto-vacio-api" style={{ marginBottom: 0 }}>
              No hay opiniones publicadas en la plataforma por el momento.
            </p>
          ) : (
            <ul className="admin-lista">
              {opiniones.map((op) => {
                const autor = usuarios.find(
                  (u) => Number(u.id) === Number(op.usuarioId)
                );
                const rutaRel = rutas.find(
                  (r) => Number(r.id) === Number(op.rutaId)
                );

                return (
                  <li className="admin-item-card" key={op.id}>
                    <div className="admin-item-info">
                      <div className="admin-item-top">
                        <h3 className="item-api-titulo">
                          {autor ? autor.nombre : "Usuario #" + op.usuarioId}
                        </h3>
                        <ValoracionArbolitos
                          valor={op.arbolitos}
                          tamanio="sm"
                          mostrarTexto
                        />
                      </div>

                      <p className="item-api-meta" style={{ marginBottom: "0.4rem" }}>
                        Ruta:{" "}
                        {rutaRel ? (
                          <Link
                            to={"/rutas/" + rutaRel.id}
                            className="link-acento"
                          >
                            {rutaRel.nombre}
                          </Link>
                        ) : (
                          "Ruta #" + op.rutaId
                        )}{" "}
                        · Fecha: {op.fechaCreacion}
                        {autor && " · Correo: " + autor.email}
                      </p>

                      <p className="item-api-desc">"{op.comentario}"</p>
                    </div>

                    <div className="admin-item-acciones">
                      <button
                        type="button"
                        className="btn-borrar btn-borrar-sm"
                        aria-label="Eliminar opinión"
                        onClick={() => eliminarOpinion(op)}
                      >
                        Eliminar opinión
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
