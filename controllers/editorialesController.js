// Controlador para manejar la lógica de editoriales.
// Se encarga de listar y agregar editoriales, aplicando
// validaciones, normalización y uso de ID automático.

import { getEditoriales, agregarEditorial } from '../models/editorialesModel.js';
import { normalizarTexto } from '../utils/normalizarTexto.js';
import { generarId } from '../utils/generarId.js'; // ✅ usamos el generador unificado

// 🟩 Agregar nueva editorial (comando: ADD PUBLISHER ...)
function agregarNuevaEditorial(nombre, pais) {
  if (!nombre || !pais) {
    return "❌ Debes ingresar el nombre y el país.";
  }

  const nombreNorm = normalizarTexto(nombre);
  const paisNorm = normalizarTexto(pais);

  // 🔍 Validar que no exista otra editorial con el mismo nombre
  const editoriales = getEditoriales();
  const existe = editoriales.some(
    (e) => normalizarTexto(e.nombre) === nombreNorm
  );

  if (existe) {
    return `⚠️ Ya existe la editorial "${nombre}".`;
  }

  try {
    const nuevaEditorial = agregarEditorial({
      id: generarId(editoriales),
      nombre: nombre.toUpperCase(),  // se guarda en mayúsculas
      pais: pais.toUpperCase(),      // también en mayúsculas
    });

    return `🏢 Editorial agregada: ${nuevaEditorial.nombre} (${nuevaEditorial.pais}) con ID ${nuevaEditorial.id}`;
  } catch (err) {
    return `⚠️ Error al agregar editorial: ${err.message}`;
  }
}

// 🟦 Listar todas las editoriales
function listarEditoriales() {
  try {
    const editoriales = getEditoriales();

    if (!editoriales || editoriales.length === 0) {
      return "📂 No hay editoriales registradas.";
    }

    // ✅ Cada editorial se muestra en bloque separado (más legible)
    return editoriales
      .map((e) =>
        [
          `🏷️ ID: ${e.id}`,
          `   Nombre: ${e.nombre}`,
          `   País: ${e.pais}`,
          '──────────────────────────────'
        ].join('\r\n')
      )
      .join('\r\n');
  } catch (err) {
    return `⚠️ Error al listar editoriales: ${err.message}`;
  }
}

export { agregarNuevaEditorial, listarEditoriales };
// Exportamos las funciones para usarlas en otras partes del proyecto