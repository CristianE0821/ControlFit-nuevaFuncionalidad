let db;

// Función para inicializar la base de datos
export function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("controlFit", 1);

    request.onsuccess = (event) => {
      db = event.target.result;
      console.log("Base de datos abierta correctamente:", db.name);
      resolve(db);
    };

    request.onerror = (event) => {
      console.error("Error al abrir la base de datos:", event.target.error);
      reject(event.target.error);
    };

    request.onupgradeneeded = (event) => {
      console.log("Creando/actualizando estructura de la base de datos...");
      const db = event.target.result;
      crearTablas(db);
    };

  });
}

function crearTablas(db) {
   // === AÑADIR DENTRO de onupgradeneeded ===

// --- Asegurar índices/columnas en Usuario ---
if (!db.objectStoreNames.contains("Usuario")) {
  const s = db.createObjectStore("Usuario", { keyPath: "id_usuario", autoIncrement: true });
  s.createIndex("usuario", "usuario", { unique: true });
  s.createIndex("email", "email", { unique: true });
  // índices extra para nuevos campos:
  s.createIndex("edad", "edad", { unique: false });
  s.createIndex("tipoSangre", "tipoSangre", { unique: false });
  s.createIndex("altura", "altura", { unique: false });
  s.createIndex("peso", "peso", { unique: false });
  s.createIndex("pecho", "pecho", { unique: false });
  s.createIndex("cintura", "cintura", { unique: false });
  s.createIndex("cadera", "cadera", { unique: false });
  s.createIndex("brazo", "brazo", { unique: false });
  s.createIndex("presionArterial", "presionArterial", { unique: false });
  s.createIndex("frecuenciaCardiaca", "frecuenciaCardiaca", { unique: false });
  s.createIndex("objetivoEntrenamiento", "objetivoEntrenamiento", { unique: false });
  s.createIndex("intensidad", "intensidad", { unique: false });
} else {
  // Si la store ya existe en esta versión, intenta crear índices faltantes (en onupgradeneeded solo)
  try {
    const tx = event.target.transaction;
    const store = tx.objectStore("Usuario");
    const campos = ["edad","tipoSangre","altura","peso","pecho","cintura","cadera","brazo","presionArterial","frecuenciaCardiaca","objetivoEntrenamiento","intensidad"];
    campos.forEach(c => { if (!store.indexNames.contains(c)) store.createIndex(c, c, { unique:false }); });
  } catch (err) { /* no crítico */ }
}

// --- OBJETIVOS store ---
if (!db.objectStoreNames.contains("Objetivos")) {
  const objetivos = db.createObjectStore("Objetivos", { keyPath: "id_objetivo", autoIncrement: true });
  objetivos.createIndex("nombreObjetivo", "nombreObjetivo", { unique: true });
  objetivos.createIndex("descripcion", "descripcion", { unique: false });
}
  // USUARIO
  if (!db.objectStoreNames.contains("Usuario")) {
    console.log("Creando tabla Usuario...");
    const usuario = db.createObjectStore("Usuario", {
      keyPath: "id_usuario",
      autoIncrement: true,
    });

    usuario.createIndex("nombre", "nombre", { unique: false });
    usuario.createIndex("email", "email", { unique: true });
    usuario.createIndex("usuario", "usuario", { unique: true });
    usuario.createIndex("contraseña", "contraseña", { unique: false });
    usuario.createIndex("edad", "edad", { unique: false });
    usuario.createIndex("peso", "peso", { unique: false });
    usuario.createIndex("altura", "altura", { unique: false });
    usuario.createIndex("tipoSangre" , "tipoSangre", {unique: false});
    usuario.createIndex("pecho" , "pecho", {unique: false});
    usuario.createIndex("cintura" , "cintura", {unique: false});
    usuario.createIndex("cadera" , "cadera", {unique: false});
    usuario.createIndex("brazo" , "brazo", {unique: false});
    usuario.createIndex("presionArterial" , "presionArterial", {unique: false});
    usuario.createIndex("frecuenciaCardiaca" , "frecuenciaCardiaca", {unique: false});

    
  }

  // MÁQUINAS
  if (!db.objectStoreNames.contains("Maquinas")) {
    console.log("Creando tabla Maquinas...");
    const maquinas = db.createObjectStore("Maquinas", {
      keyPath: "id_maquina",
      autoIncrement: true,
    });
    maquinas.createIndex("nombreMaquina", "nombreMaquina", { unique: false });
    maquinas.createIndex("musculacion", "musculacion", { unique: false });
    maquinas.createIndex("cardio", "cardio", { unique: false });
    maquinas.createIndex("bajarPeso", "bajarPeso", { unique: false });
  }

  // EJERCICIOS
  if (!db.objectStoreNames.contains("Ejercicios")) {
    console.log("Creando tabla Ejercicios...");
    const ejercicios = db.createObjectStore("Ejercicios", {
      keyPath: "id_ejercicio",
      autoIncrement: true,
    });

    ejercicios.createIndex("id_maquinas_fk", "id_maquinas", { unique: false });
    ejercicios.createIndex("nombreEjercicio", "nombreEjercicio", { unique: false });
    ejercicios.createIndex("repeticiones", "repeticiones", { unique: false });
    ejercicios.createIndex("descripcion", "descripcion", { unique: false });
  }

  // RUTINAS
  if (!db.objectStoreNames.contains("Rutinas")) {
    console.log("Creando tabla Rutinas...");
    const rutinas = db.createObjectStore("Rutinas", {
      keyPath: "id_rutina",
      autoIncrement: true,
    });

    rutinas.createIndex("id_ejercicios_fk", "id_ejercicios", { unique: false });
    rutinas.createIndex("id_usuario_fk", "id_usuario", { unique: false });
    rutinas.createIndex("fecha", "fecha", { unique: false });
  }

  console.log("Todas las tablas creadas exitosamente");
}
// USUARIO - Agregar
export function addUser(usuario) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["Usuario"], "readwrite");
    const store = transaction.objectStore("Usuario");
    const request = store.add(usuario);

    request.onsuccess = () => {
      console.log("Usuario agregado con ID:", request.result);
      resolve(request.result);
    };

    request.onerror = () => {
      console.error("Error al agregar usuario:", request.error);
      reject("Error al agregar usuario");
    };
  });
}

