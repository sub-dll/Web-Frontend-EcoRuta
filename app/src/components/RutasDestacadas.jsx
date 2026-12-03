import { Link } from "react-router";

export default function RutasDestacadas({ rutas }) {
  const abiertas = rutas.filter((ruta) => ruta.estado === "Activa");
  const destacadas = (abiertas.length > 0 ? abiertas : rutas).slice(0, 3);

  return (
    <aside className="top-routes-section" aria-labelledby="titulo-destacadas">
      <h2 id="titulo-destacadas" className="titulo-pagina titulo-lateral">
        Rutas Destacadas
      </h2>

      <div className="top-routes-grid">
        {destacadas.map((ruta) => {
          const estaAbierta = ruta.estado === "Activa";
          return (
            <article
              className={"card" + (!estaAbierta ? " card-ruta-cerrada" : "")}
              key={ruta.id}
            >
              <div className="card-imagen-wrap">
                <img src={ruta.imagen} alt={ruta.alt} />
                <span
                  className={
                    "badge-estado card-badge-overlay " +
                    (estaAbierta ? "abierta" : "cerrada")
                  }
                >
                  {estaAbierta ? "Abierta" : "Cerrada"}
                </span>
              </div>

              <div className="card-content">
                <h3>{ruta.nombre}</h3>

                <dl className="details">
                  <dt>Distancia</dt>
                  <dd>{ruta.distanciaKm} km</dd>

                  <dt>Dificultad</dt>
                  <dd style={{ textTransform: "capitalize" }}>{ruta.dificultad}</dd>
                </dl>

                <Link
                  to={"/rutas/" + ruta.id}
                  className="view-more"
                  aria-label={"Ver detalles de " + ruta.nombre}
                >
                  Ver Detalles
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </aside>
  );
}
