document.addEventListener("DOMContentLoaded", async () => {
  const usuario = await window.exigirSesion();
  if (!usuario) return;

  document.getElementById("btnSalir").addEventListener("click", window.cerrarSesion);
  document.getElementById("btnAgregar").addEventListener("click", agregarRecordatorio);
  await cargarRecordatorios();
});

async function agregarRecordatorio() {
  const input = document.getElementById("nombreRecordatorio");
  const texto = input.value.trim();
  const mensaje = document.getElementById("mensaje");
  const boton = document.getElementById("btnAgregar");

  if (!texto) {
    window.mostrarMensaje(mensaje, "Escribe el texto del recordatorio.");
    return;
  }

  boton.disabled = true;
  try {
    const { error } = await window.db.from("recordatorios").insert({ texto });
    if (error) throw error;
    input.value = "";
    window.mostrarMensaje(mensaje, "Recordatorio guardado correctamente.", true);
    await cargarRecordatorios();
  } catch (error) {
    window.mostrarMensaje(mensaje, "Error al guardar: " + error.message);
  } finally {
    boton.disabled = false;
  }
}

async function cargarRecordatorios() {
  const lista = document.getElementById("listaRecordatorios");
  const mensaje = document.getElementById("mensaje");
  try {
    const { data, error } = await window.db.from("recordatorios").select("id, texto").order("id");
    if (error) throw error;

    const registros = data || [];
    lista.innerHTML = "";
    document.getElementById("contadorRecordatorios").textContent = registros.length;

    if (!registros.length) {
      window.mostrarVacio(lista, "Todavía no tienes recordatorios guardados.");
      return;
    }

    registros.forEach(recordatorio => {
      lista.appendChild(window.crearItem(recordatorio.texto, [
        { texto: "Eliminar", clase: "eliminar", onClick: () => eliminarRecordatorio(recordatorio.id) }
      ]));
    });
  } catch (error) {
    window.mostrarMensaje(mensaje, "Error al cargar recordatorios: " + error.message);
  }
}

async function eliminarRecordatorio(id) {
  if (!confirm("¿Seguro que deseas eliminar este recordatorio?")) return;
  const mensaje = document.getElementById("mensaje");
  try {
    const { error } = await window.db.from("recordatorios").delete().eq("id", id);
    if (error) throw error;
    window.mostrarMensaje(mensaje, "Recordatorio eliminado.", true);
    await cargarRecordatorios();
  } catch (error) {
    window.mostrarMensaje(mensaje, "No se pudo eliminar: " + error.message);
  }
}
