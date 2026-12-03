import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Configuracion() {
  const { usuario, esAdmin, actualizarUsuarioActual, cerrarSesion } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [comuna, setComuna] = useState("");
  const [guardandoDatos, setGuardandoDatos] = useState(false);
  const [errorDatos, setErrorDatos] = useState("");
  const [mensajeDatos, setMensajeDatos] = useState("");

  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [passwordConfirmar, setPasswordConfirmar] = useState("");
  const [guardandoPass, setGuardandoPass] = useState(false);
  const [errorPass, setErrorPass] = useState("");
  const [mensajePass, setMensajePass] = useState("");

  useEffect(() => {
    if (usuario) {
      setEmail(usuario.email || "");
      setTelefono(usuario.telefono || "");
      setComuna(usuario.comuna || "");
    }
  }, [usuario]);

  async function guardarDatosCuenta(e) {
    e.preventDefault();
    setErrorDatos("");
    setMensajeDatos("");

    if (!EMAIL_REGEX.test(email.trim())) {
      setErrorDatos("Ingresa un correo electrónico válido.");
      return;
    }

    setGuardandoDatos(true);
    const res = await actualizarUsuarioActual({
      email: email.trim().toLowerCase(),
      telefono: telefono.trim(),
      comuna: comuna.trim().toLowerCase(),
    });
    setGuardandoDatos(false);

    if (!res.ok) {
      setErrorDatos(res.error);
      return;
    }

    setMensajeDatos("Los datos de tu cuenta se actualizaron correctamente.");
  }

  async function cambiarPassword(e) {
    e.preventDefault();
    setErrorPass("");
    setMensajePass("");

    if (!usuario) return;

    if (passwordActual !== usuario.password) {
      setErrorPass("La contraseña actual ingresada es incorrecta.");
      return;
    }

    if (passwordNueva.length < 6) {
      setErrorPass("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (passwordNueva === passwordActual) {
      setErrorPass("La nueva contraseña debe ser distinta a la actual.");
      return;
    }

    if (passwordNueva !== passwordConfirmar) {
      setErrorPass("La confirmación de la nueva contraseña no coincide.");
      return;
    }

    setGuardandoPass(true);
    const res = await actualizarUsuarioActual({ password: passwordNueva });
    setGuardandoPass(false);

    if (!res.ok) {
      setErrorPass(res.error);
      return;
    }

    setPasswordActual("");
    setPasswordNueva("");
    setPasswordConfirmar("");
    setMensajePass("Tu contraseña se cambió correctamente.");
  }

  function manejarCerrarSesion() {
    cerrarSesion();
    navigate("/");
  }

  if (!usuario) return null;

  return (
    <section className="config-contenedor" aria-labelledby="titulo-configuracion">
      <div className="info-block config-bloque">
        <div className="seccion-api-cabecera">
          <div>
            <h1 id="titulo-configuracion" className="titulo-principal" style={{ marginBottom: "0.25rem" }}>
              Configuración de cuenta
            </h1>
            <p className="texto-secundario">
              Administra tus credenciales privadas, información de contacto y sesión activa.
            </p>
          </div>
          <span className={"badge-rol " + (esAdmin ? "admin" : "usuario")}>
            {esAdmin ? "Rol: Administrador" : "Rol: Usuario"}
          </span>
        </div>

        <dl className="detalle-meta" style={{ marginTop: "1rem", marginBottom: 0 }}>
          <div>
            <dt>Titular de la cuenta</dt>
            <dd>{usuario.nombre}</dd>
          </div>
          <div>
            <dt>Miembro desde</dt>
            <dd>{usuario.fechaRegistro || "2026"}</dd>
          </div>
          <div>
            <dt>ID de cuenta</dt>
            <dd>#{usuario.id}</dd>
          </div>
        </dl>
      </div>

      <div className="info-block config-bloque">
        <h2 className="config-bloque-titulo">Correo electrónico y datos de contacto</h2>

        {errorDatos && (
          <p className="estado error estado-interno" role="alert">
            {errorDatos}
          </p>
        )}

        {mensajeDatos && (
          <p className="estado exito estado-interno" role="status" aria-live="polite">
            {mensajeDatos}
          </p>
        )}

        <form className="form-auth" onSubmit={guardarDatosCuenta} noValidate>
          <div>
            <label htmlFor="conf-email">Correo electrónico *</label>
            <input
              id="conf-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-grid-2">
            <div>
              <label htmlFor="conf-telefono">Número de contacto</label>
              <input
                id="conf-telefono"
                type="tel"
                autoComplete="tel"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="+56 9 1234 5678"
              />
            </div>

            <div>
              <label htmlFor="conf-comuna">Comuna de residencia</label>
              <input
                id="conf-comuna"
                type="text"
                value={comuna}
                onChange={(e) => setComuna(e.target.value)}
                placeholder="Ej. Temuco"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="btn-glass-submit btn-inline"
              disabled={guardandoDatos}
            >
              {guardandoDatos ? "Guardando..." : "Guardar datos de contacto"}
            </button>
          </div>
        </form>
      </div>

      <div className="info-block config-bloque">
        <h2 className="config-bloque-titulo">Seguridad y contraseña</h2>

        {errorPass && (
          <p className="estado error estado-interno" role="alert">
            {errorPass}
          </p>
        )}

        {mensajePass && (
          <p className="estado exito estado-interno" role="status" aria-live="polite">
            {mensajePass}
          </p>
        )}

        <form className="form-auth" onSubmit={cambiarPassword} noValidate>
          <div>
            <label htmlFor="conf-pass-actual">Contraseña actual *</label>
            <input
              id="conf-pass-actual"
              type="password"
              autoComplete="current-password"
              value={passwordActual}
              onChange={(e) => setPasswordActual(e.target.value)}
              required
            />
          </div>

          <div className="form-grid-2">
            <div>
              <label htmlFor="conf-pass-nueva">Nueva contraseña *</label>
              <input
                id="conf-pass-nueva"
                type="password"
                autoComplete="new-password"
                value={passwordNueva}
                onChange={(e) => setPasswordNueva(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                required
              />
            </div>

            <div>
              <label htmlFor="conf-pass-conf">Confirmar nueva contraseña *</label>
              <input
                id="conf-pass-conf"
                type="password"
                autoComplete="new-password"
                value={passwordConfirmar}
                onChange={(e) => setPasswordConfirmar(e.target.value)}
                placeholder="Repite la nueva contraseña"
                required
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="btn-glass-submit btn-inline"
              disabled={guardandoPass}
            >
              {guardandoPass ? "Actualizando..." : "Cambiar contraseña"}
            </button>
          </div>
        </form>
      </div>

      <div className="info-block config-bloque config-peligro">
        <div className="seccion-api-cabecera" style={{ marginBottom: 0 }}>
          <div>
            <h2 className="config-bloque-titulo" style={{ marginBottom: "0.25rem" }}>
              Sesión activa
            </h2>
            <p className="texto-secundario">
              Cierra tu sesión en este dispositivo cuando termines de usar la plataforma.
            </p>
          </div>
          <button
            type="button"
            className="btn-borrar"
            onClick={manejarCerrarSesion}
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </section>
  );
}
