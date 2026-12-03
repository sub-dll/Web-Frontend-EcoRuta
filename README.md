# Web-Frontend-EcoRuta

## Enlaces principales

* **Repositorio GitHub:** https://github.com/sub-dll/Web-Frontend-EcoRuta
* **Sitio estático publicado:** https://sub-dll.github.io/Web-Frontend-EcoRuta/
* **Aplicación React publicada:** https://sub-dll.github.io/Web-Frontend-EcoRuta/aplicacion/
* **Tablero Kanban (Trello):** [Frontier EcoRuta](https://trello.com/invite/b/6a7dd5fe175ffd5d1c4c6f34/ATTI2b294cc6e99c5c4a91b2083ed51c89297E64BEE8/frontier-ecoruta)

## Integrantes y roles

| Nombre | Rol ágil |
| :--- | :--- |
| Diego Fonseca | Scrum Master / Desarrollo integral e integración |
| Kevin Martin | Product Owner |
| Maximiliano Triviño | Developer |

## Descripción

Aplicación web frontend para **EcoRuta Temuco**, orientada a conectar visitantes con senderos sostenibles y emprendimientos locales de La Araucanía. Incorpora información meteorológica y feriados en tiempo real, gestión de cuentas de usuario y administradores, registro de rutas visitadas, valoraciones ecológicas mediante arbolitos y un panel de administración integral.

## Funcionalidades principales

* **Catálogo y detalle de rutas:** Búsqueda en tiempo real insensible a tildes, filtrado por dificultad, estado operativo (Abierta/Cerrada), ficha técnica, mapa interactivo y emprendimientos asociados.
* **Catálogo de emprendimientos:** Visualización pública de PYMEs aprobadas con filtros por categoría y búsqueda por nombre o comuna, además de formulario para sugerir nuevos locales por ruta.
* **Autenticación y roles:** Registro de nuevos usuarios, inicio y cierre de sesión, recuperación de contraseña y control de acceso diferenciado entre **Usuario normal** y **Administrador**.
* **Perfil y configuración de cuenta:** Panel lateral con edición de perfil (nombre, fotografía redimensionada en navegador o URL y descripción), historial deduplicado de rutas visitadas con fecha y sección de configuración privada (correo, contraseña, teléfono y comuna).
* **Visitas y valoraciones con arbolitos:** Confirmación de rutas visitadas con fecha y sistema de reseñas de 1 a 5 arbolitos con cálculo dinámico de promedio general y distribución.
* **Panel de Administración:** Gestión exclusiva para administradores dividida en cuatro módulos: apertura/cierre y edición de **Rutas**, aprobación/rechazo/edición/eliminación de **Emprendimientos**, gestión de **Usuarios** y moderación de **Opiniones** con recálculo automático de promedios.

## Tecnologías utilizadas

* React 19 y React Router 7 (`HashRouter`)
* Vite
* JSON Server (`0.17.4`) para la API REST local
* CSS3 responsivo (*mobile-first* desde 375 px) con enfoque en accesibilidad WCAG AA
* APIs públicas externas sin clave: **Open-Meteo** y **Nager.Date**

## Cómo levantar la API y la aplicación en local

Todo el proyecto React y su API simulada viven dentro de la carpeta `app`. Para ejecutarlo en local:

1. Instalar las dependencias dentro de la carpeta `app`:

```bash
cd app
npm install
```

2. En una **primera terminal** (dentro de `app`), levantar la API local en el puerto `3001`:

```bash
npm run api
```

Endpoints disponibles en `http://localhost:3001`:

* **Rutas:** `GET /rutas`, `GET /rutas/:id`, `PATCH /rutas/:id`
* **Emprendimientos:** `GET /emprendimientos`, `GET /emprendimientos?rutaId=:id`, `POST /emprendimientos`, `PATCH /emprendimientos/:id`, `DELETE /emprendimientos/:id`
* **Usuarios:** `GET /usuarios`, `GET /usuarios/:id`, `POST /usuarios`, `PATCH /usuarios/:id`, `DELETE /usuarios/:id`
* **Visitas:** `GET /visitas`, `GET /visitas?usuarioId=:id&rutaId=:id`, `POST /visitas`, `DELETE /visitas/:id`
* **Opiniones:** `GET /opiniones`, `GET /opiniones?rutaId=:id`, `POST /opiniones`, `PATCH /opiniones/:id`, `DELETE /opiniones/:id`

3. En una **segunda terminal** (dentro de `app`), iniciar la aplicación frontend en el puerto `5173`:

```bash
npm run dev
```

### Cuentas de prueba incluidas en `app/db.json`

| Rol | Correo electrónico | Contraseña |
| :--- | :--- | :--- |
| **Administrador** | `admin@ecoruta.cl` | `Admin123!` |
| **Usuario normal** | `usuario@ecoruta.cl` | `Usuario123!` |

> **Nota sobre persistencia y alcance local:** Al registrar usuarios, confirmar visitas, publicar/moderar opiniones o administrar rutas y emprendimientos, `json-server` actualiza `app/db.json` en disco. Para restaurar los datos base originales antes de compilar o subir cambios, ejecuta `git restore app/db.json` desde la raíz del repositorio. Asimismo, al operar sin servidor SMTP ni backend de autenticación en la nube, la recuperación de contraseña genera un código temporal local en pantalla.

## Versión publicada

* **Sitio estático:** https://sub-dll.github.io/Web-Frontend-EcoRuta/
* **Aplicación React:** https://sub-dll.github.io/Web-Frontend-EcoRuta/aplicacion/

En la versión publicada en GitHub Pages aparece un banner informativo (`AvisoPublicacion`) indicando que los recursos almacenados en `db.json` requieren ejecución local (`npm run api`), mientras que ambas APIs públicas externas funcionan en tiempo real.

## APIs públicas externas

### 1. Open-Meteo Weather API (obligatoria)

* **URL base:** `https://api.open-meteo.com/v1`
* **Endpoint utilizado:** `GET /forecast?latitude=-38.7359&longitude=-72.5904&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=America%2FSantiago`
* **Autenticación:** Sin autenticación (no requiere API key).
* **Vista donde aparece:** Inicio (`app/src/paginas/Inicio.jsx` mediante `ClimaActual.jsx`).
* **Utilidad para el usuario:** Muestra temperatura, humedad, viento, traducción del código meteorológico WMO y una recomendación práctica para recorrer senderos en Temuco y La Araucanía.

### 2. Nager.Date Public Holidays API (a elección)

* **URL base:** `https://date.nager.at/api/v3`
* **Endpoint utilizado:** `GET /NextPublicHolidays/CL`
* **Autenticación:** Sin autenticación (no requiere API key).
* **Vista donde aparece:** Inicio (`app/src/paginas/Inicio.jsx` mediante `ProximosFeriados.jsx`).
* **Utilidad para el usuario:** Lista los próximos feriados en Chile para facilitar la planificación de escapadas a rutas y emprendimientos locales.

## Decisiones técnicas

* **Enrutamiento con `HashRouter` y rutas protegidas:** Se utiliza `HashRouter` en React Router para evitar errores `404` al recargar rutas internas en GitHub Pages, complementado con `AuthContext` y `RutaProtegida` para resguardar perfil, configuración y administración por rol.
* **Separación de entorno en `src/api.js`:** Mediante `import.meta.env.DEV`, la aplicación apunta a `http://localhost:3001` en desarrollo y a `https://api-propia.invalid` en producción compilada, ocultando el aviso de publicación en local y manteniéndolo visible en GitHub Pages.
* **Aislamiento de estados de carga y error:** Cada recurso (`rutas`, `ClimaActual`, `ProximosFeriados`, `EmprendimientosRuta` y `SeccionVisitasOpiniones`) gestiona su propio `fetch` dentro de `useEffect` con manejo de `respuesta.ok`, evitando que la caída de una API deje en blanco el resto de la interfaz.
* **Compilación dirigida a `/aplicacion`:** `vite.config.js` fija `base: "./"` y `build.outDir: "../aplicacion"`, permitiendo convivir el sitio estático de la raíz con el build de React sin romper rutas de imágenes en `public/img`.
* **Accesibilidad y diseño responsivo:** Se aplicó una paleta oscura translúcida (`rgba(10, 24, 28, 0.78)`) sobre el fondo fotográfico para asegurar contraste WCAG AA, foco visible con `:focus-visible`, jerarquía estricta de encabezados (`h1` → `h2` → `h3`) y diseño adaptable desde 375 px sin desplazamiento horizontal.