# 🛠️ Revtek - Sistema de Gestión de Servicio Técnico

**Revtek** es una aplicación web full-stack diseñada para talleres de servicio técnico. Permite gestionar clientes, equipos (PC, laptops, celulares), servicios realizados, actualizaciones, limpieza, compatibilidad, usuarios y logs, además de generar reportes en PDF y visualizar estadísticas en tiempo real, todo con una interfaz oscura inspirada en terminales de sistemas operativos (estilo Termux/Linux).

## 🎓 Información Académica

- **Estudiante:** José Andrés Mamani Mollericona
- **Materia:** Desarrollo Web Backend
- **Proyecto:** Sistema de Gestión de Servicio Técnico (Frontend React + Backend NestJS + MySQL)

## 🚀 Tecnologías Utilizadas

### Frontend
- **React 18** + **TypeScript**
- **Vite** (Build tool)
- **Tailwind CSS** (Estilos y diseño responsive)
- **React Router v6** (Navegación protegida por sesión y rol)
- **Zustand** (Estado global de autenticación y aplicación)
- **Recharts** (Gráficos estadísticos)
- **jsPDF + jspdf-autotable** (Generación de reportes PDF)
- **Lucide React** (Iconografía)

### Backend y Base de Datos
- **NestJS** (API REST)
- **MySQL / MariaDB** (XAMPP en entorno local / Instancia MySQL remota en la nube)
- **TypeORM**
- **bcrypt** (Hash seguro de contraseñas)

## ✨ Características Principales

- **Autenticación y Control de Roles:**
  - Inicio de sesión integrado con el backend, validación de credenciales, CAPTCHA matemático y control de intentos fallidos.
  - Roles **`admin`**, **`tecnico`** y **`cliente`**, gestionados mediante campos de rol en la base de datos.
  - Registro público orientado a clientes y módulo interno de **Gestión de Usuarios** para crear y administrar cuentas de técnicos y administradores.
- **Gestión Completa (CRUD):**
  - Clientes, Equipos, Servicios, Actualizaciones, Limpieza, Compatibilidad y Usuarios, con soporte de borrado lógico (`deletedAt` / `deleted`).
- **Reportes y Estadísticas:**
  - Generación de PDFs de Clientes, Equipos y Servicios con diseño personalizado.
  - KPIs y gráficos estadísticos construidos con datos reales del sistema.
- **Auditoría e Interfaz:**
  - Registro de actividad y logs de acceso/operación con detección de dispositivo.
  - Interfaz oscura estilo terminal (Termux/Linux) con acentos en verde neón y diseño responsive.

## 📂 Estructura del Proyecto

```text
revtek/
├── frontend/
│   ├── src/
│   │   ├── api/          # Cliente HTTP y servicios conectados a la API
│   │   ├── components/   # Componentes reutilizables (UI, Layout, Modales)
│   │   ├── features/     # Módulos de la aplicación (auth, users, clients, devices, services, etc.)
│   │   ├── lib/          # Utilidades (PDF, validadores)
│   │   ├── routes/       # Configuración de rutas protegidas
│   │   ├── store/        # Estado global (Zustand)
│   │   └── types/        # Interfaces y tipos TypeScript
│   ├── package.json
│   └── vite.config.ts
├── backend/              # API REST en NestJS + TypeORM + MySQL
└── README.md
```

## 🚀 Cómo Ejecutar el Proyecto Localmente

### 1. Base de datos (XAMPP / MySQL)
1. Inicia **MySQL** en XAMPP y crea la base de datos `revtek_db`.
2. Aplica las tablas o migraciones correspondientes y asegúrate de tener un usuario administrador inicial (`rol = 'admin'`) con su contraseña hasheada mediante `bcrypt`.

### 2. Backend (NestJS)
```bash
cd revtek/backend
npm install
# Configura tus variables de entorno de base de datos, autenticación y CORS
npm run start:dev
```

### 3. Frontend (React + Vite)
```bash
cd revtek/frontend
npm install
# Configura VITE_API_URL apuntando a la URL de tu backend local (ej. http://localhost:3000)
npm run dev
```

4. Abre `http://localhost:5173` en tu navegador.

## 🌐 Despliegue en la Nube

- **Frontend:** Desplegado en **Vercel** (`VITE_API_URL` apuntando a la URL pública del backend en la nube).
- **Backend:** Servicio web en la nube (por ejemplo Render o Railway) conectado al repositorio de Git, compilando con `npm run build` y sirviendo la API NestJS con CORS habilitado para el dominio de Vercel.
- **Base de Datos:** Instancia **MySQL** en la nube (por ejemplo Railway o Aiven) configurada en las variables de entorno del backend.

## 🔑 Acceso y Cuentas

- **Administrador:** Se configura inicialmente en la base de datos con `rol = 'admin'` y contraseña hasheada con `bcrypt`.
- **Técnico / Administrador adicional:** Se crean desde el módulo interno **Gestión de Usuarios** (asignando una contraseña inicial que cumpla con mayúscula, minúscula y número, por ejemplo `Revtek123`).
- **Cliente:** Se registra desde el portal de registro de clientes.

## 👨‍💻 Autor

**José Andrés Mamani Mollericona**
- GitHub: [@JOSSEL01](https://github.com/JOSSEL01)

Proyecto desarrollado para la materia de Desarrollo Web Backend - 2026