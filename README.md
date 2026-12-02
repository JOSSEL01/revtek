# 🛠️ Revtek - Sistema de Gestión de Servicio Técnico

**Revtek** es una aplicación web full-stack diseñada para talleres de servicio técnico. Permite administrar clientes, equipos (PC, laptops, celulares), servicios realizados, actualizaciones, limpieza, compatibilidad, usuarios y registros de actividad, además de generar reportes en PDF y visualizar estadísticas en tiempo real. Su interfaz presenta una estética oscura inspirada en terminales de sistemas operativos (estilo Termux/Linux).

## 🎓 Información Académica

* **Estudiante:** José Andrés Mamani Mollericona
* **Materia:** Desarrollo Web Backend
* **Proyecto:** Sistema de Gestión de Servicio Técnico (Frontend React + Backend NestJS + MySQL)
* **Año:** 2026

## 🏗️ Arquitectura del Sistema

Revtek está dividido en tres capas desacopladas que trabajan en conjunto:

1. **Frontend (React + Vite + TypeScript):**
   * Renderiza la interfaz web responsive estilo terminal.
   * Consume los endpoints de la API REST mediante el cliente HTTP configurado con `VITE_API_URL`.
   * Protege rutas según el estado de sesión y el rol del usuario (`admin`, `tecnico`, `cliente`).
   * Genera reportes descargables en PDF y gráficos estadísticos a partir de los datos del sistema.

2. **Backend (NestJS + TypeORM):**
   * Recibe y valida las peticiones HTTP provenientes del frontend.
   * Gestiona la autenticación de usuarios, verificación de contraseñas con `bcrypt`, control de intentos fallidos y autorización por rol.
   * Aplica las reglas de negocio y operaciones CRUD sobre entidades como usuarios, clientes, equipos, servicios y registros.
   * Configura CORS para permitir la comunicación segura entre el frontend (local o en Vercel) y la API.

3. **Base de Datos (MySQL / MariaDB):**
   * Almacena las tablas y registros persistentes del sistema (`revtek_db` en entorno local mediante XAMPP o una instancia MySQL remota en la nube).
   * Guarda contraseñas únicamente como hash `bcrypt` y mantiene el historial de registros y eliminaciones lógicas.

## 🚀 Tecnologías y Dependencias

### Frontend (`revtek/frontend`)

* **Framework y Lenguaje:** React 18, TypeScript, Vite
* **Estilos e Iconos:** Tailwind CSS, Lucide React
* **Navegación y Estado:** React Router v6, Zustand
* **Gráficos y Reportes:** Recharts, jsPDF, jspdf-autotable

### Backend (`revtek/backend`)

* **Framework:** NestJS (API REST)
* **Persistencia y Base de Datos:** TypeORM, driver de MySQL (`mysql2`), MySQL / MariaDB
* **Seguridad:** `bcrypt` (hash y comparación de contraseñas), validación de datos y variables de entorno

## ✨ Características Principales

* **Autenticación y Seguridad:**
  * Inicio de sesión conectado al backend con verificación de credenciales frente al hash `bcrypt`.
  * CAPTCHA matemático en el formulario de acceso.
  * Control de intentos fallidos y bloqueo temporal de cuenta tras alcanzar el límite de intentos.
  * Validación de complejidad de contraseña (requiere al menos una mayúscula, una minúscula y un número).

* **Control de Roles (`admin`, `tecnico`, `cliente`):**
  * Los permisos se controlan según el rol asignado al usuario en el sistema (sin depender del dominio del correo electrónico).
  * **`admin`:** Acceso administrativo completo, incluyendo el módulo **Gestión de Usuarios** para crear, editar y administrar cuentas de técnicos y administradores.
  * **`tecnico`:** Acceso operativo para gestionar la atención, equipos y servicios del taller según los permisos del rol.
  * **`cliente`:** Cuenta creada mediante el flujo de registro público de clientes.

* **Gestión Completa (CRUD):**
  * Administración de **Clientes**, **Equipos**, **Servicios**, **Actualizaciones**, **Limpieza**, **Compatibilidad**, **Usuarios** y **Logs**.
  * Eliminación lógica (`deleted` / `deletedAt`) para conservar la trazabilidad de la información.

* **Reportes, Estadísticas y Auditoría:**
  * Exportación de reportes en PDF para Clientes, Equipos y Servicios.
  * Indicadores clave (KPIs) y gráficos estadísticos con información real.
  * Registro de actividad y accesos en el sistema.

## 📂 Estructura del Proyecto

