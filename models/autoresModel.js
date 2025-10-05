// Este archivo maneja la lógica para trabajar con los autores
// Lee y escribe datos en el archivo autores.json

// Manejo de datos de autores en el archivo autores.json

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { normalizarTexto } from "../utils/normalizarTexto.js";

// Convertimos import.meta.url a path de archivo
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ruta al archivo de libros
const rutaAutores = path.join(__dirname, '..', 'data', 'autores.json');

// --- FUNCIONES AUXILIARES ---
function leerAutores() {
  try {
    const data = fs.readFileSync(rutaAutores, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error("⚠️ Error leyendo autores:", err);
    return [];
  }
}

function guardarAutores(autores) {
  try {
    fs.writeFileSync(rutaAutores, JSON.stringify(autores, null, 2));
  } catch (err) {
    console.error("⚠️ Error guardando autores:", err);
  }
}

// --- FUNCIONES PRINCIPALES ---

// Listar todos los autores
function getAutores() {
  return leerAutores();
}

// Buscar autores por nombre o nacionalidad (coincidencia parcial, sin mayúsculas/minúsculas)
function buscarAutores(filtro) {
  if (!filtro) return [];

  const filtroNorm = normalizarTexto(filtro); // normaliza mayúsculas, acentos, espacios
  const autores = leerAutores();

  return autores.filter(a => {
    const nombreNorm = normalizarTexto(a.nombre || '');
    const nacionalidadNorm = normalizarTexto(a.nacionalidad || '');
    return nombreNorm.includes(filtroNorm) || nacionalidadNorm.includes(filtroNorm);
  });
}

// Agregar un autor nuevo
function agregarAutor({ nombre, nacionalidad }) {
  const autores = leerAutores();
  
  // Generamos el ID automáticamente, parseando a número
  const ids = autores.map(a => parseInt(a.id, 10)).filter(n => !isNaN(n));
  const id = ids.length > 0 ? Math.max(...ids) + 1 : 1;

  const nombreNormalizado = normalizarTexto(nombre);
  const nacionalidadNormalizada = normalizarTexto(nacionalidad);

  const existe = autores.some(
    (a) =>
      normalizarTexto(a.nombre) === nombreNormalizado &&
      normalizarTexto(a.nacionalidad) === nacionalidadNormalizada
  );

  if (existe) throw new Error("Ese autor ya existe.");

// Guardamos el autor con ID en string (para que quede prolijo en el JSON)
  const nuevoAutor = { 
    id: id.toString(), 
    nombre: nombreNormalizado, 
    nacionalidad: nacionalidadNormalizada 
  };

  autores.push(nuevoAutor);
  guardarAutores(autores);
  return nuevoAutor;
}




export { getAutores, buscarAutores, agregarAutor };
// Exportamos las funciones para usarlas en otras partes del proyecto