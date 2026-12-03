import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router";
import { API_URL } from "../api.js";
import { useAuth, obtenerAvatarSrc, hoyISO } from "../context/AuthContext.jsx";
import ValoracionArbolitos from "./ValoracionArbolitos.jsx";

export default function SeccionVisitasOpiniones({ ruta }) {
  const { usuario } = useAuth();

  const [opiniones, setOpiniones] = useState([]);
  const [usuariosMapa, setUsuariosMapa] = useState({});
  const [miVisita, setMiVisita] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");

  const [modalVisitaAbierto, setModalVisitaAbierto] = useState(false);
  const [fechaVisita, setFechaVisita] = useState(hoyISO());
  const [guardandoVisita, setGuardandoVisita] = useState(false);

  const [mostrarFormOpinion, setMostrarFormOpinion] = useState(false);
  const [arbolitos, setArbolitos] = useState(5);
  const [comentario, setComentario] = useState("");
  const [guardandoOpinion, setGuardandoOpinion] = useState(false);

  const [errorAccion, setErrorAccion] = useState("");
  const [mensaje, setMensaje] = useState("");

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setErrorCarga("");

    try {
      const peticiones = [
        fetch(API_URL + "/opiniones?rutaId=" + ruta.id),
        fetch(API_URL + "/usuarios"),
      ];

      if (usuario) {
        peticiones.push(
          fetch(API_URL + "/visitas?usuarioId=" + usuario.id + "&rutaId=" + ruta.id)
        );
      }

      const respuestas = await Promise.all(peticiones);
      if (!respuestas[0].ok || !respuestas[1].ok) {
        throw new Error("Error al consultar opiniones");
      }

      const listaOpiniones = await respuestas[0].json();
      const listaUsuarios = await respuestas[1].json();

      const mapa = {};
      if (Array.isArray(listaUsuarios)) {
        listaUsuarios.forEach((u) => {
          mapa[String(u.id)] = u;
        });
      }

      setOpiniones(Array.isArray(listaOpiniones) ? listaOpiniones : []);
      setUsuariosMapa(mapa);

      if (usuario && respuestas[2] && respuestas[2].ok) {
        const visitasUsuario = await respuestas[2].json();
        const encontrada = Array.isArray(visitasUsuario)
          ? visitasUsuario.find(
              (v) =>
                Number(v.usuarioId) === Number(usuario.id) &&
                Number(v.rutaId) === Number(ruta.id)
            )
          : null;
        setMiVisita(encontrada || null);
      } else {
        setMiVisita(null);
      }
    } catch {
      setErrorCarga(
        "No se pudieron cargar las opiniones y visitas de esta ruta. ¿Está corriendo la API?"
      );
    } finally {
      setCargando(false);
    }
  }, [ruta.id, usuario]);

  useEffect(() => {
    setMostrarFormOpinion(false);
    setErrorAccion("");
    setMensaje("");
    setFechaVisita(hoyISO());
    cargarDatos();
  }, [cargarDatos]);

  useEffect(() => {
    if (!modalVisitaAbierto) return;

    function manejarEscape(e) {
      if (e.key === "Escape") {
        setModalVisitaAbierto(false);
      }
    }

    document.addEventListener("keydown", manejarEscape);
    return () => document.removeEventListener("keydown", manejarEscape);
  }, [modalVisitaAbierto]);

  const miOpinion = usuario
    ? opiniones.find((op) => Number(op.usuarioId) === Number(usuario.id))
    : null;

  function abrirFormularioOpinion() {
    setErrorAccion("");
    setMensaje("");
    if (miOpinion) {
      setArbolitos(Number(miOpinion.arbolitos) || 5);
      setComentario(miOpinion.comentario || "");
    } else {
      setArbolitos(5);
      setComentario("");
    }
    setMostrarFormOpinion(true);
  }

  async function confirmarVisita(e) {
    e.preventDefault();
    if (!usuario) return;

    setErrorAccion("");
    setMensaje("");

    if (!fechaVisita) {
      setErrorAccion("Selecciona la fecha en que realizaste la visita.");
      return;
    }

    setGuardandoVisita(true);

    try {
      const resCheck = await fetch(
        API_URL + "/visitas?usuarioId=" + usuario.id + "&rutaId=" + ruta.id
      );
      if (resCheck.ok) {
        const existentes = await resCheck.json();
        const yaRegistrada = Array.isArray(existentes)
          ? existentes.find(
              (v) =>
                Number(v.usuarioId) === Number(usuario.id) &&
                Number(v.rutaId) === Number(ruta.id)
            )
          : null;

        if (yaRegistrada) {
          setMiVisita(yaRegistrada);
          setModalVisitaAbierto(false);
          setMensaje("Esta ruta ya estaba registrada en tu historial.");
          abrirFormularioOpinion();
          return;
        }
      }

      const respuesta = await fetch(API_URL + "/visitas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuarioId: Number(usuario.id),
          rutaId: Number(ruta.id),
          fechaVisita,
        }),
      });

      if (!respuesta.ok) {
        throw new Error("La API respondió " + respuesta.status);
      }

      const creada = await respuesta.json();
      setMiVisita(creada);
      setModalVisitaAbierto(false);
      setMensaje(
        "¡Ruta agregada a tu perfil (visita del " +
          creada.fechaVisita +
          ")! Ahora puedes compartir tu valoración con arbolitos."
      );
      abrirFormularioOpinion();
    } catch {
      setErrorAccion("No se pudo registrar la visita. ¿Está corriendo la API?");
    } finally {
      setGuardandoVisita(false);
    }
  }

  async function guardarOpinion(e) {
    e.preventDefault();
    if (!usuario) return;

    setErrorAccion("");
    setMensaje("");

    if (arbolitos < 1 || arbolitos > 5) {
      setErrorAccion("Selecciona una valoración entre 1 y 5 arbolitos.");
      return;
    }

    if (comentario.trim().length < 8) {
      setErrorAccion("Escribe una breve opinión de al menos 8 caracteres.");
      return;
    }

    setGuardandoOpinion(true);

    try {
      if (miOpinion) {
        const respuesta = await fetch(API_URL + "/opiniones/" + miOpinion.id, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            arbolitos: Number(arbolitos),
            comentario: comentario.trim(),
            fechaEdicion: hoyISO(),
          }),
        });

        if (!respuesta.ok) {
          throw new Error("La API respondió " + respuesta.status);
        }

        const actualizada = await respuesta.json();
        setOpiniones((prev) =>
          prev.map((op) => (op.id === miOpinion.id ? { ...op, ...actualizada } : op))
        );
        setMostrarFormOpinion(false);
        setMensaje("Tu opinión y valoración se actualizaron correctamente.");
      } else {
        const respuesta = await fetch(API_URL + "/opiniones", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            usuarioId: Number(usuario.id),
            rutaId: Number(ruta.id),
            arbolitos: Number(arbolitos),
            comentario: comentario.trim(),
            fechaCreacion: hoyISO(),
            fechaEdicion: null,
          }),
        });

        if (!respuesta.ok) {
          throw new Error("La API respondió " + respuesta.status);
        }

        const creada = await respuesta.json();
        setOpiniones((prev) => [creada, ...prev]);
        setUsuariosMapa((prev) => ({ ...prev, [String(usuario.id)]: usuario }));
        setMostrarFormOpinion(false);
        setMensaje("¡Gracias! Tu opinión se publicó y el promedio fue actualizado.");
      }
    } catch {
      setErrorAccion("No se pudo guardar tu opinión. ¿Está corriendo la API?");
    } finally {
      setGuardandoOpinion(false);
    }
  }

  const totalOpiniones = opiniones.length;
  const promedio =
    totalOpiniones > 0
      ? opiniones.reduce((acc, op) => acc + Number(op.arbolitos || 0), 0) /
        totalOpiniones
      : 0;

  const distribucion = [5, 4, 3, 2, 1].map((nivel) => {
    const cantidad = opiniones.filter(
      (op) => Number(op.arbolitos) === nivel
    ).length;
    const porcentaje =
      totalOpiniones > 0 ? Math.round((cantidad / totalOpiniones) * 100) : 0;
    return { nivel, cantidad, porcentaje };
  });

  if (cargando) {
    return (
      <p className="estado" role="status">
        Cargando visitas y opiniones de la ruta...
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
    <section
      className="seccion-api seccion-opiniones"
      aria-labelledby="titulo-visitas-opiniones"
    >
      <div className="visita-cabecera">
        <div>
          <h2
            id="titulo-visitas-opiniones"
            className="titulo-seccion-api"
            style={{ marginBottom: "0.25rem" }}
          >
            Visitas y opiniones de la comunidad
          </h2>
          <p className="texto-secundario">
            Registra tu recorrido y valora esta ruta con arbolitos ecológicos.
          </p>
        </div>

        <div className="visita-acciones">
          {!usuario ? (
            <Link to="/login" className="btn-secundario-inicio">
              Inicia sesión para marcar como visitada
            </Link>
          ) : !miVisita ? (
            <button
              type="button"
              className="btn-whatsapp btn-inline btn-visitada"
              onClick={() => {
                setErrorAccion("");
                setMensaje("");
                setFechaVisita(hoyISO());
                setModalVisitaAbierto(true);
              }}
            >
              Marcar como visitada
            </button>
          ) : (
            <>
              <span className="badge-estado abierta">
                Visitada el {miVisita.fechaVisita}
              </span>
              <button
                type="button"
                className="btn-secundario-inicio"
                onClick={abrirFormularioOpinion}
              >
                {miOpinion ? "Editar mi opinión" : "Dejar mi opinión"}
              </button>
            </>
          )}
        </div>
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

      <div className="resumen-valoraciones">
        <div className="resumen-promedio-caja">
          <p className="promedio-numero">
            {totalOpiniones > 0 ? promedio.toFixed(1) : "—"}
          </p>
          <ValoracionArbolitos valor={promedio} tamanio="md" />
          <p className="promedio-total">
            {totalOpiniones === 0
              ? "Sin opiniones aún"
              : totalOpiniones + " " + (totalOpiniones === 1 ? "opinión" : "opiniones")}
          </p>
        </div>

        <div className="distribucion-lista" aria-label="Distribución de valoraciones">
          {distribucion.map((fila) => (
            <div className="distribucion-fila" key={fila.nivel}>
              <span className="distribucion-etiqueta">
                {fila.nivel} {fila.nivel === 1 ? "arbolito" : "arbolitos"}
              </span>
              <div className="distribucion-barra-fondo" aria-hidden="true">
                <div
                  className="distribucion-barra-relleno"
                  style={{ width: fila.porcentaje + "%" }}
                />
              </div>
              <span className="distribucion-conteo">{fila.cantidad}</span>
            </div>
          ))}
        </div>
      </div>

      {usuario && mostrarFormOpinion && (
        <form className="form-api form-opinion-caja" onSubmit={guardarOpinion} noValidate>
          <h3 className="form-api-titulo">
            {miOpinion
              ? "Editar tu valoración y opinión"
              : "¿Qué te pareció esta ruta?"}
          </h3>

          <div>
            <span className="label-bloque">Tu valoración con arbolitos</span>
            <ValoracionArbolitos
              valor={arbolitos}
              interactivo
              onChange={setArbolitos}
              tamanio="lg"
              etiqueta="Selecciona de 1 a 5 arbolitos para esta ruta"
            />
          </div>

          <div>
            <label htmlFor="comentario-ruta">Tu experiencia en el sendero</label>
            <textarea
              id="comentario-ruta"
              rows="3"
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder="Comparte estado del sendero, vistas o consejos útiles para otros visitantes..."
              required
            />
          </div>

          <div className="inicio-acciones">
            <button
              type="submit"
              className="btn-glass-submit btn-inline"
              disabled={guardandoOpinion}
            >
              {guardandoOpinion
                ? "Guardando..."
                : miOpinion
                ? "Guardar cambios"
                : "Publicar opinión"}
            </button>

            <button
              type="button"
              className="btn-limpiar"
              onClick={() => setMostrarFormOpinion(false)}
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {totalOpiniones === 0 ? (
        <p className="texto-vacio-api" style={{ marginTop: "1rem", marginBottom: 0 }}>
          Todavía no hay opiniones para esta ruta.{" "}
          {usuario
            ? miVisita
              ? "Anímate a dejar la primera valoración."
              : "Márcala como visitada para ser la primera persona en opinar."
            : "Inicia sesión para registrar tu visita y opinar."}
        </p>
      ) : (
        <ul className="lista-opiniones">
          {opiniones.map((op) => {
            const autor = usuariosMapa[String(op.usuarioId)];
            const nombreAutor = autor?.nombre || "Usuario de EcoRuta";
            const fotoAutor = obtenerAvatarSrc(nombreAutor, autor?.foto);
            const esMia = usuario && Number(op.usuarioId) === Number(usuario.id);

            return (
              <li className="opinion-card" key={op.id}>
                <div className="opinion-cabecera">
                  <div className="opinion-autor">
                    <img
                      src={fotoAutor}
                      alt={"Foto de perfil de " + nombreAutor}
                      className="opinion-avatar"
                    />
                    <div>
                      <p className="opinion-nombre">
                        {nombreAutor}
                        {esMia && <span className="badge-yo">Tú</span>}
                      </p>
                      <p className="opinion-fecha">
                        Publicado el {op.fechaCreacion}
                        {op.fechaEdicion && (
                          <span className="opinion-editado">
                            {" "}
                            · Editado el {op.fechaEdicion}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <ValoracionArbolitos
                    valor={op.arbolitos}
                    tamanio="sm"
                    mostrarTexto
                  />
                </div>

                <p className="opinion-comentario">{op.comentario}</p>
              </li>
            );
          })}
        </ul>
      )}

      {modalVisitaAbierto && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-modal-visita"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalVisitaAbierto(false);
          }}
        >
          <div className="info-block modal-card">
            <h3 id="titulo-modal-visita" className="modal-titulo">
              Confirmar ruta visitada
            </h3>
            <p className="texto-secundario" style={{ marginBottom: "1rem" }}>
              ¿Realmente visitaste <strong>{ruta.nombre}</strong>? Al confirmar,
              se agregará a la sección «Rutas» de tu perfil con la fecha de tu
              recorrido y podrás dejar tu valoración con arbolitos.
            </p>

            <form className="form-auth" onSubmit={confirmarVisita}>
              <div>
                <label htmlFor="fecha-visita-input">Fecha de tu visita</label>
                <input
                  id="fecha-visita-input"
                  type="date"
                  value={fechaVisita}
                  max={hoyISO()}
                  onChange={(e) => setFechaVisita(e.target.value)}
                  required
                />
              </div>

              <div className="modal-acciones">
                <button
                  type="submit"
                  className="btn-glass-submit btn-inline"
                  disabled={guardandoVisita}
                >
                  {guardandoVisita ? "Registrando..." : "Sí, visité esta ruta"}
                </button>
                <button
                  type="button"
                  className="btn-limpiar"
                  onClick={() => setModalVisitaAbierto(false)}
                  disabled={guardandoVisita}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