```text
revtek/
├── frontend/
│   ├── src/
│   │   ├── api/          # Cliente HTTP y servicios que consumen la API
│   │   ├── components/   # Componentes reutilizables, layout y modales
│   │   ├── features/     # Módulos funcionales (auth, users, clients, devices, services, etc.)
│   │   ├── lib/          # Utilidades (generación de PDF, validaciones)
│   │   ├── routes/       # Configuración de rutas y control de acceso por rol
│   │   ├── store/        # Estado global de sesión y autenticación (Zustand)
│   │   └── types/        # Interfaces y tipos TypeScript
│   ├── package.json
│   └── vite.config.ts
├── backend/              # API REST en NestJS + TypeORM + MySQL
└── README.md
```

## 💻 Cómo Ejecutar el Proyecto Localmente

Sigue este orden para levantar la base de datos, el backend y el frontend en tu equipo:

### 1. Preparar la Base de Datos en XAMPP

1. Abre el panel de control de **XAMPP** e inicia el servicio **MySQL**.
2. Accede a **phpMyAdmin** (`http://localhost/phpmyadmin`) y crea o selecciona la base de datos `revtek_db`.
3. Aplica el esquema de tablas o migraciones correspondientes.
4. Verifica que exista la cuenta de administrador inicial con `rol = 'admin'`, estado activo y contraseña guardada como hash `bcrypt`.

### 2. Instalar y Ejecutar el Backend (NestJS)

1. Abre una terminal y entra al directorio del backend:

   ```bash
   cd revtek/backend
   ```

2. Instala las dependencias del backend:

   ```bash
   npm install
   ```

3. Crea y configura tu archivo de variables de entorno local (por ejemplo `.env`, sin subir credenciales al repositorio) con los parámetros de conexión a MySQL (`revtek_db` en XAMPP), secreto de autenticación y origen permitido en CORS (`http://localhost:5173`).

4. Inicia el servidor de desarrollo de NestJS:

   ```bash
   npm run start:dev
   ```

5. Revisa la salida en consola para confirmar que la aplicación inició y se conectó a MySQL sin errores.

### 3. Instalar y Ejecutar el Frontend (React + Vite)

1. Abre otra terminal y entra al directorio del frontend:

   ```bash
   cd revtek/frontend
   ```

2. Instala las dependencias del frontend:

   ```bash
   npm install
   ```

3. Configura la variable `VITE_API_URL` apuntando a la dirección local de tu backend (por ejemplo `http://localhost:3000`, según el puerto configurado en NestJS).

4. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

5. Abre `http://localhost:5173` en tu navegador.

## ☁️ Despliegue en la Nube (Producción)

Para que el sistema funcione desde cualquier navegador sin depender de XAMPP ni de mantener tu computadora encendida, se conectan tres servicios en la nube:

1. **Base de Datos MySQL en la Nube:**
   * Crea una base de datos MySQL en un proveedor en la nube (por ejemplo Railway o Aiven).
   * Crea las tablas necesarias e inserta el usuario administrador inicial con contraseña hasheada con `bcrypt`.
   * Anota los datos de conexión (`host`, `puerto`, `usuario`, `contraseña`, `base de datos`).

2. **Backend NestJS en la Nube:**
   * Sube los cambios más recientes al repositorio de Git.
   * Crea un servicio web en una plataforma de hosting para backend (por ejemplo Render o Railway) vinculada al repositorio y a la carpeta del backend.
   * Configura el comando de compilación (`npm run build`) y el comando de inicio (`node dist/main.js` o `npm run start:prod`, según `package.json`).
   * Define las variables de entorno de la base de datos remota y seguridad, asegúrate de que el servidor escuche en `process.env.PORT` y habilita CORS para el dominio de Vercel.

3. **Frontend en Vercel:**
   * En la configuración del proyecto en Vercel, agrega la variable de entorno `VITE_API_URL` con la URL pública del backend desplegado (sin barra diagonal final duplicada).
   * Ejecuta un nuevo despliegue (*Redeploy*) para que Vite incorpore la variable durante la compilación.
   * Abre el enlace de Vercel desde el navegador y comprueba que el inicio de sesión, las operaciones CRUD y la recarga de página (`F5`) funcionen correctamente.

## 🔑 Gestión de Cuentas y Acceso

* **Administrador inicial:** Se configura o registra en la base de datos con `rol = 'admin'` y contraseña hasheada mediante `bcrypt` (por ejemplo `admin@revtek.com` con la contraseña correspondiente a su hash configurado).
* **Técnicos y administradores nuevos:** Se crean desde el módulo interno **Gestión de Usuarios** (`UsersPage`) estando autenticado como administrador. La contraseña inicial asignada debe cumplir con la política de seguridad (al menos una mayúscula, una minúscula y un número, por ejemplo `Revtek123`).
* **Clientes:** Se registran a través del flujo de registro público de clientes.

## 👨‍💻 Autor

**José Andrés Mamani Mollericona**

* GitHub: [@JOSSEL01](https://github.com/JOSSEL01)

Proyecto desarrollado para la materia de Desarrollo Web Backend - 2026