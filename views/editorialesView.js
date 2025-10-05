// Formatea la información de las editoriales para su visualización

function formatEditorial(editorial) {         // Formatea una sola editorial
  return `🏢 ${editorial.id} - ${editorial.nombre}, País: ${editorial.pais}`;
}

function formatEditoriales(editoriales) {      // Formatea una lista de editoriales
  if (!editoriales.length) return "📂 No hay editoriales registradas.";
  return editoriales.map(formatEditorial).join("\n");
}
export function formatListaEditoriales(editoriales) {
  if (editoriales.length === 0) {
    return '🏢 No hay editoriales registradas.\n';
  }

  let salida = '🏢 LISTA DE EDITORIALES:\n\n';
  for (const editorial of editoriales) {
    salida += `ID: ${editorial.id}\n`;
    salida += `Nombre: ${editorial.nombre}\n`;
    salida += `País: ${editorial.pais}\n`;
    salida += '──────────────────────────────\n';
  }

  return salida;
}

export { formatEditorial, formatEditoriales, formatListaEditoriales };
// Exportamos las funciones para usarlas en otras partes del proyecto