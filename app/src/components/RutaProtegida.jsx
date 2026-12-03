import { Navigate, useLocation, Link } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";

export default function RutaProtegida({ children, soloAdmin = false }) {
  const { usuario, esAdmin, cargandoSesion } = useAuth();
  const location = useLocation();

  if (cargandoSesion) {
    return (
      <p className="estado" role="status">
        Verificando sesión...
      </p>
    );
  }

  if (!usuario) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  if (soloAdmin && !esAdmin) {
    return (
      <section className="info-block no-encontrada" aria-labelledby="titulo-sin-permiso">
        <h1 id="titulo-sin-permiso" className="titulo-404">
          Acceso restringido
        </h1>
        <p className="texto-intro">
          Esta sección es exclusiva para cuentas con rol de administrador.
        </p>
        <Link to="/" className="btn-whatsapp btn-inline">
          Volver al Inicio
        </Link>
      </section>
    );
  }

  return children;
}