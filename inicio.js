document.addEventListener("DOMContentLoaded", async () => {
  const usuario = await window.exigirSesion();
  if (!usuario) return;

  document.getElementById("btnSalir").addEventListener("click", window.cerrarSesion);

  const mensaje = document.getElementById("mensajeInicio");
  const tablas = ["materias", "actividades", "recordatorios"];
  const totales = [];

  try {
    for (const tabla of tablas) {
      const { count, error } = await window.db
        .from(tabla)
        .select("id", { count: "exact", head: true });
      if (error) throw new Error(`No se pudieron contar ${tabla}: ${error.message}`);
      totales.push(count || 0);
    }

    document.getElementById("totalMaterias").textContent = totales[0];
    document.getElementById("totalActividades").textContent = totales[1];
    document.getElementById("totalRecordatorios").textContent = totales[2];

    const canvas = document.getElementById("grafica");
    if (canvas && typeof Chart !== "undefined") {
      if (window.graficaAgenda) window.graficaAgenda.destroy();
      window.graficaAgenda = new Chart(canvas, {
        type: "bar",
        data: {
          labels: ["Materias", "Actividades", "Recordatorios"],
          datasets: [{
            label: "Registros",
            data: totales,
            backgroundColor: ["#174ea6", "#4385d6", "#9bbce8"],
            borderRadius: 8,
            maxBarThickness: 75
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
        }
      });
    }
  } catch (error) {
    console.error(error);
    window.mostrarMensaje(mensaje, error.message);
  }
});
