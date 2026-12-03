import { Link } from "react-router";

export default function PiePagina() {
  const anioActual = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <p>
        &copy; {anioActual} EcoRuta. Promoviendo el turismo responsable en La Araucanía, Chile.
      </p>

      <nav aria-label="Navegación del pie de página" className="footer-links">
        <Link to="/">Inicio</Link>
        <Link to="/rutas">Rutas</Link>
        <Link to="/emprendimientos">Emprendimientos</Link>
      </nav>
    </footer>
  );
}