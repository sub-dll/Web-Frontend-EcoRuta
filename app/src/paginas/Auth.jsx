import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Auth({ modo = "login" }) {
  const {
    usuario,
    iniciarSesion,
    registrarUsuario,
    solicitarRecuperacion,
    restablecerPassword,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();
  const destino = location.state?.from || "/";

  // Campos compartidos y por modo
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [comuna, setComuna] = useState("");
  const [password, setPassword] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");

  // Flujo recuperación de contraseña
  const [pasoRecuperacion, setPasoRecuperacion] = useState(1);
  const [codigoGenerado, setCodigoGenerado] = useState("");
  const [codigoIngresado, setCodigoIngresado] = useState("");
  const [idRecuperacion, setIdRecuperacion] = useState(null);

  // Estados de interfaz
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    setError("");
    setMensaje("");
    setPassword("");
    setConfirmarPassword("");
    setPasoRecuperacion(1);
    setCodigoGenerado("");
    setCodigoIngresado("");
    setIdRecuperacion(null);
  }, [modo]);

  useEffect(() => {
    if (usuario && (modo === "login" || modo === "registro")) {
      navigate(destino, { replace: true });
    }
  }, [usuario, modo, navigate, destino]);

  async function manejarLogin(e) {
    e.preventDefault();
    setError("");
    setMensaje("");

    if (!EMAIL_REGEX.test(email.trim())) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }
    if (!password) {
      setError("Ingresa tu contraseña.");
      return;
    }

    setEnviando(true);
    const res = await iniciarSesion(email, password);
    setEnviando(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    navigate(destino, { replace: true });
  }

  async function manejarRegistro(e) {
    e.preventDefault();
    setError("");
    setMensaje("");

    if (nombre.trim().length < 3) {
      setError("Ingresa tu nombre completo (mínimo 3 caracteres).");
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (password !== confirmarPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setEnviando(true);
    const res = await registrarUsuario({
      nombre,
      email,
      password,
      telefono,
      comuna,
    });
    setEnviando(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    navigate("/perfil", { replace: true });
  }

  async function manejarSolicitudRecuperacion(e) {
    e.preventDefault();
    setError("");
    setMensaje("");

    if (!EMAIL_REGEX.test(email.trim())) {
      setError("Ingresa el correo electrónico registrado en tu cuenta.");
      return;
    }

    setEnviando(true);
    const res = await solicitarRecuperacion(email);
    setEnviando(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setIdRecuperacion(res.usuarioId);
    setCodigoGenerado(res.codigo);
    setPasoRecuperacion(2);
    setMensaje(
      `Cuenta verificada. Como este entorno local no dispone de servidor de correo (SMTP), usa este código temporal de verificación: ${res.codigo}`
    );
  }

  async function manejarCambioPasswordRecuperacion(e) {
    e.preventDefault();
    setError("");
    setMensaje("");

    if (codigoIngresado.trim() !== codigoGenerado) {
      setError("El código de verificación no coincide.");
      return;
    }
    if (password.length < 6) {
      setError("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (password !== confirmarPassword) {
      setError("Las contraseñas nuevas no coinciden.");
      return;
    }

    setEnviando(true);
    const res = await restablecerPassword(idRecuperacion, password);
    setEnviando(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setPasoRecuperacion(3);
    setPassword("");
    setConfirmarPassword("");
    setMensaje("Tu contraseña se actualizó correctamente. Ya puedes iniciar sesión.");
  }

  const titulos = {
    login: "Iniciar sesión",
    registro: "Crear cuenta",
    recuperar: "Recuperar contraseña",
  };

  return (
    <section className="auth-wrapper" aria-labelledby="titulo-auth">
      <div className="info-block auth-card">
        <div className="auth-tabs" role="tablist" aria-label="Opciones de acceso">
          <Link
            to="/login"
            className={`auth-tab ${modo === "login" ? "activo" : ""}`}
            role="tab"
            aria-selected={modo === "login"}
          >
            Iniciar sesión
          </Link>
          <Link
            to="/registro"
            className={`auth-tab ${modo === "registro" ? "activo" : ""}`}
            role="tab"
            aria-selected={modo === "registro"}
          >
            Registrarse
          </Link>
        </div>

        <h1 id="titulo-auth" className="titulo-principal auth-titulo">
          {titulos[modo]}
        </h1>

        {error && (
          <p className="estado error estado-interno" role="alert">
            {error}
          </p>
        )}

        {mensaje && (
          <p className="estado exito estado-interno" role="status" aria-live="polite">
            {mensaje}
          </p>
        )}

        {modo === "login" && (
          <form className="form-auth" onSubmit={manejarLogin} noValidate>
            <div>
              <label htmlFor="login-email">Correo electrónico</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.cl"
                required
              />
            </div>

            <div>
              <label htmlFor="login-password">Contraseña</label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa tu contraseña"
                required
              />
            </div>

            <div className="auth-link-fila">
              <Link to="/recuperar" className="link-acento">
                Olvidé mi contraseña
              </Link>
            </div>

            <button type="submit" className="btn-glass-submit" disabled={enviando}>
              {enviando ? "Ingresando..." : "Iniciar sesión"}
            </button>

            <p className="auth-pie">
              ¿Aún no tienes cuenta?{" "}
              <Link to="/registro" className="link-acento">
                Regístrate aquí
              </Link>
            </p>
          </form>
        )}

        {modo === "registro" && (
          <form className="form-auth" onSubmit={manejarRegistro} noValidate>
            <div>
              <label htmlFor="reg-nombre">Nombre completo *</label>
              <input
                id="reg-nombre"
                type="text"
                autoComplete="name"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. María Soto"
                required
              />
            </div>

            <div>
              <label htmlFor="reg-email">Correo electrónico *</label>
              <input
                id="reg-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.cl"
                required
              />
            </div>

            <div className="form-grid-2">
              <div>
                <label htmlFor="reg-telefono">Teléfono (opcional)</label>
                <input
                  id="reg-telefono"
                  type="tel"
                  autoComplete="tel"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="+56 9 1234 5678"
                />
              </div>

              <div>
                <label htmlFor="reg-comuna">Comuna (opcional)</label>
                <input
                  id="reg-comuna"
                  type="text"
                  value={comuna}
                  onChange={(e) => setComuna(e.target.value)}
                  placeholder="Ej. Temuco"
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div>
                <label htmlFor="reg-password">Contraseña *</label>
                <input
                  id="reg-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  required
                />
              </div>

              <div>
                <label htmlFor="reg-confirmar">Confirmar contraseña *</label>
                <input
                  id="reg-confirmar"
                  type="password"
                  autoComplete="new-password"
                  value={confirmarPassword}
                  onChange={(e) => setConfirmarPassword(e.target.value)}
                  placeholder="Repite tu contraseña"
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-glass-submit" disabled={enviando}>
              {enviando ? "Creando cuenta..." : "Crear cuenta"}
            </button>

            <p className="auth-pie">
              ¿Ya tienes una cuenta?{" "}
              <Link to="/login" className="link-acento">
                Inicia sesión
              </Link>
            </p>
          </form>
        )}

        {modo === "recuperar" && (
          <div className="form-auth">
            {pasoRecuperacion === 1 && (
              <form className="form-auth" onSubmit={manejarSolicitudRecuperacion} noValidate>
                <p className="texto-secundario">
                  Ingresa el correo asociado a tu cuenta para verificar tu identidad y generar un código de restablecimiento.
                </p>

                <div>
                  <label htmlFor="rec-email">Correo electrónico registrado</label>
                  <input
                    id="rec-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@correo.cl"
                    required
                  />
                </div>

                <button type="submit" className="btn-glass-submit" disabled={enviando}>
                  {enviando ? "Verificando..." : "Continuar"}
                </button>
              </form>
            )}

            {pasoRecuperacion === 2 && (
              <form className="form-auth" onSubmit={manejarCambioPasswordRecuperacion} noValidate>
                <div>
                  <label htmlFor="rec-codigo">Código de verificación</label>
                  <input
                    id="rec-codigo"
                    type="text"
                    inputMode="numeric"
                    value={codigoIngresado}
                    onChange={(e) => setCodigoIngresado(e.target.value)}
                    placeholder="Ingresa el código de 6 dígitos"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="rec-pass">Nueva contraseña</label>
                  <input
                    id="rec-pass"
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="rec-pass-conf">Confirmar nueva contraseña</label>
                  <input
                    id="rec-pass-conf"
                    type="password"
                    autoComplete="new-password"
                    value={confirmarPassword}
                    onChange={(e) => setConfirmarPassword(e.target.value)}
                    placeholder="Repite tu nueva contraseña"
                    required
                  />
                </div>

                <button type="submit" className="btn-glass-submit" disabled={enviando}>
                  {enviando ? "Actualizando..." : "Guardar nueva contraseña"}
                </button>
              </form>
            )}

            {pasoRecuperacion === 3 && (
              <div style={{ textAlign: "center" }}>
                <Link to="/login" className="btn-whatsapp btn-inline">
                  Ir a iniciar sesión
                </Link>
              </div>
            )}

            <p className="auth-pie">
              <Link to="/login" className="link-acento">
                ← Volver a iniciar sesión
              </Link>
            </p>
          </div>
        )}
      </div>
    </section>
  );
}