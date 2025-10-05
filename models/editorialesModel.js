// Este archivo maneja la lógica para trabajar con las editoriales.
// Lee y escribe datos en el archivo editoriales.json

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { normalizarTexto } from '../utils/normalizarTexto.js';

// Convertimos import.meta.url a path de archivo
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ruta al archivo JSON de editoriales
const rutaEditoriales = path.join(__dirname, '..', 'data', 'editoriales.json');

// --- FUNCIONES AUXILIARES ---

// Leer todas las editoriales desde el archivo JSON
function leerEditoriales() {
  const data = fs.readFileSync(rutaEditoriales, 'utf-8');
  return JSON.parse(data);
}

// Guardar todas las editoriales en el archivo JSON
function guardarEditoriales(editoriales) {
  fs.writeFileSync(rutaEditoriales, JSON.stringify(editoriales, null, 2));
}

// --- FUNCIONES PRINCIPALES ---

// Listar todas las editoriales
function getEditoriales() {
  return leerEditoriales();
}

// Generar un nuevo ID automático
function generarIdEditorial() {
  const editoriales = getEditoriales();
  if (editoriales.length === 0) return '1';
  const maxId = Math.max(...editoriales.map(e => Number(e.id)));
  return String(maxId + 1);
}

// Agregar una nueva editorial
function agregarEditorial(editorial) {
  const editoriales = leerEditoriales();

  // Validar duplicado por nombre normalizado
  if (editoriales.some(e => normalizarTexto(e.nombre) === normalizarTexto(editorial.nombre))) {
    throw new Error("Esa editorial ya existe.");
  }

  editoriales.push(editorial);       // Agregamos la nueva editorial
  guardarEditoriales(editoriales);   // Persistimos en JSON
  return editorial;                  // Devolvemos lo agregado
}

export { getEditoriales, agregarEditorial, generarIdEditorial };