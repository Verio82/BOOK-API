// Este archivo se encarga de listar, buscar y agregar autores
// usando las funciones del modelo (autoresModel.js).
// Aplica validaciones y formato antes de devolver los resultados.

import { getAutores, buscarAutores, agregarAutor } from '../models/autoresModel.js';
import { formatAutores } from '../views/autoresView.js';
import { normalizarTexto } from '../utils/normalizarTexto.js';
import { generarId } from '../utils/generarId.js'; // 🆕 usamos el generador unificado

// 🟩 Listar todos los autores
function listarAutores() {
  try {
    const autores = getAutores();
    if (autores.length === 0) return "📂 No hay autores registrados.";

    return autores.map(a => {
      return [
        `🆔 ID: ${a.id}`,
        `   Nombre: ${a.nombre}`,
        `   Nacionalidad: ${a.nacionalidad}`,
        '' // separador
      ].join('\r\n');
    }).join('\r\n');
  } catch (err) {
    return `⚠️ Error al listar autores: ${err.message}`;
  }
}

// 🟦 Buscar autores por nombre o nacionalidad
function buscarAutorPorFiltro(filtro) {
  try {
    if (!filtro || typeof filtro !== "string" || !/[a-zA-ZáéíóúÁÉÍÓÚñÑ]/.test(filtro)) {
      return "❌ Formato no válido. Ingrese nombre o nacionalidad.";
    }

    const encontrados = buscarAutores(filtro);
    return formatAutores(encontrados);
  } catch (err) {
    return `⚠️ Error al buscar autores: ${err.message}`;
  }
}

// 🟨 Agregar un nuevo autor (comando: ADD AUTHOR <nombre> ; <nacionalidad>)
function agregarNuevoAutor(nombre, nacionalidad) {
  if (!nombre || !nacionalidad) {
    return "❌ Debes ingresar nombre y nacionalidad (usa ';' como separador).";
  }

  const nombreNorm = normalizarTexto(nombre);
  const nacNorm = normalizarTexto(nacionalidad);

  try {
    const existe = getAutores().some(
      (a) => normalizarTexto(a.nombre) === nombreNorm
    );
    if (existe) return `⚠️ El autor "${nombre}" ya existe.`;

    const nuevoAutor = agregarAutor({
      id: generarId(getAutores()),
      nombre: nombre.toUpperCase(),
      nacionalidad: nacionalidad.toUpperCase(),
    });

    return `✅ Autor agregado: ${nuevoAutor.nombre} (${nuevoAutor.nacionalidad}) con ID ${nuevoAutor.id}`;
  } catch (err) {
    return `⚠️ Error al agregar autor: ${err.message}`;
  }
}

export { listarAutores, buscarAutorPorFiltro, agregarNuevoAutor };