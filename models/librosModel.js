// Manejo de datos para Libros (lectura y escritura en JSON)

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { normalizarTexto } from '../utils/normalizarTexto.js';

// Convertimos import.meta.url a path de archivo
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ruta al archivo de libros
const rutaLibros = path.join(__dirname, '..', 'data', 'libros.json');

// Función para leer el archivo JSON y devolver array
function leerLibros() {
  try {
    const data = fs.readFileSync(rutaLibros, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error("Error leyendo libros:", err);
    return [];
  }
}

// Función para guardar array de libros en archivo JSON
function guardarLibros(libros) {
  try {
    fs.writeFileSync(rutaLibros, JSON.stringify(libros, null, 2));
  } catch (err) {
    console.error("Error guardando libros:", err);
  }
}

// Obtener todos los libros
function getLibros() {
  return leerLibros();
}

// Agregar un libro nuevo
function agregarLibro(libro) {
  const libros = leerLibros();

 // Normalizamos el título (y opcionalmente autor/editorial si guardás texto además de id)
  const tituloNorm = normalizarTexto(libro.titulo || '');
  const autorNorm = normalizarTexto(libro.autor || '');
  const editorialNorm = normalizarTexto(libro.editorial || '');

  if (libros.some(l => String(l.id) === String(libro.id))) {
    throw new Error('Ya existe un libro con ese ID.');
  }

  // Evitar duplicado por título + autor + editorial
  if (libros.some(l =>
    normalizarTexto(l.titulo) === tituloNorm &&
    normalizarTexto(l.autor) === autorNorm &&
    normalizarTexto(l.editorial) === editorialNorm
  )) {
    throw new Error('Ese libro ya existe (mismo título, autor y editorial).');
  }

 const libroParaGuardar = {
    id: String(libro.id),
    titulo: libro.titulo,
    autor: libro.autor,
    editorial: libro.editorial,
    anio: String(libro.anio)
  };

  // Agregar al array y guardar
  libros.push(libroParaGuardar);
  guardarLibros(libros);
  return libroParaGuardar;
}
  

// Borrar un libro por ID
function borrarLibro(id) {
  let libros = leerLibros();
  const indice = libros.findIndex((l) => l.id === id);
  if (indice === -1) throw new Error("No se encontró el libro.");
  libros.splice(indice, 1);
  guardarLibros(libros);
}

export { getLibros, agregarLibro, borrarLibro };
// Exportamos las funciones para usarlas en otras partes del proyecto