// USUARIO - Obtener por usuario y contraseña
export function getUser(usuario, contraseña) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["Usuario"], "readonly");
    const store = transaction.objectStore("Usuario");
    const index = store.index("usuario");
    const request = index.get(usuario);

    request.onsuccess = () => {
      const user = request.result;
      if (user && user.contraseña === contraseña) {
        resolve(user);
      } else {
        reject("Usuario o contraseña incorrectos");
      }
    };

    request.onerror = () => {
      reject("Error al obtener usuario");
    };
  });
}

// USUARIO - Obtener por ID
export function getUserById(idUsuario) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["Usuario"], "readonly");
    const store = transaction.objectStore("Usuario");
    const request = store.get(idUsuario);

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject("Error al obtener usuario");
    };
  });
}

// USUARIO - Actualizar
export function updateUser(idUsuario, datosActualizados) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["Usuario"], "readwrite");
    const store = transaction.objectStore("Usuario");
    datosActualizados.id_usuario = idUsuario;
    const request = store.put(datosActualizados);

    request.onsuccess = () => {
      console.log("Usuario actualizado con ID:", request.result);
      resolve(request.result);
    };

    request.onerror = () => {
      console.error("Error al actualizar usuario:", request.error);
      reject("Error al actualizar usuario");
    };
  });
}

// SALUD - Agregar
export function addSalud(saludData) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["Salud"], "readwrite");
    const store = transaction.objectStore("Salud");
    const request = store.add(saludData);

    request.onsuccess = () => {
      console.log("Datos de salud guardados con ID:", request.result);
      resolve(request.result);
    };

    request.onerror = () => {
      console.error("Error al guardar salud:", request.error);
      reject("Error al guardar datos de salud");
    };
  });
}

// SALUD - Obtener por usuario
export function getSaludByUser(idUsuario) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["Salud"], "readonly");
    const store = transaction.objectStore("Salud");
    const index = store.index("id_usuario_fk");
    const request = index.getAll(idUsuario);

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject("Error al obtener datos de salud");
    };
  });
}

// SALUD - Obtener último registro
export function getUltimoSalud(idUsuario) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["Salud"], "readonly");
    const store = transaction.objectStore("Salud");
    const index = store.index("id_usuario_fk");
    const request = index.getAll(idUsuario);

    request.onsuccess = () => {
      const registros = request.result;
      if (registros.length > 0) {
        resolve(registros[registros.length - 1]);
      } else {
        reject("No hay registros de salud");
      }
    };

    request.onerror = () => {
      reject("Error al obtener datos de salud");
    };
  });
}

// SALUD - Actualizar
export function updateSalud(id, saludData) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["Salud"], "readwrite");
    const store = transaction.objectStore("Salud");
    saludData.id_salud = id;
    const request = store.put(saludData);

    request.onsuccess = () => {
      console.log("Datos de salud actualizados con ID:", request.result);
      resolve(request.result);
    };

    request.onerror = () => {
      console.error("Error al actualizar salud:", request.error);
      reject("Error al actualizar datos de salud");
    };
  });
}

// SALUD - Eliminar
export function deleteSalud(id) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["Salud"], "readwrite");
    const store = transaction.objectStore("Salud");
    const request = store.delete(id);

    request.onsuccess = () => {
      console.log("Registro de salud eliminado");
      resolve("Registro eliminado");
    };

    request.onerror = () => {
      reject("Error al eliminar registro");
    };
  });
}

// MAQUINAS - Agregar
export function addMaquina(maquina) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["Maquinas"], "readwrite");
    const store = transaction.objectStore("Maquinas");
    const request = store.add(maquina);

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject("Error al agregar máquina");
    };
  });
}

// EJERCICIOS - Agregar
export function addEjercicio(ejercicio) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["Ejercicios"], "readwrite");
    const store = transaction.objectStore("Ejercicios");
    const request = store.add(ejercicio);

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject("Error al agregar ejercicio");
    };
  });
}

// RUTINAS - Agregar
export function addRutina(rutina) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(["Rutinas"], "readwrite");
    const store = transaction.objectStore("Rutinas");
    const request = store.add(rutina);

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject("Error al agregar rutina");
    };
  });
}

// === OBJETIVOS ===
export function addObjetivo(obj) {
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction("Objetivos", "readwrite");
      const store = tx.objectStore("Objetivos");
      const req = store.add(obj);
      req.onsuccess = () => resolve(req.result);
      req.onerror = (e) => reject(e.target.error);
    } catch (err) { reject(err); }
  });
}

export function getAllObjetivos() {
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction("Objetivos", "readonly");
      const store = tx.objectStore("Objetivos");
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = (e) => reject(e.target.error);
    } catch (err) { reject(err); }
  });
}

export function getObjetivoByName(name) {
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction("Objetivos", "readonly");
      const store = tx.objectStore("Objetivos");
      const idx = store.index("nombreObjetivo");
      const req = idx.get(name);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = (e) => reject(e.target.error);
    } catch (err) { reject(err); }
  });
}


// Exportar la instancia de db para uso directo
export function getDB() {
  return db;
}