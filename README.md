# Pizys

## 🎯 Propósito del Proyecto
Pizys es un sistema diseñado para la gestión y administración de una pizzería. Su objetivo de negocio principal es centralizar y automatizar el control del menú de pizzas, la gestión de inventario de ingredientes y la administración del personal. Al implementar un sólido control de acceso basado en roles (RBAC), garantiza que las operaciones diarias del restaurante sean manejadas de forma segura y eficiente por los distintos niveles de empleados y administradores.

## 💻 Descripción Técnica
Una aplicación web full-stack que integra **React + Vite** en el frontend y un servidor **Apollo GraphQL con Express y Node.js** en el backend.

## 🚀 Tecnologías Principales

- **Frontend**: React 19, Vite, SWC.
- **Backend**: Node.js, Express, Apollo Server, GraphQL.
- **Base de Datos**: PostgreSQL con Sequelize ORM.
- **Seguridad y Autenticación**: JWT (JSON Web Tokens), `bcryptjs`, y un sistema de Control de Acceso Basado en Roles (RBAC) mediante directivas personalizadas de GraphQL (`@requireAuth`, `@requirePermissions`, `@requireOwner`).

## 📋 Requisitos Previos

- Node.js (v16 o superior recomendado)
- PostgreSQL
- Variables de entorno configuradas (`.env`)

## ⚙️ Instalación

1. Clona el repositorio e ingresa al directorio del proyecto.
2. Instala las dependencias de NPM:
   ```bash
   npm install
   ```

## 🔐 Configuración de la Base de Datos y Entorno

1. Crea un archivo `.env` en la raíz del proyecto. Deberá contener las variables necesarias para la conexión a la base de datos y la firma de los JWT:
   ```env
   PORT=4000
   NODE_ENV=development
   # Agrega aquí tus credenciales de PostgreSQL y el secreto JWT
   ```
2. **Importante**: La sincronización automática de la base de datos a través de Sequelize está deshabilitada para evitar conflictos con vistas o tablas existentes. Utiliza los scripts SQL proporcionados para crear y actualizar las tablas necesarias (como el sistema RBAC).

## 🏃‍♂️ Ejecución del Proyecto

El proyecto utiliza `concurrently` para correr el backend y el frontend al mismo tiempo con un solo comando.

Para iniciar en modo desarrollo:
```bash
npm run dev
```

Esto iniciará:
- **Servidor GraphQL Backend**: Disponible en `http://localhost:4000/graphql` (con Apollo Playground activo en desarrollo).
- **Frontend Vite**: Disponible en su puerto habitual (generalmente `http://localhost:5173`).

## 📜 Scripts Disponibles

En el directorio del proyecto, puedes ejecutar los siguientes comandos:

- `npm run dev`: Ejecuta de manera concurrente Vite y el servidor de Node (`server.cjs`).
- `npm run build`: Crea la versión optimizada de producción del frontend con Vite.
- `npm run lint`: Ejecuta ESLint para analizar el código en busca de problemas.
- `npm run preview`: Previsualiza localmente el build generado para producción.
