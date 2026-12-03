import { Link } from "react-router";

export default function NoEncontrada() {
  return (
    <section className="info-block no-encontrada" aria-labelledby="titulo-404">
      <h1 id="titulo-404" className="titulo-404">
        404 — Página no encontrada
      </h1>
      <p className="texto-intro">
        Ups, te perdiste en el bosque. La ruta que buscas no existe.
      </p>

      <Link to="/" className="btn-whatsapp btn-inline">
        Volver al Inicio
      </Link>
    </section>
  );
}