// Cliente TCP para conectarse al servidor de biblioteca

import net from 'net';
import readline from 'readline';   // Usa readline para que el usuario escriba comandos en la terminal.

const PORT = 8080;

// Creamos la interfaz para leer desde consola
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Nos conectamos al servidor
const client = net.createConnection({ port: PORT }, () => {
  console.log(`✅ Conectado al servidor en puerto ${PORT}`);
  console.log('👉 Conectado al servidor de biblioteca. Envía HELP para ver los comandos disponibles.');
});

// Cuando el servidor responde
client.on('data', (data) => {
  const text = data.toString();

  // Como el servidor siempre debería mandar JSON válido, lo intentamos parsear.
  if (text.startsWith('{') || text.startsWith('[')) {
    const response = JSON.parse(text); // si llega mal, Node lanza error y se corta
    console.log('📨 Respuesta del servidor:', response);
  } else {
    console.log('⚠️ Mensaje recibido: ', text);
  }
});

// Si el servidor se desconecta
client.on('end', () => {
  console.log('❌ Desconectado del servidor');
  rl.close();
});

// Si ocurre un error de conexión
client.on('error', (err) => {
  console.log('⚠️ Error en el cliente:', err.message);
});

// Leer lo que escribe el usuario en consola y enviarlo al servidor
rl.on('line', (input) => {
  if (input.trim().toLowerCase() === 'salir') {
    console.log('👋 Cerrando conexión...');
    client.end();
  } else {
    client.write(input + '\n'); // Importante el "\n" porque el server procesa por línea
  }
});