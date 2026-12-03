import { useState, useEffect, useRef } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { useAuth, obtenerAvatarSrc } from "../context/AuthContext.jsx";

export default function Encabezado() {
  const { usuario, esAdmin, cerrarSesion } = useAuth();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  const enlacesMenu = [
    { texto: "Inicio", ruta: "/" },
    { texto: "Rutas", ruta: "/rutas" },
    { texto: "Emprendimientos", ruta: "/emprendimientos" },
    ...(esAdmin ? [{ texto: "Administración", ruta: "/administracion" }] : []),
  ];

  useEffect(() => {
    function manejarClickFuera(evento) {
      if (menuRef.current && !menuRef.current.contains(evento.target)) {
        setMenuAbierto(false);
      }
    }

    function manejarEscape(evento) {
      if (evento.key === "Escape") {
        setMenuAbierto(false);
      }
    }

    document.addEventListener("mousedown", manejarClickFuera);
    document.addEventListener("keydown", manejarEscape);
    return () => {
      document.removeEventListener("mousedown", manejarClickFuera);
      document.removeEventListener("keydown", manejarEscape);
    };
  }, []);

  function manejarCerrarSesion() {
    setMenuAbierto(false);
    cerrarSesion();
    navigate("/");
  }

  return (
    <header className="header-glass">
      <Link to="/" className="logo-link" aria-label="EcoRuta, volver al inicio">
        <img
          src="./img/EcoRuta_Logo.png"
          alt="Logotipo de EcoRuta"
          className="logo-img"
          style={{ height: "42px", width: "auto", borderRadius: "0" }}
        />
        <span className="logo-texto" style={{ fontSize: "1.4rem", letterSpacing: "0.5px" }}>
          Eco<span style={{ color: "#ffffff" }}>Ruta</span>
        </span>
      </Link>

      <nav aria-label="Navegación principal">
        <ul className="nav-lista">
          {enlacesMenu.map((enlace) => (
            <li key={enlace.ruta}>
              <NavLink
                to={enlace.ruta}
                end={enlace.ruta === "/"}
                className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
              >
                {enlace.texto}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="nav-cuenta">
        {!usuario ? (
          <div className="auth-botones-nav">
            <Link to="/login" className="btn-nav-secundario">
              Iniciar sesión
            </Link>
            <Link to="/registro" className="btn-nav-primario">
              Registrarse
            </Link>
          </div>
        ) : (
          <div className="perfil-menu-contenedor" ref={menuRef}>
            <button
              type="button"
              className="btn-avatar-nav"
              aria-haspopup="menu"
              aria-expanded={menuAbierto}
              aria-label={`Abrir menú de cuenta de ${usuario.nombre}`}
              onClick={() => setMenuAbierto((prev) => !prev)}
            >
              <img
                src={obtenerAvatarSrc(usuario.nombre, usuario.foto)}
                alt={`Foto de perfil de ${usuario.nombre}`}
                className="avatar-nav-img"
              />
            </button>

            {menuAbierto && (
              <div className="menu-desplegable" role="menu" aria-label="Menú de usuario">
                <div className="menu-usuario-cabecera">
                  <p className="menu-usuario-nombre">{usuario.nombre}</p>
                  <p className="menu-usuario-rol">
                    {esAdmin ? "Administrador" : "Cuenta de usuario"}
                  </p>
                </div>

                <Link
                  to="/perfil"
                  role="menuitem"
                  className="menu-item"
                  onClick={() => setMenuAbierto(false)}
                >
                  Ver perfil
                </Link>

                <Link
                  to="/configuracion"
                  role="menuitem"
                  className="menu-item"
                  onClick={() => setMenuAbierto(false)}
                >
                  Configuración
                </Link>

                {esAdmin && (
                  <Link
                    to="/administracion"
                    role="menuitem"
                    className="menu-item menu-item-admin"
                    onClick={() => setMenuAbierto(false)}
                  >
                    Administración
                  </Link>
                )}

                <hr className="menu-separador" />

                <button
                  type="button"
                  role="menuitem"
                  className="menu-item menu-item-salir"
                  onClick={manejarCerrarSesion}
                >
                  Cerrar sesión
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}