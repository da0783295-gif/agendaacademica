document.addEventListener("DOMContentLoaded", async () => {
  const usuario = await window.exigirSesion();
  if (!usuario) return;

  document.getElementById("btnSalir").addEventListener("click", window.cerrarSesion);
  document.getElementById("btnAgregar").addEventListener("click", agregarActividad);
  document.getElementById("fechaActividad").min = window.hoyISO();

  await cargarMateriasActividad();
  await cargarActividades();
});

async function cargarMateriasActividad() {
  const select = document.getElementById("materiaActividad");
  const { data, error } = await window.db.from("materias").select("id, nombre").order("nombre");
  if (error) {
    window.mostrarMensaje(document.getElementById("mensaje"), "No se pudieron cargar las materias: " + error.message);
    return;
  }
  (data || []).forEach(materia => {
    const opcion = document.createElement("option");
    opcion.value = materia.id;
    opcion.textContent = materia.nombre;
    select.appendChild(opcion);
  });
}

async function agregarActividad() {
  const nombre = document.getElementById("nombreActividad").value.trim();
  const descripcion = document.getElementById("descripcionActividad").value.trim();
  const materiaId = document.getElementById("materiaActividad").value;
  const fecha = document.getElementById("fechaActividad").value;
  const hora = document.getElementById("horaActividad").value;
  const prioridad = document.getElementById("prioridadActividad").value;
  const mensaje = document.getElementById("mensaje");
  const boton = document.getElementById("btnAgregar");

  if (!nombre || !materiaId || !fecha || !hora) {
    window.mostrarMensaje(mensaje, "Completa el nombre, materia, fecha y hora.");
    return;
  }
  if (fecha < window.hoyISO()) {
    window.mostrarMensaje(mensaje, "No puedes registrar una fecha de entrega pasada.");
    return;
  }

  boton.disabled = true;
  try {
    const registro = {
      tarea: nombre,
      descripcion: descripcion || null,
      materia_id: Number(materiaId),
      fecha_asignacion: window.hoyISO(),
      fecha_entrega: fecha,
      hora_entrega: hora,
      prioridad,
      estado: "Pendiente"
    };
    const { error } = await window.db.from("actividades").insert(registro);
    if (error) throw error;

    document.getElementById("nombreActividad").value = "";
    document.getElementById("descripcionActividad").value = "";
    document.getElementById("materiaActividad").value = "";
    document.getElementById("fechaActividad").value = "";
    document.getElementById("horaActividad").value = "";
    document.getElementById("prioridadActividad").value = "Normal";
    window.mostrarMensaje(mensaje, "Actividad guardada correctamente.", true);
    await cargarActividades();
  } catch (error) {
    window.mostrarMensaje(mensaje, "Error al guardar actividad: " + error.message);
  } finally {
    boton.disabled = false;
  }
}

async function cargarActividades() {
  const lista = document.getElementById("listaActividades");
  const mensaje = document.getElementById("mensaje");
  try {
    const [{ data: actividades, error: errorAct }, { data: materias, error: errorMat }] = await Promise.all([
      window.db.from("actividades").select("*").order("fecha_entrega"),
      window.db.from("materias").select("id, nombre")
    ]);
    if (errorAct) throw errorAct;
    if (errorMat) throw errorMat;

    const nombres = new Map((materias || []).map(m => [String(m.id), m.nombre]));
    lista.innerHTML = "";
    const registros = actividades || [];
    document.getElementById("contadorActividades").textContent = registros.length;

    if (!registros.length) {
      window.mostrarVacio(lista, "Todavía no tienes actividades registradas.");
      return;
    }

    registros.forEach(a => {
      const materia = nombres.get(String(a.materia_id)) || "Materia no disponible";
      const tarea = a.tarea || a.nombre || "Actividad";
      const fecha = a.fecha_entrega || a.fecha || "";
      const texto = `${tarea} · ${materia} · ${fecha} ${a.hora_entrega || ""} · ${a.prioridad || "Normal"} · ${a.estado || "Pendiente"}`;
      lista.appendChild(window.crearItem(texto, [
        { texto: "Recordatorio", onClick: () => recordarActividad(tarea, materia, fecha) },
        { texto: "Eliminar", clase: "eliminar", onClick: () => eliminarActividad(a.id) }
      ]));
    });
  } catch (error) {
    window.mostrarMensaje(mensaje, "Error al cargar actividades: " + error.message);
  }
}

async function recordarActividad(tarea, materia, fecha) {
  const texto = `${tarea} (${materia}) - ${fecha}`;
  const mensaje = document.getElementById("mensaje");
  try {
    const { data: existentes, error: errorConsulta } = await window.db
      .from("recordatorios").select("id").eq("texto", texto).limit(1);
    if (errorConsulta) throw errorConsulta;
    if (existentes && existentes.length) {
      window.mostrarMensaje(mensaje, "Esta actividad ya está en tus recordatorios.");
      return;
    }
    const { error } = await window.db.from("recordatorios").insert({ texto });
    if (error) throw error;
    window.mostrarMensaje(mensaje, "Actividad agregada a recordatorios.", true);
  } catch (error) {
    window.mostrarMensaje(mensaje, "No se pudo crear el recordatorio: " + error.message);
  }
}

async function eliminarActividad(id) {
  if (!confirm("¿Seguro que deseas eliminar esta actividad?")) return;
  const mensaje = document.getElementById("mensaje");
  try {
    const { error } = await window.db.from("actividades").delete().eq("id", id);
    if (error) throw error;
    window.mostrarMensaje(mensaje, "Actividad eliminada.", true);
    await cargarActividades();
  } catch (error) {
    window.mostrarMensaje(mensaje, "No se pudo eliminar: " + error.message);
  }
}
