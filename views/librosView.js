// Formatea la información de los libros para su visualización

function formatLibro(libro) {        // Formatea un solo libro
  return `📖 ${libro.id} - ${libro.titulo} (Autor ID: ${libro.autorId}, Editorial ID: ${libro.editorialId}, Año: ${libro.anio})`;
}

function formatLibros(libros) {      // Formatea una lista de libros
  if (!libros.length) return "📂 No hay libros registrados.";
  return libros
   .map(l => `#${l.id} → "${l.titulo}" | AutorID: ${l.autorId} | EditorialID: ${l.editorialId} | Año: ${l.anio}`)
   .join("\n");
}

function formatListaLibros(libros) {
  if (libros.length === 0) {
    return '📚 No hay libros registrados.\n';
  }

  let salida = '📚 LISTA DE LIBROS:\n\n';
  for (const libro of libros) {
    salida += `ID: ${libro.id}\n`;
    salida += `Título: "${libro.titulo}"\n`;
    salida += `Autor: ${libro.autor}\n`;
    salida += `Editorial: ${libro.editorial}\n`;
    salida += `Año: ${libro.anio}\n`;
    salida += '──────────────────────────────\n';
  }

  return salida;
}

export { formatLibro, formatLibros, formatListaLibros };
// Exportamos las funciones para usarlas en otras partes del proyecto