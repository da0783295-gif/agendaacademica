document.addEventListener("DOMContentLoaded", async () => {
  const usuario = await window.exigirSesion();
  if (!usuario) return;

  document.getElementById("btnSalir").addEventListener("click", window.cerrarSesion);
  document.getElementById("btnAgregar").addEventListener("click", agregarMateria);

  const select = document.getElementById("nombreMateria");
  const carrera = usuario.user_metadata?.carrera;
  const materiasCarrera = window.CARRERAS[carrera] || [];

  materiasCarrera.forEach(nombre => {
    const opcion = document.createElement("option");
    opcion.value = nombre;
    opcion.textContent = nombre;
    select.appendChild(opcion);
  });

  if (materiasCarrera.length === 0) {
    window.mostrarMensaje(document.getElementById("mensaje"),
      "No hay materias configuradas para tu carrera. Agrega el plan de estudios en js/datos.js.");
  }

  await cargarMaterias();
});

async function agregarMateria() {
  const select = document.getElementById("nombreMateria");
  const nombre = select.value;
  const docente = document.getElementById("docenteMateria").value.trim();
  const mensaje = document.getElementById("mensaje");
  const boton = document.getElementById("btnAgregar");

  if (!nombre) {
    window.mostrarMensaje(mensaje, "Selecciona una materia.");
    return;
  }

  boton.disabled = true;
  try {
    const { data: existente, error: errorConsulta } = await window.db
      .from("materias").select("id").eq("nombre", nombre).limit(1);
    if (errorConsulta) throw errorConsulta;
    if (existente && existente.length) {
      window.mostrarMensaje(mensaje, "Esa materia ya está agregada.");
      return;
    }

    const { error } = await window.db.from("materias").insert({ nombre, docente });
    if (error) throw error;

    select.value = "";
    document.getElementById("docenteMateria").value = "";
    window.mostrarMensaje(mensaje, "Materia guardada correctamente.", true);
    await cargarMaterias();
  } catch (error) {
    window.mostrarMensaje(mensaje, "Error al guardar: " + error.message);
  } finally {
    boton.disabled = false;
  }
}

async function cargarMaterias() {
  const lista = document.getElementById("listaMaterias");
  const mensaje = document.getElementById("mensaje");
  try {
    const { data, error } = await window.db.from("materias").select("id, nombre, docente").order("id");
    if (error) throw error;

    lista.innerHTML = "";
    const registros = data || [];
    document.getElementById("contadorMaterias").textContent = registros.length;

    if (!registros.length) {
      window.mostrarVacio(lista, "Todavía no tienes materias registradas.");
      return;
    }

    registros.forEach(materia => {
      const texto = materia.docente ? `${materia.nombre} · ${materia.docente}` : materia.nombre;
      lista.appendChild(window.crearItem(texto, [
        { texto: "Eliminar", clase: "eliminar", onClick: () => eliminarMateria(materia.id) }
      ]));
    });
  } catch (error) {
    window.mostrarMensaje(mensaje, "Error al cargar materias: " + error.message);
  }
}

async function eliminarMateria(id) {
  if (!confirm("¿Seguro que deseas eliminar esta materia?")) return;
  const mensaje = document.getElementById("mensaje");
  try {
    const { error } = await window.db.from("materias").delete().eq("id", id);
    if (error) throw error;
    window.mostrarMensaje(mensaje, "Materia eliminada.", true);
    await cargarMaterias();
  } catch (error) {
    window.mostrarMensaje(mensaje, "No se pudo eliminar: " + error.message);
  }
}
