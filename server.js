import net from 'net';
import { v4 as uuidv4 } from 'uuid';

import { listarAutores, agregarNuevoAutor, buscarAutorPorFiltro } from './controllers/autoresController.js';
import { listarEditoriales, agregarNuevaEditorial } from './controllers/editorialesController.js';
import { listarLibros, eliminarLibro } from './controllers/librosController.js';
import { manejarAddBook, sesiones } from './services/bookService.js';

const PORT = 8080;

const server = net.createServer((socket) => {
  const clientId = uuidv4();
  console.log(`📡 Cliente #${clientId} conectado.`);

  socket.setEncoding('utf8');
  let buffer = '';

  function sendResponse(socket, response) {
  // Si recibimos un objeto, priorizamos message -> data -> stringify bonito
  let msg;
  if (typeof response === 'object') {
    msg = response.message ?? response.data ?? JSON.stringify(response, null, 2);
  } else {
    msg = String(response);
  }

  // Normalizar saltos de línea a CRLF (mejor compatibilidad TCP/Windows)
  msg = msg.replace(/\r?\n/g, '\r\n');

  // Asegurar un CRLF final (evita que el prompt del cliente se pegue a la última línea)
  if (!msg.endsWith('\r\n')) msg += '\r\n';

  // Enviar tal cual (no quitar ni reemplazar saltos por espacios)
  socket.write(msg);
  }

  sendResponse(socket, {
    ok: true,
    message: 'Conectado al servidor de biblioteca. Envía HELP para ver comandos.'
  });

  socket.on('data', (chunk) => {
    buffer += chunk;

    let index;
    while ((index = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, index).trim();
      buffer = buffer.slice(index + 1);
      if (!line) continue;

      console.log(`➡️ Cliente #${clientId} -> ${line}`);

      if (sesiones[clientId]?.paso) {
        const respuesta = manejarAddBook(clientId, line);
        sendResponse(socket, { ok: true, message: respuesta });
        continue;
      }

      handleCommand(clientId, line, (response) => sendResponse(socket, response), socket);
    }
  });

  socket.on('end', () => console.log(`❌ Cliente #${clientId} desconectado.`));
  socket.on('error', (err) => console.log(`⚠️ Error cliente #${clientId}: ${err.message}`));
});

server.on('error', (err) => {
  console.error('⚠️ Error servidor:', err.message);
  if (err.code === 'EADDRINUSE') console.error(`El puerto ${PORT} ya está en uso.`);
});

server.listen(PORT, () => console.log(`🚀 Servidor TCP escuchando en puerto ${PORT}`));

function handleCommand(clienteId, line, cb, socket) {
  if (sesiones[clienteId]?.paso) {
    const respuesta = manejarAddBook(clienteId, line);
    cb({ ok: true, message: respuesta });
    return;
  }

  const parts = line.split(' ');
  const cmd = parts[0].toUpperCase();

  switch (cmd) {
    case 'HELP':
  cb({
    ok: true,
    message: `
                    MENÚ DE COMANDOS
    ----------------------------------------------------
    GET AUTHORS                      -> Listar autores
    ADD AUTHOR <nombre> ; <nacionalidad> -> Agregar autor
    SEARCH AUTHOR <filtro>           -> Buscar autores
    GET PUBLISHERS                   -> Listar editoriales
    ADD PUBLISHER <nombre> ; <pais>  -> Agregar editorial
    GET BOOKS                        -> Listar libros
    ADD BOOK <titulo> ; <autor> ; 
    <editorial> ; <anio>             -> Agregar libro
    DELETE BOOK <id>                 -> Eliminar libro
    EXIT                             -> Salir
    ----------------------------------------------------
    `
    });
    break;

    case 'GET':
      if (parts[1]?.toUpperCase() === 'AUTHORS') cb({ ok: true, message: listarAutores() });
      else if (parts[1]?.toUpperCase() === 'PUBLISHERS') cb({ ok: true, message: listarEditoriales() });
      else if (parts[1]?.toUpperCase() === 'BOOKS') cb({ ok: true, message: listarLibros() });
      else cb({ ok: false, message: 'Comando GET desconocido.' });
      break;

    case 'ADD':
      if (parts[1]?.toUpperCase() === 'AUTHOR') {
      const line = parts.slice(2).join(' ');
      const partes = line.split(';').map(p => p.trim());

      if (partes.length !== 2) {
        cb({
          ok: false,
          message: '❌ Formato incorrecto. Uso: ADD AUTHOR <nombre> ; <nacionalidad>'
      });
      return;
     }

      const [nombre, nacionalidad] = partes;
      const resultado = agregarNuevoAutor(nombre, nacionalidad);
      cb({ ok: true, message: resultado });

      } else if (parts[1]?.toUpperCase() === 'PUBLISHER') {
        const args = parts.slice(2).join(' ').trim();

        let nombre, pais;

        if (args.includes(';')) {
           const partes = args.split(';').map(p => p.trim());
           nombre = partes[0];
           pais = partes[1];
      } else {
        const arr = args.split(' ');
        nombre = arr.slice(0, arr.length - 1).join(' ');
        pais = arr[arr.length - 1];
      }

      const resultado = agregarNuevaEditorial(nombre, pais);
      cb({ ok: true, message: resultado });
      
      } else if (parts[1]?.toUpperCase() === 'BOOK') {
        const lineBook = parts.slice(2).join(' ');
        const resultado = manejarAddBook(clienteId, lineBook);
        cb({ ok: true, message: resultado });
      } else cb({ ok: false, message: 'Comando ADD desconocido.' });
      break;

    case 'SEARCH':
      if (parts[1]?.toUpperCase() === 'AUTHOR') {
        const filtro = parts.slice(2).join(' ');
        const resultado = buscarAutorPorFiltro(filtro);
        cb({ ok: true, message: resultado });
      } else cb({ ok: false, message: 'Comando SEARCH desconocido.' });
      break;

    case 'DELETE':
      if (parts[1]?.toUpperCase() === 'BOOK') {
        const id = parts[2];
        if (!id) cb({ ok: false, message: 'Uso: DELETE BOOK <id>' });
        else {
          const result = eliminarLibro(id);
          cb({ ok: true, message: result });
        }
      } else cb({ ok: false, message: 'Comando DELETE desconocido.' });
      break;

    case 'EXIT':
      cb({ ok: true, message: 'Desconectando...' });
      socket.end();
      break;

    default:
      cb({ ok: false, message: 'Comando no reconocido. Usa HELP para ver opciones.' });
  }
}