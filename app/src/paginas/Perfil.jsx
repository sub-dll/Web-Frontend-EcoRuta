import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router";
import { API_URL } from "../api.js";
import {
  useAuth,
  obtenerAvatarSrc,
  redimensionarImagenArchivo,
} from "../context/AuthContext.jsx";
import ValoracionArbolitos from "../components/ValoracionArbolitos.jsx";

export default function Perfil() {
  const { usuario, esAdmin, actualizarUsuarioActual } = useAuth();
  const [apartado, setApartado] = useState("perfil");

  const [nombre, setNombre] = useState("");
  const [foto, setFoto] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [procesandoFoto, setProcesandoFoto] = useState(false);
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);
  const [errorPerfil, setErrorPerfil] = useState("");
  const [mensajePerfil, setMensajePerfil] = useState("");

  const [visitas, setVisitas] = useState([]);
  const [rutasMapa, setRutasMapa] = useState({});
  const [opinionesUsuario, setOpinionesUsuario] = useState({});
  const [cargandoRutas, setCargandoRutas] = useState(true);
  const [errorRutas, setErrorRutas] = useState("");

  useEffect(() => {
    if (usuario) {
      setNombre(usuario.nombre || "");
      setFoto(usuario.foto || "");
      setDescripcion(usuario.descripcion || "");
    }
  }, [usuario]);

  const cargarHistorial = useCallback(async () => {
    if (!usuario) return;
    setCargandoRutas(true);
    setErrorRutas("");

    try {
      const [resVisitas, resRutas, resOpiniones] = await Promise.all([
        fetch(API_URL + "/visitas?usuarioId=" + usuario.id),
        fetch(API_URL + "/rutas"),
        fetch(API_URL + "/opiniones?usuarioId=" + usuario.id),
      ]);

      if (!resVisitas.ok || !resRutas.ok) {
        throw new Error("Error al cargar historial");
      }

      const listaVisitas = await resVisitas.json();
      const listaRutas = await resRutas.json();
      const listaOpiniones = resOpiniones.ok ? await resOpiniones.json() : [];

      const mapaRutas = {};
      if (Array.isArray(listaRutas)) {
        listaRutas.forEach((r) => {
          mapaRutas[String(r.id)] = r;
        });
      }

      const mapaOp = {};
      if (Array.isArray(listaOpiniones)) {
        listaOpiniones.forEach((op) => {
          if (Number(op.usuarioId) === Number(usuario.id)) {
            mapaOp[String(op.rutaId)] = op;
          }
        });
      }

      const vistasPorRuta = new Map();
      if (Array.isArray(listaVisitas)) {
        listaVisitas.forEach((v) => {
          if (Number(v.usuarioId) === Number(usuario.id)) {
            vistasPorRuta.set(String(v.rutaId), v);
          }
        });
      }

      const ordenadas = Array.from(vistasPorRuta.values()).sort((a, b) =>
        String(b.fechaVisita || "").localeCompare(String(a.fechaVisita || ""))
      );

      setVisitas(ordenadas);
      setRutasMapa(mapaRutas);
      setOpinionesUsuario(mapaOp);
    } catch {
      setErrorRutas(
        "No se pudo cargar tu historial de rutas visitadas. ¿Está corriendo la API?"
      );
    } finally {
      setCargandoRutas(false);
    }
  }, [usuario]);

  useEffect(() => {
    cargarHistorial();
  }, [cargarHistorial]);

  async function manejarArchivoFoto(e) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    setErrorPerfil("");
    setMensajePerfil("");
    setProcesandoFoto(true);

    try {
      const dataUrl = await redimensionarImagenArchivo(archivo, 260);
      setFoto(dataUrl);
      setMensajePerfil(
        "Fotografía cargada en vista previa. Presiona «Guardar cambios del perfil» para aplicarla."
      );
    } catch (err) {
      setErrorPerfil(err.message || "No se pudo procesar la imagen.");
    } finally {
      setProcesandoFoto(false);
      e.target.value = "";
    }
  }

  async function guardarPerfil(e) {
    e.preventDefault();
    setErrorPerfil("");
    setMensajePerfil("");

    if (nombre.trim().length < 3) {
      setErrorPerfil("El nombre debe tener al menos 3 caracteres.");
      return;
    }

    setGuardandoPerfil(true);
    const res = await actualizarUsuarioActual({
      nombre: nombre.trim(),
      foto: foto.trim(),
      descripcion: descripcion.trim(),
    });
    setGuardandoPerfil(false);

    if (!res.ok) {
      setErrorPerfil(res.error);
      return;
    }

    setMensajePerfil("Tu perfil se actualizó correctamente.");
  }

  if (!usuario) return null;

  const avatarPreview = obtenerAvatarSrc(nombre || usuario.nombre, foto);

  return (
    <section className="perfil-layout" aria-labelledby="titulo-perfil-usuario">
      <aside className="info-block perfil-sidebar" aria-label="Navegación del perfil">
        <div className="perfil-sidebar-cabecera">
          <img
            src={obtenerAvatarSrc(usuario.nombre, usuario.foto)}
            alt={"Fotografía de perfil de " + usuario.nombre}
            className="perfil-sidebar-avatar"
          />
          <h1 id="titulo-perfil-usuario" className="perfil-sidebar-nombre">
            {usuario.nombre}
          </h1>
          <p className="perfil-sidebar-email">{usuario.email}</p>
          <span className={"badge-rol " + (esAdmin ? "admin" : "usuario")}>
            {esAdmin ? "Administrador" : "Explorador EcoRuta"}
          </span>
        </div>

        <nav className="perfil-sidebar-nav" aria-label="Apartados del perfil">
          <button
            type="button"
            className={"perfil-nav-btn " + (apartado === "perfil" ? "activo" : "")}
            aria-current={apartado === "perfil" ? "page" : undefined}
            onClick={() => setApartado("perfil")}
          >
            <span>Perfil</span>
          </button>

          <button
            type="button"
            className={"perfil-nav-btn " + (apartado === "rutas" ? "activo" : "")}
            aria-current={apartado === "rutas" ? "page" : undefined}
            onClick={() => setApartado("rutas")}
          >
            <span>Rutas</span>
            <span className="contador-pill">{visitas.length}</span>
          </button>
        </nav>

        <div className="perfil-sidebar-pie">
          <Link to="/configuracion" className="btn-limpiar" style={{ display: "block", textAlign: "center" }}>
            Configuración de cuenta
          </Link>
        </div>
      </aside>

      <div className="perfil-contenido">
        {apartado === "perfil" && (
          <div className="info-block">
            <h2 className="titulo-seccion-api">Información personal</h2>
            <p className="texto-secundario" style={{ marginBottom: "1.25rem" }}>
              Personaliza cómo te ven otros miembros de la comunidad EcoRuta en tus opiniones y valoraciones.
            </p>

            {errorPerfil && (
              <p className="estado error estado-interno" role="alert">
                {errorPerfil}
              </p>
            )}

            {mensajePerfil && (
              <p className="estado exito estado-interno" role="status" aria-live="polite">
                {mensajePerfil}
              </p>
            )}

            <form className="form-auth" onSubmit={guardarPerfil} noValidate>
              <div className="perfil-foto-editor">
                <img
                  src={avatarPreview}
                  alt={"Vista previa de perfil de " + (nombre || usuario.nombre)}
                  className="perfil-foto-preview"
                />

                <div className="perfil-foto-controles">
                  <label htmlFor="perfil-foto-archivo" className="btn-secundario-inicio" style={{ cursor: "pointer", display: "inline-block" }}>
                    {procesandoFoto ? "Procesando imagen..." : "Subir fotografía desde el equipo"}
                  </label>
                  <input
                    id="perfil-foto-archivo"
                    type="file"
                    accept="image/*"
                    className="visually-hidden"
                    onChange={manejarArchivoFoto}
                    disabled={procesandoFoto}
                  />

                  <div style={{ marginTop: "0.75rem" }}>
                    <label htmlFor="perfil-foto-url">O pega una URL de fotografía</label>
                    <input
                      id="perfil-foto-url"
                      type="url"
                      value={foto.startsWith("data:") ? "" : foto}
                      onChange={(e) => setFoto(e.target.value)}
                      placeholder="https://ejemplo.com/mi-foto.jpg"
                    />
                  </div>

                  {foto && (
                    <button
                      type="button"
                      className="btn-limpiar"
                      style={{ marginTop: "0.5rem" }}
                      onClick={() => setFoto("")}
                    >
                      Usar avatar con iniciales
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="perfil-nombre">Nombre visible *</label>
                <input
                  id="perfil-nombre"
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Tu nombre completo"
                  required
                />
              </div>

              <div>
                <label htmlFor="perfil-descripcion">Descripción personal</label>
                <textarea
                  id="perfil-descripcion"
                  rows="4"
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Cuéntanos qué tipo de senderos disfrutas recorrer en La Araucanía..."
                />
              </div>

              <div>
                <button
                  type="submit"
                  className="btn-glass-submit btn-inline"
                  disabled={guardandoPerfil || procesandoFoto}
                >
                  {guardandoPerfil ? "Guardando..." : "Guardar cambios del perfil"}
                </button>
              </div>
            </form>
          </div>
        )}

        {apartado === "rutas" && (
          <div className="info-block">
            <div className="seccion-api-cabecera">
              <div>
                <h2 className="titulo-seccion-api" style={{ marginBottom: "0.2rem" }}>
                  Mis rutas visitadas
                </h2>
                <p className="texto-secundario">
                  Historial de senderos que has recorrido y registrado con su fecha correspondiente.
                </p>
              </div>
              <span className="contador-pill">
                {visitas.length} {visitas.length === 1 ? "ruta" : "rutas"}
              </span>
            </div>

            {cargandoRutas && (
              <p className="estado estado-interno" role="status">
                Cargando historial de rutas...
              </p>
            )}

            {!cargandoRutas && errorRutas && (
              <p className="estado error estado-interno" role="alert">
                {errorRutas}
              </p>
            )}

            {!cargandoRutas && !errorRutas && visitas.length === 0 && (
              <div className="estado estado-interno" role="status">
                <p style={{ marginBottom: "1rem" }}>
                  Aún no has marcado ninguna ruta como visitada.
                </p>
                <Link to="/rutas" className="btn-whatsapp btn-inline">
                  Explorar catálogo de rutas
                </Link>
              </div>
            )}

            {!cargandoRutas && !errorRutas && visitas.length > 0 && (
              <ul className="historial-grid">
                {visitas.map((visita) => {
                  const rutaInfo = rutasMapa[String(visita.rutaId)];
                  const miOp = opinionesUsuario[String(visita.rutaId)];

                  if (!rutaInfo) {
                    return (
                      <li className="historial-card" key={visita.id}>
                        <div className="historial-body">
                          <h3>Ruta #{visita.rutaId}</h3>
                          <p className="historial-meta">
                            Visitada el {visita.fechaVisita}
                          </p>
                        </div>
                      </li>
                    );
                  }

                  return (
                    <li className="historial-card" key={visita.id}>
                      <img
                        src={rutaInfo.imagen}
                        alt={rutaInfo.alt}
                        className="historial-img"
                      />
                      <div className="historial-body">
                        <div className="historial-top">
                          <h3 className="item-api-titulo">{rutaInfo.nombre}</h3>
                          <span className="badge-estado abierta">
                            Visitada el {visita.fechaVisita}
                          </span>
                        </div>

                        <p className="historial-meta">
                          {rutaInfo.ubicacion} · {rutaInfo.distanciaKm} km · Dificultad{" "}
                          <span style={{ textTransform: "capitalize" }}>
                            {rutaInfo.dificultad}
                          </span>
                        </p>

                        {miOp ? (
                          <div className="historial-opinion-resumen">
                            <ValoracionArbolitos
                              valor={miOp.arbolitos}
                              tamanio="sm"
                              mostrarTexto
                            />
                            <p className="historial-opinion-texto">
                              "{miOp.comentario}"
                            </p>
                          </div>
                        ) : (
                          <p className="texto-secundario" style={{ fontSize: "0.88rem" }}>
                            Todavía no has dejado tu opinión con arbolitos en esta ruta.
                          </p>
                        )}

                        <div className="inicio-acciones" style={{ marginTop: "auto" }}>
                          <Link
                            to={"/rutas/" + rutaInfo.id}
                            className="btn-secundario-inicio"
                          >
                            {miOp ? "Ver ruta o editar opinión" : "Ver ruta y opinar"}
                          </Link>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
