// 📘 Este archivo formatea la información de los autores
// para mostrarla en listados o mensajes.
// ================================

// 🧩 Formatea un solo autor (modo compacto)
function formatAutor(autor) {
  return `🆔 ${autor.id} - ${autor.nombre} (${autor.nacionalidad})`;
}

// 📋 Formatea una lista breve de autores
function formatAutores(autores) {
  if (!autores.length) return "📂 No hay autores registrados.";
  return autores
    .map(a => `#${a.id} → ${a.nombre} (${a.nacionalidad})`)
    .join("\n");
}

// 🗂️ Formatea una lista detallada de autores (para GET AUTHORS)
function formatListaAutores(autores) {
  if (!autores.length) {
    return '👤 No hay autores registrados.\n';
  }

  let salida = '👤 LISTA DE AUTORES:\n\n';
  for (const autor of autores) {
    salida += `ID: ${autor.id}\n`;
    salida += `Nombre: ${autor.nombre}\n`;
    salida += `Nacionalidad: ${autor.nacionalidad}\n`;
    salida += '──────────────────────────────\n';
  }

  return salida.trim(); // eliminamos salto final extra
}

// ✅ Exportamos todas las funciones juntas (una sola vez)
export { formatAutor, formatAutores, formatListaAutores };
