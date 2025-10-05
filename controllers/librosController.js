// Controla toda la lógica relacionada con libros: listar, agregar, eliminar y manejar el diálogo de alta.

import { getLibros, agregarLibro, borrarLibro } from '../models/librosModel.js';
import { getAutores, agregarAutor } from '../models/autoresModel.js';
import { getEditoriales, agregarEditorial } from '../models/editorialesModel.js';
import { normalizarTexto } from '../utils/normalizarTexto.js';
import { formatListaLibros } from '../views/librosView.js'; // ✅ Se importa para dar formato limpio a la lista

// 📚 Listar todos los libros con formato
function listarLibros() {
  try {
    const libros = getLibros();
    if (!libros.length) return "📂 No hay libros registrados.";

    const autores = getAutores();
    const editoriales = getEditoriales();

    // Pasamos los datos al formateador de vista
    return formatListaLibros(libros, autores, editoriales);
  } catch (err) {
    return `⚠️ Error al listar libros: ${err.message}`;
  }
}

// 🔢 Generar ID automático incremental
function generarId(lista) {
  if (!lista || lista.length === 0) return '1';
  const maxId = Math.max(...lista.map(item => Number(item.id)));
  return String(maxId + 1);
}

// ➕ Agregar libro desde línea con formato: "Título ; Autor ; Editorial ; Año"
function agregarNuevoLibro(line, estadoConversacion) {
  const partes = line.split(';').map(p => p.trim());
  if (partes.length !== 4) {
    return '❌ Formato incorrecto. Uso: ADD BOOK <titulo> ; <autor> ; <editorial> ; <anio>';
  }

  const [titulo, autorNombre, editorialNombre, anio] = partes;
  if (!titulo || !autorNombre || !editorialNombre || !anio) {
    return '❌ Todos los campos son obligatorios.';
  }

  const autorNorm = normalizarTexto(autorNombre);
  const editorialNorm = normalizarTexto(editorialNombre);

  const autores = getAutores();
  const editoriales = getEditoriales();

  // 🔍 Buscar autor existente
  let autor = autores.find(a => normalizarTexto(a.nombre) === autorNorm);
  if (!autor) {
    estadoConversacion.pendiente = {
      tipo: 'autor',
      titulo,
      autorNombre,
      editorialNombre,
      anio
    };
    return '❌ Autor no encontrado. ¿Desea crearlo? (sí/no)';
  }

  // 🔍 Buscar editorial existente
  let editorial = editoriales.find(e => normalizarTexto(e.nombre) === editorialNorm);
  if (!editorial) {
    estadoConversacion.pendiente = {
      tipo: 'editorial',
      titulo,
      autor,
      editorialNombre,
      anio
    };
    return '❌ Editorial no encontrada. ¿Desea crearla? (sí/no)';
  }

  // ✅ Si ambos existen, creamos el libro
  return crearLibroFinal(titulo, autor, editorial, anio);
}

// 🏗️ Crea el libro final (con datos normalizados)
function crearLibroFinal(titulo, autor, editorial, anio) {
  if (isNaN(Number(anio))) return '❌ Año inválido.';

  const id = generarId(getLibros());

  const nuevo = agregarLibro({
    id,
    titulo: titulo.toUpperCase(),
    autor: autor.nombre.toUpperCase(),
    editorial: editorial.nombre.toUpperCase(),
    anio
  });

  return `✅ Libro agregado: "${nuevo.titulo}" de ${autor.nombre} (${editorial.nombre}, ${nuevo.anio}) con ID ${nuevo.id}`;
}

// 💬 Maneja el diálogo paso a paso del alta de libro
function manejarRespuestaConversacion(respuesta, estadoConversacion, entradaExtra) {
  const { pendiente } = estadoConversacion;
  if (!pendiente) return '⚠️ No hay ninguna acción pendiente.';

  // --- Caso: Crear autor ---
  if (pendiente.tipo === 'autor') {
    if (['sí', 'si'].includes(respuesta.toLowerCase())) {
      estadoConversacion.pendiente.tipo = 'autor-nacionalidad';
      return 'Ingrese nacionalidad del autor:';
    } else {
      estadoConversacion.pendiente = null;
      return '❌ Libro cancelado. El autor no existe.';
    }
  }

  // --- Caso: Ingresar nacionalidad ---
  if (pendiente.tipo === 'autor-nacionalidad') {
    const nuevoAutor = agregarAutor({
      id: generarId(getAutores()),
      nombre: pendiente.autorNombre.toUpperCase(),
      nacionalidad: (entradaExtra || respuesta).toUpperCase()
    });

    // Guardamos el nuevo autor y pasamos al paso siguiente
    estadoConversacion.pendiente = {
      tipo: 'editorial',
      titulo: pendiente.titulo.toUpperCase(),
      autor: nuevoAutor,
      editorialNombre: pendiente.editorialNombre.toUpperCase(),
      anio: pendiente.anio
    };

    return `✅ Autor creado: ${nuevoAutor.nombre} (${nuevoAutor.nacionalidad})\nAhora verificando editorial...`;
  }

  // --- Caso: Crear editorial ---
  if (pendiente.tipo === 'editorial') {
    if (['sí', 'si'].includes(respuesta.toLowerCase())) {
      estadoConversacion.pendiente.tipo = 'editorial-pais';
      return 'Ingrese país de la editorial:';
    } else {
      estadoConversacion.pendiente = null;
      return '❌ Libro cancelado. La editorial no existe.';
    }
  }

  // --- Caso: Ingresar país ---
  if (pendiente.tipo === 'editorial-pais') {
    const nuevaEditorial = agregarEditorial({
      id: generarId(getEditoriales()),
      nombre: pendiente.editorialNombre.toUpperCase(),
      pais: (entradaExtra || respuesta).toUpperCase()
    });

    const resultado = crearLibroFinal(pendiente.titulo, pendiente.autor, nuevaEditorial, pendiente.anio);
    estadoConversacion.pendiente = null;

    return `🏢 Editorial creada: ${nuevaEditorial.nombre} (${nuevaEditorial.pais})\n${resultado}`;
  }

  return '⚠️ No se pudo procesar la respuesta.';
}

// 🗑️ Eliminar libro por ID
function eliminarLibro(id) {
  if (!id) return "❌ Debes ingresar el ID del libro a eliminar.";
  try {
    borrarLibro(id);
    return `✅ Libro con ID ${id} eliminado.`;
  } catch (err) {
    return `⚠️ Error al eliminar libro: ${err.message}`;
  }
}

export {
  listarLibros,
  agregarNuevoLibro,
  manejarRespuestaConversacion,
  eliminarLibro,
  agregarLibro
}; // exportamos las funciones para usarlas en el controlador principal