# Punto Co - E-Commerce Premium

Este proyecto es una plataforma de comercio electrónico de alta gama para tecnología y accesorios, construida con una arquitectura moderna de Angular en el frontend y Node.js con PostgreSQL en el backend.

## 🚀 Estructura del Proyecto

- `/ecommerce-angular`: Aplicación frontend desarrollada en Angular 18+ con Signals y diseño minimalista.
- `/backend`: API REST desarrollada en Node.js, Express y PostgreSQL.

## 🛠️ Requisitos Previos

- Node.js (v18 o superior)
- PostgreSQL (v14 o superior)
- Angular CLI (`npm install -g @angular/cli`)

## 💻 Configuración del Backend

1. Navega a la carpeta backend:
   ```bash
   cd backend
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Configura las variables de entorno en un archivo `.env`:
   ```env
   DB_USER=tu_usuario
   DB_HOST=localhost
   DB_NAME=punto_co
   DB_PASSWORD=tu_password
   DB_PORT=5432
   JWT_SECRET=tu_secreto_super_seguro
   ```
4. Ejecuta el script de migración para crear las tablas y datos iniciales:
   ```bash
   node create_tables.js
   node seed.js
   ```
5. Inicia el servidor:
   ```bash
   node server.js
   ```

## 🌐 Configuración del Frontend

1. Navega a la carpeta frontend:
   ```bash
   cd ecommerce-angular
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```
4. Abre [http://localhost:4200](http://localhost:4200) en tu navegador.

## 🧪 Credenciales de Prueba

Para probar el flujo completo (Login -> Carrito -> Checkout):

- **Usuario:** `test@example.com`
- **Contraseña:** `password123`

## 🎨 Diseño Visual
El proyecto sigue una estética **High-End Minimalist**:
- Tipografía: Cabinet Grotesk (Display) y Satoshi (Cuerpo).
- Paleta: Monocromática (Blanco/Negro) con acento Stone (#8B7E74).
- Sin gradientes, sin sombras pesadas, enfoque en la tipografía y el contraste.

## 🔒 Seguridad
- Autenticación basada en JWT.
- Rutas protegidas por Guards (`/checkout`, `/cuenta`).
- Manejo de expiración de sesión automático.
- Los datos sensibles de tarjetas no se persisten en el servidor.
