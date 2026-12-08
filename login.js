document.addEventListener("DOMContentLoaded", async () => {
  const form = document.getElementById("formLogin");
  const correo = document.getElementById("correo");
  const contrasena = document.getElementById("contrasena");
  const matricula = document.getElementById("matricula");
  const carrera = document.getElementById("carrera");
  const mensaje = document.getElementById("mensajeLogin");
  const btnIngresar = document.getElementById("btnIngresar");
  const btnMostrarRegistro = document.getElementById("btnMostrarRegistro");
  const btnCancelarRegistro = document.getElementById("btnCancelarRegistro");
  const datosRegistro = document.getElementById("datosRegistro");

  let modoRegistro = false;

  Object.keys(window.CARRERAS).forEach(nombre => {
    const opcion = document.createElement("option");
    opcion.value = nombre;
    opcion.textContent = nombre;
    carrera.appendChild(opcion);
  });

  function cambiarModoRegistro(activar) {
    modoRegistro = activar;
    datosRegistro.classList.toggle("oculto", !activar);
    btnMostrarRegistro.classList.toggle("oculto", activar);
    btnCancelarRegistro.classList.toggle("oculto", !activar);
    btnIngresar.textContent = activar ? "Crear cuenta" : "Iniciar sesión";
    contrasena.setAttribute("autocomplete", activar ? "new-password" : "current-password");
    mostrarMensaje(mensaje, "");
  }

  btnMostrarRegistro.addEventListener("click", () => cambiarModoRegistro(true));
  btnCancelarRegistro.addEventListener("click", () => cambiarModoRegistro(false));

  form.addEventListener("submit", async event => {
    event.preventDefault();
    mostrarMensaje(mensaje, "");

    const email = correo.value.trim();
    const password = contrasena.value;

    if (!email || !password) {
      mostrarMensaje(mensaje, "Escribe tu correo y contraseña.");
      return;
    }
    if (password.length < 6) {
      mostrarMensaje(mensaje, "La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (!window.db) {
      mostrarMensaje(mensaje, "No se pudo conectar con Supabase. Comprueba la conexión a internet.");
      return;
    }

    if (modoRegistro) {
      const matriculaValor = matricula.value.trim();
      const carreraValor = carrera.value;
      if (!matriculaValor || !carreraValor) {
        mostrarMensaje(mensaje, "Completa tu matrícula y selecciona tu carrera.");
        return;
      }
      if (!window.CARRERAS[carreraValor] || window.CARRERAS[carreraValor].length === 0) {
        mostrarMensaje(mensaje, "Todavía no se han agregado materias para esa carrera. Puedes crear la cuenta, pero el menú de materias estará vacío.");
      }
    }

    btnIngresar.disabled = true;
    btnIngresar.textContent = modoRegistro ? "Creando cuenta..." : "Ingresando...";

    try {
      if (modoRegistro) {
        const { data, error } = await window.db.auth.signUp({
          email,
          password,
          options: { data: { matricula: matricula.value.trim(), carrera: carrera.value } }
        });
        if (error) throw error;

        if (data.session) {
          window.location.href = "inicio.html";
        } else {
          mostrarMensaje(mensaje, "Cuenta creada. Revisa tu correo para confirmarla y después inicia sesión.", true);
          cambiarModoRegistro(false);
        }
      } else {
        const { error } = await window.db.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.href = "inicio.html";
      }
    } catch (error) {
      mostrarMensaje(mensaje, "No se pudo completar la operación: " + error.message);
    } finally {
      btnIngresar.disabled = false;
      btnIngresar.textContent = modoRegistro ? "Crear cuenta" : "Iniciar sesión";
    }
  });

  try {
    if (window.db) {
      const usuario = await window.sesionActual();
      if (usuario) window.location.href = "inicio.html";
    } else {
      mostrarMensaje(mensaje, "No se pudo cargar Supabase. Comprueba tu conexión a internet.");
    }
  } catch (error) {
    mostrarMensaje(mensaje, "No se pudo comprobar la sesión: " + error.message);
  }
});

function mostrarMensaje(elemento, texto, exito = false) {
  elemento.textContent = texto;
  elemento.classList.toggle("exito", Boolean(exito));
}
