// /JS/healthData.js
import { initDB, getUserById, updateUser, addObjetivo, getAllObjetivos, getObjetivoByName } from "/JS/BD.js";

document.addEventListener("DOMContentLoaded", async () => {
  try {
    await initDB();
  } catch (err) {
    console.error("Error iniciando BD", err);
    return;
  }

  const idUsuario = localStorage.getItem("id_usuario");
  let usuario = null;

  // Obtener elementos
  const form = document.getElementById("healthForm");
  const objetivoSelect = document.getElementById("objetivoEntrenamiento");
  const btnAddObjetivo = document.getElementById("btnAddObjetivo");
  const descripcionObjetivo = document.getElementById("descripcionObjetivo");
  const intensidadSelect = document.getElementById("intensidadSelect");
  const successMessage = document.getElementById("successMessage");
  const errorMessage = document.getElementById("errorMessage");

  // Cargar usuario si existe
  if (idUsuario) {
    usuario = await getUserById(Number(idUsuario));
    if (usuario) fillForm(usuario);
  }

  // Cargar objetivos en el select
  await cargarObjetivos();

  // Mostrar descripción del objetivo seleccionado
  objetivoSelect?.addEventListener("change", () => {
    const val = objetivoSelect.value;
    switch (val) {
      case "Bajar de peso":
        descripcionObjetivo.textContent = "Entrenamientos enfocados en quema de grasa, circuitos y cardio.";
        break;
      case "Aumentar masa muscular":
        descripcionObjetivo.textContent = "Rutinas de fuerza e hipertrofia con peso progresivo.";
        break;
      case "Mejorar resistencia":
        descripcionObjetivo.textContent = "Plan de entrenamiento aeróbico y de alto volumen.";
        break;
      case "Definición muscular":
        descripcionObjetivo.textContent = "Tonificación, repeticiones altas y control calórico.";
        break;
      case "Mantener condición física":
        descripcionObjetivo.textContent = "Ejercicios balanceados entre fuerza, cardio y movilidad.";
        break;
      case "Aumentar flexibilidad":
        descripcionObjetivo.textContent = "Entrenamientos suaves con estiramientos y movilidad articular.";
        break;
      default:
        // Si viene de la BD, puede ser otro objetivo personalizado: buscar su descripción
        descripcionObjetivo.textContent = "";
    }
  });

  // Botón + Añadir objetivo (prompt simple)
  btnAddObjetivo?.addEventListener("click", async () => {
    const nombre = prompt("Nombre del objetivo (ej: Aumentar masa muscular):");
    if (!nombre) return;
    const descripcion = prompt("Descripción (opcional):") || "";

    // Evitar duplicados
    const existing = await getObjetivoByName(nombre);
    if (existing) {
      alert("Este objetivo ya existe. Se seleccionará.");
      objetivoSelect.value = existing.nombreObjetivo;
      return;
    }

    try {
      await addObjetivo({ nombreObjetivo: nombre, descripcion });
      await cargarObjetivos();
      objetivoSelect.value = nombre;
      alert("Objetivo agregado correctamente.");
    } catch (err) {
      console.error("Error agregando objetivo:", err);
      alert("No se pudo agregar objetivo.");
    }
  });

  // Guardar datos del formulario (todos los campos relevantes)
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!idUsuario) { showError("No estás logueado"); return; }

    // Recoger campos (asegúrate que estos IDs existen en tu HTML)
    const campos = ["edad","tipoSangre","altura","peso","pecho","cintura","cadera","brazo","presionArterial","frecuenciaCardiaca"];
    const data = {};
    campos.forEach(id => {
      const el = document.getElementById(id);
      if (el) data[id] = el.value;
    });
    // objetivo e intensidad
    data.objetivoEntrenamiento = objetivoSelect?.value || "";
    data.intensidad = intensidadSelect?.value || "";

    const actualizado = { ...usuario, ...data };

    try {
      await updateUser(Number(idUsuario), actualizado);
      usuario = actualizado; // actualizar memoria
      showSuccess("Datos guardados correctamente");
    } catch (err) {
      console.error("Error guardando usuario:", err);
      showError("Error al guardar datos");
    }
  });

  async function cargarObjetivos() {
  const select = document.getElementById("objetivoEntrenamiento");
  if (!select) return;

  // --- Objetivos por defecto ---
  const objetivosPorDefecto = [
    { nombreObjetivo: "Bajar de peso", descripcion: "Entrenamiento centrado en quema de grasa y cardio." },
    { nombreObjetivo: "Aumentar masa muscular", descripcion: "Rutinas de fuerza e hipertrofia progresiva." },
    { nombreObjetivo: "Mejorar resistencia", descripcion: "Ejercicios de alto volumen para resistencia cardiovascular." },
    { nombreObjetivo: "Definición muscular", descripcion: "Tonificación con enfoque en repeticiones altas." },
    { nombreObjetivo: "Mantener condición física", descripcion: "Entrenamientos balanceados entre fuerza y cardio." },
    { nombreObjetivo: "Aumentar flexibilidad", descripcion: "Ejercicios suaves de estiramiento y movilidad." }
  ];

  // --- Obtener los que ya existen en la BD ---
  const objetivosBD = await getAllObjetivos();

  // --- Verificar si ya existen los por defecto, si no, agregarlos ---
  for (const obj of objetivosPorDefecto) {
    const existe = objetivosBD.some(o => o.nombreObjetivo === obj.nombreObjetivo);
    if (!existe) await addObjetivo(obj);
  }

  // --- Volver a obtener todos los objetivos después de añadir los nuevos ---
  const objetivosActualizados = await getAllObjetivos();

  // --- Mantener la primera opción (por si hay "-- Seleccionar objetivo --") ---
  const firstOption = select.querySelector("option")
    ? select.querySelector("option").outerHTML
    : '<option value="">-- Seleccionar objetivo --</option>';

  // --- Llenar el select ---
  select.innerHTML = firstOption + objetivosActualizados.map(o =>
    `<option value="${o.nombreObjetivo}">${o.nombreObjetivo}</option>`
  ).join("");

  // --- Seleccionar el objetivo guardado del usuario (si existe) ---
  if (usuario && usuario.objetivoEntrenamiento) {
    select.value = usuario.objetivoEntrenamiento;
  }
}


  function fillForm(u) {
    const ids = ["edad","tipoSangre","altura","peso","pecho","cintura","cadera","brazo","presionArterial","frecuenciaCardiaca"];
    ids.forEach(id => { const el = document.getElementById(id); if (el && u[id] != null) el.value = u[id]; });
    // objetivo e intensidad se cargan en cargarObjetivos() para asegurar opciones existentes
  }

  function showError(msg) {
    if (errorMessage) { errorMessage.textContent = msg; errorMessage.style.display = "block"; }
    if (successMessage) successMessage.style.display = "none";
  }
  function showSuccess(msg) {
    if (successMessage) { successMessage.textContent = msg; successMessage.style.display = "block"; }
    if (errorMessage) errorMessage.style.display = "none";
  }
});
