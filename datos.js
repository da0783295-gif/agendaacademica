// Configuración compartida de Agenda Académica.
// La clave sb_publishable_ es una clave pública para el navegador.
// La seguridad de los datos debe protegerse también con RLS en Supabase.
(() => {
  const SUPABASE_URL = "https://vwbjihftkxvlkkzadwti.supabase.co";
  const SUPABASE_KEY = "sb_publishable_Ynmkty340UdRBhqM2ftThw_Qnja84v_";

  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    console.error("No se cargó la biblioteca de Supabase.");
    window.db = null;
    return;
  }

  if (!window.db) {
    window.db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  }
})();

// Catálogo: se conservan las materias que el usuario proporcionó.
// Las otras carreras quedan sin materias hasta agregar su plan de estudios real.
window.CARRERAS = {
  "Enfermería": [],
  "Contaduría": [],
  "Informática": [
    "Estructura de Datos",
    "Costos",
    "Desarrollo Sustentable",
    "Investigación de Operaciones 1",
    "Introducción a los Sistemas de Información",
    "Estadística",
    "Inglés 3"
  ]
};

window.hoyISO = function () {
  const fecha = new Date();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${mes}-${dia}`;
};

window.sesionActual = async function () {
  if (!window.db) throw new Error("No se pudo conectar con Supabase.");
  const { data, error } = await window.db.auth.getSession();
  if (error) throw error;
  return data.session ? data.session.user : null;
};

window.exigirSesion = async function () {
  try {
    const usuario = await window.sesionActual();
    if (!usuario) {
      window.location.href = "login.html";
      return null;
    }
    return usuario;
  } catch (error) {
    console.error("Error al comprobar la sesión:", error);
    alert("No se pudo comprobar tu sesión. Revisa tu conexión e inténtalo de nuevo.");
    return null;
  }
};

window.cerrarSesion = async function () {
  try {
    if (window.db) {
      const { error } = await window.db.auth.signOut();
      if (error) throw error;
    }
    window.location.href = "login.html";
  } catch (error) {
    alert("No se pudo cerrar sesión: " + error.message);
  }
};

window.crearItem = function (texto, botones = []) {
  const item = document.createElement("div");
  item.className = "item";
  const span = document.createElement("span");
  span.textContent = texto;
  item.appendChild(span);

  const acciones = document.createElement("div");
  acciones.className = "acciones";
  botones.forEach(config => {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = config.texto;
    if (config.clase) boton.className = config.clase;
    boton.addEventListener("click", config.onClick);
    acciones.appendChild(boton);
  });
  item.appendChild(acciones);
  return item;
};

window.mostrarVacio = function (contenedor, texto) {
  contenedor.innerHTML = "";
  const vacio = document.createElement("div");
  vacio.className = "vacio";
  vacio.textContent = texto;
  contenedor.appendChild(vacio);
};

window.mostrarMensaje = function (elemento, texto, exito = false) {
  if (!elemento) return;
  elemento.textContent = texto;
  elemento.classList.toggle("exito", Boolean(exito));
};
