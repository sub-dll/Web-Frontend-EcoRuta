import { Routes, Route } from "react-router";
import Encabezado from "./components/Encabezado.jsx";
import PiePagina from "./components/PiePagina.jsx";
import AvisoPublicacion from "./components/AvisoPublicacion.jsx";
import RutaProtegida from "./components/RutaProtegida.jsx";
import Inicio from "./paginas/Inicio.jsx";
import Rutas from "./paginas/Rutas.jsx";
import DetalleRuta from "./paginas/DetalleRuta.jsx";
import Emprendimientos from "./paginas/Emprendimientos.jsx";
import Auth from "./paginas/Auth.jsx";
import Perfil from "./paginas/Perfil.jsx";
import Configuracion from "./paginas/Configuracion.jsx";
import Administracion from "./paginas/Administracion.jsx";
import NoEncontrada from "./paginas/NoEncontrada.jsx";

function App() {
  return (
    <>
      <Encabezado />
      <AvisoPublicacion />

      <main>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/rutas" element={<Rutas />} />
          <Route path="/rutas/:id" element={<DetalleRuta />} />
          <Route path="/emprendimientos" element={<Emprendimientos />} />

          <Route path="/login" element={<Auth modo="login" />} />
          <Route path="/registro" element={<Auth modo="registro" />} />
          <Route path="/recuperar" element={<Auth modo="recuperar" />} />

          <Route
            path="/perfil"
            element={
              <RutaProtegida>
                <Perfil />
              </RutaProtegida>
            }
          />
          <Route
            path="/configuracion"
            element={
              <RutaProtegida>
                <Configuracion />
              </RutaProtegida>
            }
          />

          <Route
            path="/administracion"
            element={
              <RutaProtegida soloAdmin>
                <Administracion />
              </RutaProtegida>
            }
          />

          <Route path="*" element={<NoEncontrada />} />
        </Routes>
      </main>

      <PiePagina />
    </>
  );
}

export default App;
