# 📚 BOOK-API - Sistema de Gestión de Biblioteca

**BOOK-API** es una aplicación en Node.js que permite gestionar libros, autores y editoriales a través de un menú interactivo tipo consola.  
Diseñada para ser modular, intuitiva y extensible, siguiendo buenas prácticas de programación y patrón MVC.

---

## 📝 Funcionalidades

### 👤 Autores
- 📋 Listar todos los autores registrados.
- 🔎 Buscar autores por nombre o nacionalidad.
- ➕ Agregar nuevos autores con validación de duplicados.

### 🏢 Editoriales
- 📋 Listar todas las editoriales.
- ➕ Agregar nuevas editoriales evitando duplicados.
- Normalización de nombres y países (mayúsculas y sin acentos).

### 📖 Libros
- 📋 Listar todos los libros con su autor, editorial y año de publicación.
- ➕ Agregar nuevos libros; si el autor o la editorial no existen, la aplicación guía al usuario para crearlos.
- 🗑️ Eliminar libros por ID.
- Validación completa de formato y datos ingresados.

### 🖥️ Interfaz
- Menú de comandos interactivo tipo consola.
- Comandos claros y consistentes, con separación por `;` en campos múltiples (como en `ADD BOOK` y `ADD PUBLISHER`).
- Mensajes de error claros y amigables.

---

## ⚙️ Requisitos

- Node.js >= 18
- Sistema operativo: Windows, MacOS o Linux
- Editor recomendado: VSCode

---

## 🚀 Instalación

1. Clonar el repositorio:
```bash
git clone https://github.com/tuusuario/book-api.git
Entrar en la carpeta del proyecto:

bash
Copiar código
cd book-api
Instalar dependencias:

bash
Copiar código
npm install
Ejecutar la aplicación:

bash
Copiar código
node server.js

🖥️ Comandos Disponibles
Comando	Descripción
HELP	Muestra el menú de comandos.
GET AUTHORS	Listar todos los autores.
ADD AUTHOR <nombre> ; <nacionalidad>	Agregar un autor nuevo.
SEARCH AUTHOR <nombre o nacionalidad>	Buscar autores por filtro.
GET PUBLISHERS	Listar todas las editoriales.
ADD PUBLISHER <nombre> ; <pais>	Agregar una editorial nueva.
GET BOOKS	Listar todos los libros.
ADD BOOK <titulo> ; <autor> ; <editorial> ; <anio>	Agregar un libro nuevo.
DELETE BOOK <id>	Eliminar un libro por ID.
EXIT	Salir de la aplicación.

🗂️ Estructura del Proyecto
bash
Copiar código
book-api/
│
├─ controllers/       # Lógica de control (autores, editoriales, libros)
├─ models/            # Datos y operaciones CRUD
├─ views/             # Formateo de salida y presentaciones
├─ utils/             # Funciones utilitarias (normalización, ID, etc.)
├─ services/          # Manejo de flujos de conversación y sesiones
├─ server.js          # Punto de entrada de la aplicación
└─ README.md          # Documentación del proyecto

✨ Características Destacadas
Flujo interactivo de alta de libros que guía al usuario si autor o editorial no existen.

Validaciones robustas para evitar errores de formato o duplicados.

Normalización de nombres y países.

Listados legibles y separados por líneas para fácil lectura en consola.

Compatible con Windows, MacOS y Linux.

🔧 Próximas Mejoras
Soporte para bases de datos externas (MySQL, MongoDB).

Exportación e importación de datos en JSON o CSV.

Interfaz web o REST API para consultar los datos.

Autenticación y permisos de usuarios.

📄 Licencia
MIT License - Libre para usar y modificar.

👤 Autor
Veronica Muzzio
Proyecto desarrollado como ejercicio de práctica en Node.js y JavaScript, aplicando MVC y buenas prácticas.