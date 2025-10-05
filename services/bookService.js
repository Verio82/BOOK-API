import { getAutores, agregarAutor } from "../models/autoresModel.js";
import { getEditoriales, agregarEditorial } from "../models/editorialesModel.js";
import { agregarLibro, getLibros } from "../models/librosModel.js";
import { normalizarTexto } from "../utils/normalizarTexto.js";
import { generarId } from "../utils/generarId.js";

const sesiones = {};

function manejarAddBook(clienteId, line) {
  if (!sesiones[clienteId]) {
    sesiones[clienteId] = { paso: null, datos: {} };
  }

  const sesion = sesiones[clienteId];
  const respuesta = line?.trim().toLowerCase();

  // === Paso 1: Confirmar creación de autor ===
  if (sesion.paso === "confirmarAutor") {
    if (respuesta === "si" || respuesta === "sí") {
      sesion.paso = "nacionalidadAutor";
      return "Ingrese nacionalidad del autor:";
    } else {
      delete sesiones[clienteId];
      return "❌ Libro cancelado. El autor no existe.";
    }
  }

  // === Paso 2: Guardar nacionalidad del autor ===
  if (sesion.paso === "nacionalidadAutor") {
    const nacionalidad = line.trim().toUpperCase();
    const nuevoAutor = agregarAutor({
      id: generarId(getAutores()),
      nombre: sesion.datos.autorNombre.toUpperCase(),
      nacionalidad,
    });

    sesion.datos.autor = nuevoAutor;

    const editorial = getEditoriales().find(
      (e) => normalizarTexto(e.nombre) === normalizarTexto(sesion.datos.editorialNombre)
    );

    // 🟨 Validar el año ANTES de crear cualquier libro
    const { titulo, anio } = sesion.datos;
    if (isNaN(Number(anio)) || anio.trim() === "") {
      delete sesiones[clienteId];
      return "❌ Año inválido. Debes ingresar un número (por ejemplo: 1984).";
    }

    if (!editorial) {
      sesion.paso = "confirmarEditorial";
      return `✅ Autor creado: ${nuevoAutor.nombre} (${nuevoAutor.nacionalidad})\n❌ Editorial no encontrada. ¿Desea crearla? (sí/no)`;
    }

    const nuevoLibro = agregarLibro({
      id: generarId(getLibros()),
      titulo: titulo.toUpperCase(),
      autor: nuevoAutor.nombre.toUpperCase(),
      editorial: editorial.nombre.toUpperCase(),
      anio,
    });

    delete sesiones[clienteId];
    return `✅ Autor creado: ${nuevoAutor.nombre} (${nuevoAutor.nacionalidad})\n✅ Libro agregado: "${nuevoLibro.titulo}" de ${nuevoAutor.nombre} (${editorial.nombre}, ${nuevoLibro.anio}) con ID ${nuevoLibro.id}`;
  }

  // === Paso 3: Confirmar creación de editorial ===
  if (sesion.paso === "confirmarEditorial") {
    if (respuesta === "si" || respuesta === "sí") {
      sesion.paso = "paisEditorial";
      return "Ingrese país de la editorial:";
    } else {
      delete sesiones[clienteId];
      return "❌ Libro cancelado. La editorial no existe.";
    }
  }

  // === Paso 4: Guardar país de la editorial y crear libro ===
  if (sesion.paso === "paisEditorial") {
    const pais = line.trim().toUpperCase();
    const nuevaEditorial = agregarEditorial({
      id: generarId(getEditoriales()),
      nombre: sesion.datos.editorialNombre.toUpperCase(),
      pais,
    });

    const { titulo, anio, autor } = sesion.datos;

    // 🟨 Validar año nuevamente antes de crear el libro
    if (isNaN(Number(anio)) || anio.trim() === "") {
      delete sesiones[clienteId];
      return "❌ Año inválido. Debes ingresar un número (por ejemplo: 2021).";
    }

    const nuevoLibro = agregarLibro({
      id: generarId(getLibros()),
      titulo: titulo.toUpperCase(),
      autor: autor.nombre.toUpperCase(),
      editorial: nuevaEditorial.nombre.toUpperCase(),
      anio,
    });

    delete sesiones[clienteId];
    return `🏢 Editorial creada: ${nuevaEditorial.nombre} (${nuevaEditorial.pais})\n✅ Libro agregado: "${nuevoLibro.titulo}" de ${autor.nombre} (${nuevaEditorial.nombre}, ${nuevoLibro.anio}) con ID ${nuevoLibro.id}`;
  }

  // === Flujo directo inicial ===
  if (!line || typeof line !== "string") return "❌ Entrada inválida.";

  const partes = line.split(";").map((p) => p.trim());
  if (partes.length !== 4) {
    return "❌ Formato incorrecto. Uso: ADD BOOK <titulo> ; <autor> ; <editorial> ; <anio>";
  }

  const [titulo, autorNombre, editorialNombre, anio] = partes;

  // 🟨 Validar año desde el inicio
  if (isNaN(Number(anio)) || anio.trim() === "") {
    return "❌ Año inválido. Debes ingresar un número (por ejemplo: 1999).";
  }

  const autor = getAutores().find(
    (a) => normalizarTexto(a.nombre) === normalizarTexto(autorNombre)
  );

  if (!autor) {
    sesiones[clienteId] = {
      paso: "confirmarAutor",
      datos: { titulo, autorNombre, editorialNombre, anio },
    };
    return "❌ Autor no encontrado. ¿Desea crearlo? (sí/no)";
  }

  const editorial = getEditoriales().find(
    (e) => normalizarTexto(e.nombre) === normalizarTexto(editorialNombre)
  );

  if (!editorial) {
    sesiones[clienteId] = {
      paso: "confirmarEditorial",
      datos: { titulo, autor, editorialNombre, anio },
    };
    return "❌ Editorial no encontrada. ¿Desea crearla? (sí/no)";
  }

  const nuevoLibro = agregarLibro({
    id: generarId(getLibros()),
    titulo: titulo.toUpperCase(),
    autor: autor.nombre.toUpperCase(),
    editorial: editorial.nombre.toUpperCase(),
    anio,
  });

  return `✅ Libro agregado: "${nuevoLibro.titulo}" de ${autor.nombre} (${editorial.nombre}, ${nuevoLibro.anio}) con ID ${nuevoLibro.id}`;
}

export { manejarAddBook, sesiones };