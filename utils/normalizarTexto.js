// Función para normalizar textos (autores, editoriales, títulos, etc.)

function normalizarTexto(texto) {
  if (!texto) return ""; // manejar caso null/undefined
  return texto
    .normalize("NFD")                   // separa acentos
    .replace(/[\u0300-\u036f]/g, "")    // elimina diacríticos (acentos)
    .toUpperCase()                      // convierte todo a mayúsculas
    .trim()                             // elimina espacios al inicio/fin
    .replace(/\s+/g, " ");              // normaliza espacios internos
}

export { normalizarTexto };