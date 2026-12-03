import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { API_URL } from "../api.js";

const AuthContext = createContext(null);
const STORAGE_KEY = "ecoruta_usuario_id";

export function obtenerAvatarSrc(nombre, foto) {
  if (foto && typeof foto === "string" && foto.trim() !== "") {
    return foto.trim();
  }

  const iniciales = String(nombre || "ER")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() || "")
    .join("") || "ER";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0b6b6a"/>
        <stop offset="100%" stop-color="#143d3e"/>
      </linearGradient>
    </defs>
    <rect width="128" height="128" rx="64" fill="url(#g)"/>
    <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#a7f3d0" font-family="Segoe UI, Roboto, Arial, sans-serif" font-size="46" font-weight="700">${iniciales}</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function hoyISO() {
  const ahora = new Date();
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");
  const dia = String(ahora.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

export function redimensionarImagenArchivo(archivo, maxLado = 260) {
  return new Promise((resolve, reject) => {
    if (!archivo || !archivo.type.startsWith("image/")) {
      reject(new Error("Selecciona un archivo de imagen válido (JPG, PNG o WebP)."));
      return;
    }

    const lector = new FileReader();
    lector.onerror = () => reject(new Error("No se pudo leer el archivo seleccionado."));
    lector.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("La imagen seleccionada no se pudo procesar."));
      img.onload = () => {
        const escala = Math.min(1, maxLado / Math.max(img.width, img.height));
        const ancho = Math.max(1, Math.round(img.width * escala));
        const alto = Math.max(1, Math.round(img.height * escala));

        const canvas = document.createElement("canvas");
        canvas.width = ancho;
        canvas.height = alto;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, ancho, alto);

        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = lector.result;
    };
    lector.readAsDataURL(archivo);
  });
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  const cerrarSesion = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setUsuario(null);
  }, []);

  useEffect(() => {
    async function restaurarSesion() {
      const idGuardado = localStorage.getItem(STORAGE_KEY);
      if (!idGuardado) {
        setCargandoSesion(false);
        return;
      }

      try {
        const respuesta = await fetch(`${API_URL}/usuarios/${idGuardado}`);
        if (!respuesta.ok) {
          localStorage.removeItem(STORAGE_KEY);
          setUsuario(null);
          return;
        }
        const datos = await respuesta.json();
        setUsuario(datos);
      } catch {
        setUsuario(null);
      } finally {
        setCargandoSesion(false);
      }
    }

    restaurarSesion();
  }, []);

  async function iniciarSesion(email, password) {
    const emailLimpio = email.trim().toLowerCase();

    try {
      const respuesta = await fetch(`${API_URL}/usuarios`);
      if (!respuesta.ok) {
        throw new Error(`La API respondió ${respuesta.status}`);
      }

      const lista = await respuesta.json();
      const encontrado = lista.find(
        (u) => String(u.email || "").toLowerCase() === emailLimpio
      );

      if (!encontrado || encontrado.password !== password) {
        return { ok: false, error: "Correo electrónico o contraseña incorrectos." };
      }

      localStorage.setItem(STORAGE_KEY, String(encontrado.id));
      setUsuario(encontrado);
      return { ok: true, usuario: encontrado };
    } catch {
      return {
        ok: false,
        error: "No se pudo conectar con la API local. Verifica que json-server esté en ejecución.",
      };
    }
  }

  async function registrarUsuario({ nombre, email, password, telefono = "", comuna = "" }) {
    const emailLimpio = email.trim().toLowerCase();

    try {
      const resLista = await fetch(`${API_URL}/usuarios`);
      if (!resLista.ok) {
        throw new Error(`La API respondió ${resLista.status}`);
      }

      const lista = await resLista.json();
      const yaExiste = lista.some(
        (u) => String(u.email || "").toLowerCase() === emailLimpio
      );

      if (yaExiste) {
        return { ok: false, error: "Ya existe una cuenta registrada con ese correo electrónico." };
      }

      const nuevoUsuario = {
        nombre: nombre.trim(),
        email: emailLimpio,
        password,
        rol: "usuario",
        foto: "",
        descripcion: "",
        telefono: telefono.trim(),
        comuna: comuna.trim().toLowerCase(),
        fechaRegistro: hoyISO(),
      };

      const resCrear = await fetch(`${API_URL}/usuarios`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nuevoUsuario),
      });

      if (!resCrear.ok) {
        throw new Error(`La API respondió ${resCrear.status}`);
      }

      const creado = await resCrear.json();
      localStorage.setItem(STORAGE_KEY, String(creado.id));
      setUsuario(creado);
      return { ok: true, usuario: creado };
    } catch {
      return {
        ok: false,
        error: "No se pudo completar el registro. Verifica que la API local esté corriendo.",
      };
    }
  }

  async function solicitarRecuperacion(email) {
    const emailLimpio = email.trim().toLowerCase();

    try {
      const respuesta = await fetch(`${API_URL}/usuarios`);
      if (!respuesta.ok) {
        throw new Error(`La API respondió ${respuesta.status}`);
      }

      const lista = await respuesta.json();
      const encontrado = lista.find(
        (u) => String(u.email || "").toLowerCase() === emailLimpio
      );

      if (!encontrado) {
        return {
          ok: false,
          error: "No encontramos ninguna cuenta registrada con ese correo electrónico.",
        };
      }

      const codigo = String(Math.floor(100000 + Math.random() * 900000));
      return { ok: true, usuarioId: encontrado.id, codigo };
    } catch {
      return {
        ok: false,
        error: "No se pudo consultar la cuenta. Verifica que la API local esté corriendo.",
      };
    }
  }

  async function restablecerPassword(usuarioId, nuevaPassword) {
    try {
      const respuesta = await fetch(`${API_URL}/usuarios/${usuarioId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: nuevaPassword }),
      });

      if (!respuesta.ok) {
        throw new Error(`La API respondió ${respuesta.status}`);
      }

      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "No se pudo actualizar la contraseña. Verifica que la API local esté corriendo.",
      };
    }
  }

  async function actualizarUsuarioActual(cambios) {
    if (!usuario) {
      return { ok: false, error: "No hay una sesión activa." };
    }

    try {
      if (cambios.email) {
        const emailLimpio = cambios.email.trim().toLowerCase();
        const resLista = await fetch(`${API_URL}/usuarios`);
        if (!resLista.ok) {
          throw new Error(`La API respondió ${resLista.status}`);
        }
        const lista = await resLista.json();
        const duplicado = lista.some(
          (u) =>
            u.id !== usuario.id &&
            String(u.email || "").toLowerCase() === emailLimpio
        );
        if (duplicado) {
          return { ok: false, error: "Ese correo electrónico ya está en uso por otra cuenta." };
        }
        cambios = { ...cambios, email: emailLimpio };
      }

      const respuesta = await fetch(`${API_URL}/usuarios/${usuario.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cambios),
      });

      if (!respuesta.ok) {
        throw new Error(`La API respondió ${respuesta.status}`);
      }

      const actualizado = await respuesta.json();
      setUsuario(actualizado);
      return { ok: true, usuario: actualizado };
    } catch {
      return {
        ok: false,
        error: "No se pudieron guardar los cambios. Verifica que la API local esté corriendo.",
      };
    }
  }

  const valor = {
    usuario,
    esAdmin: usuario?.rol === "admin",
    cargandoSesion,
    iniciarSesion,
    registrarUsuario,
    solicitarRecuperacion,
    restablecerPassword,
    actualizarUsuarioActual,
    cerrarSesion,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error("useAuth debe utilizarse dentro de AuthProvider");
  }
  return contexto;
}