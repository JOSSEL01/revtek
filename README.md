# 🛠️ Revtek - Sistema de Gestión de Servicio Técnico

**Revtek** es una aplicación web full-stack diseñada para talleres de servicio técnico. Permite administrar clientes, equipos (PC, laptops, celulares), servicios realizados, actualizaciones, limpieza, compatibilidad, usuarios y registros de actividad, además de generar reportes en PDF y visualizar estadísticas en tiempo real. Su interfaz presenta una estética oscura inspirada en terminales de sistemas operativos (estilo Termux/Linux).

## 🎓 Información Académica

* **Estudiante:** José Andrés Mamani Mollericona
* **Materia:** Desarrollo Web Backend
* **Proyecto:** Sistema de Gestión de Servicio Técnico (Frontend React + Backend NestJS + MySQL/MariaDB)
* **Año:** 2026

## 🏗️ Arquitectura del Sistema

Revtek está dividido en tres capas desacopladas que funcionan de manera consistente tanto en entorno local (Docker / Kubernetes) como en producción en la nube (Vercel + Railway):

1. **Frontend (React + Vite + TypeScript):**
   * Renderiza la interfaz web responsive estilo terminal.
   * Consume los endpoints de la API REST mediante el cliente HTTP configurado con `VITE_API_URL` (apuntando a `http://localhost:3001` en local/Kubernetes o a Railway en producción).
   * Protege rutas según el estado de sesión y el rol del usuario (`admin`, `tecnico`, `cliente`).
   * Genera reportes descargables en PDF y gráficos estadísticos a partir de los datos del sistema.

2. **Backend (NestJS + TypeORM + Swagger):**
   * Recibe y valida las peticiones HTTP provenientes del frontend en el puerto `3001`.
   * Expone documentación interactiva de los endpoints con Swagger en `/api/docs`.
   * Gestiona la autenticación de usuarios, verificación de contraseñas con `bcrypt`, control de intentos fallidos y autorización por rol.
   * Lee dinámicamente las variables de entorno (`MYSQLHOST`, `MYSQLPORT`, `MYSQLDATABASE`, `MYSQLUSER`, `MYSQLPASSWORD`) para conectarse sin cambios de código a MariaDB local o a MySQL en Railway.

3. **Base de Datos (MySQL / MariaDB):**
   * Almacena las tablas y registros persistentes del sistema (`revtek_db`).
   * Guarda contraseñas únicamente como hash `bcrypt` y mantiene el historial de registros y eliminaciones lógicas.

## 🚀 Tecnologías y Dependencias

### Frontend (`revtek/frontend`)

* **Framework y Lenguaje:** React 18, TypeScript, Vite
* **Estilos e Iconos:** Tailwind CSS, Lucide React
* **Navegación y Estado:** React Router v6, Zustand
* **Gráficos y Reportes:** Recharts, jsPDF, jspdf-autotable

### Backend (`revtek/backend`)

* **Framework:** NestJS (API REST + Swagger)
* **Persistencia y Base de Datos:** TypeORM, driver de MySQL (`mysql2`), MySQL / MariaDB
* **Seguridad:** `bcrypt` (hash y comparación de contraseñas), validación de datos y variables de entorno

### Infraestructura, Contenedores y Orquestación

* **Contenedorización:** Docker y Docker Compose (`docker-compose.yml`)
* **Orquestación:** Kubernetes (`k8s-revtek.yaml`) sobre Docker Desktop (`kubeadm`) y `kubectl`
* **Despliegue en la Nube:** Vercel (Frontend) + Railway (Backend NestJS y MySQL)

## ✨ Características Principales

* **Autenticación y Seguridad:**
  * Inicio de sesión conectado al backend con verificación de credenciales frente al hash `bcrypt`.
  * CAPTCHA matemático en el formulario de acceso.
  * Control de intentos fallidos y bloqueo temporal de cuenta tras alcanzar el límite de intentos.
  * Validación de complejidad de contraseña (requiere al menos una mayúscula, una minúscula y un número).

* **Control de Roles (`admin`, `tecnico`, `cliente`):**
  * **`admin`:** Acceso administrativo completo, incluyendo el módulo **Gestión de Usuarios** para crear, editar y administrar cuentas de técnicos y administradores.
  * **`tecnico`:** Acceso operativo para gestionar la atención, equipos y servicios del taller según los permisos del rol.
  * **`cliente`:** Cuenta creada mediante el flujo de registro público de clientes.

* **Gestión Completa (CRUD) y Auditoría:**
  * Administración de **Clientes**, **Equipos**, **Servicios**, **Actualizaciones**, **Limpieza**, **Compatibilidad**, **Usuarios** y **Logs** con eliminación lógica.
  * Exportación de reportes en PDF y gráficos estadísticos en tiempo real.

## 📂 Estructura del Proyecto

```text
revtek/
├── frontend/
│   ├── src/
│   │   ├── api/            # Cliente HTTP (api.ts) configurado con VITE_API_URL
│   │   ├── components/     # Componentes reutilizables, layout y modales
│   │   ├── features/       # Módulos funcionales (auth, users, clients, devices, services, etc.)
│   │   ├── lib/            # Utilidades (generación de PDF, validaciones)
│   │   ├── routes/         # Configuración de rutas y control de acceso por rol
│   │   ├── store/          # Estado global de sesión y autenticación (Zustand)
│   │   └── types/          # Interfaces y tipos TypeScript
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── src/
│   │   ├── app.module.ts   # Configuración TypeORM multi-entorno (local y Railway)
│   │   └── ...             # Módulos NestJS (auth, usuarios, clientes, equipos, servicios, etc.)
│   ├── Dockerfile
│   └── package.json
├── docs/
│   └── images/             # Capturas de evidencia (Docker, Kubernetes, Nube y Web)
├── docker-compose.yml      # Orquestación local de MariaDB + Backend + Frontend
├── k8s-revtek.yaml         # Manifiesto declarativo de despliegue en Kubernetes
└── README.md
```

---

## 🐳 Ejecución Local con Docker Compose

El archivo `docker-compose.yml` levanta de forma coordinada tres contenedores: `app_mariadb` (MariaDB), `nestjs_backend` (puerto `3001`) y `app_react` (puerto `5173`).

### Comandos en orden

1. **Construir las imágenes desde cero sin caché:**
   ```bash
   docker compose build --no-cache
   ```

2. **Levantar los servicios recreando contenedores y visualizando enlaces:**
   ```bash
   docker compose up --force-recreate
   ```
   *(Opcional en segundo plano: `docker compose up -d --build` y revisar estado con `docker compose ps`).*

3. **Acceder a los servicios locales:**
   * **Frontend Web (React + Vite):** `http://localhost:5173/`
   * **Backend API (NestJS):** `http://localhost:3001`
   * **Documentación Swagger:** `http://localhost:3001/api/docs`

4. **Apagar y limpiar los contenedores cuando finalices:**
   ```bash
   docker compose down
   ```

---

## ☸️ Despliegue en Kubernetes (Clúster Local)

El manifiesto `k8s-revtek.yaml` implementa el despliegue completo sobre un clúster local de **Kubernetes (`kubeadm`)** en Docker Desktop, definiendo `Deployments`, `Services (LoadBalancer)`, `initContainers` de espera para la base de datos y sondas de salud (`startupProbe`, `readinessProbe`, `livenessProbe`).

### 1. Requisitos e Instalación de Kubernetes CLI (`kubectl`)

1. Tener **Docker Desktop** en ejecución con el clúster de **Kubernetes (`kubeadm`)** creado y activo.
2. Instalar el cliente de línea de comandos `kubectl` (en Fedora / Linux):
   ```bash
   sudo dnf install kubernetes-client
   ```
3. Verificar la instalación y activar el contexto de Docker Desktop:
   ```bash
   kubectl version --client
   kubectl config use-context docker-desktop
   kubectl get nodes
   ```

### 2. Preparación de Imágenes Locales

Antes de aplicar el manifiesto (configurado con `imagePullPolicy: Never`), detén Docker Compose para liberar puertos y construye las imágenes locales:

```bash
docker compose down
docker build -t revtek-backend:latest ./backend
docker build -t revtek-frontend:latest ./frontend
```

### 3. Despliegue y Verificación en el Clúster

1. **Aplicar el manifiesto de Kubernetes:**
   ```bash
   kubectl apply -f k8s-revtek.yaml
   ```

2. **Verificar que nodos, pods y servicios estén activos:**
   ```bash
   kubectl get nodes
   kubectl get pods
   kubectl get services
   ```

3. **Inspeccionar los logs del backend para confirmar el arranque y conexión a MariaDB:**
   ```bash
   kubectl logs -l app=backend --tail=50
   ```

4. **Acceder a la aplicación desplegada en Kubernetes:**
   * **Frontend Web:** `http://localhost:5173`
   * **Backend API:** `http://localhost:3001`
   * **Documentación Swagger:** `http://localhost:3001/api/docs`
   * **Base de Datos MariaDB:** `localhost:3306`

### 4. Comandos Útiles de Mantenimiento y Limpieza

```bash
# Reiniciar el deployment del backend si se actualiza la imagen
kubectl rollout restart deployment/backend

# Ver logs de la base de datos MariaDB
kubectl logs -l app=database --tail=50

# Eliminar todos los recursos desplegados en Kubernetes
kubectl delete -f k8s-revtek.yaml --ignore-not-found
```

---

## ☁️ Despliegue en la Nube (Vercel + Railway)

El código está preparado para ejecutarse simultáneamente en producción sin modificar archivos:

1. **Base de Datos MySQL y Backend NestJS en Railway:**
   * Railway aloja la base de datos **MySQL** y el servicio **Backend (NestJS)**.
   * `app.module.ts` detecta automáticamente las variables inyectadas por Railway (`MYSQLHOST`, `MYSQLPORT`, `MYSQLDATABASE`, `MYSQLUSER`, `MYSQLPASSWORD`).
   * CORS está habilitado para aceptar peticiones desde el dominio de producción en Vercel.

2. **Frontend React en Vercel:**
   * En las variables de entorno del proyecto en Vercel se configura `VITE_API_URL` apuntando a la URL pública HTTPS del backend en Railway.
   * Cada actualización subida al repositorio despliega automáticamente tanto el backend en Railway como el frontend en Vercel.

---

## 📸 Evidencia de Despliegue

> **Nota de organización:** Guarda las capturas dentro de la carpeta `docs/images/` en la raíz del repositorio con los nombres indicados a continuación para que se visualicen automáticamente en GitHub.

### Clúster Kubernetes en Docker Desktop (`kubeadm`)
![Clúster Kubernetes en Docker Desktop](docs/images/k8s-cluster-dashboard.png)

### Estado de Nodos, Pods y Services (`kubectl`)
![Nodos Pods y Services](docs/images/k8s-nodos-pods-services.png)

### Logs del Backend NestJS en Kubernetes
![Logs del Backend en Kubernetes](docs/images/k8s-logs-backend.png)

### Aplicación Web y Swagger en Ejecución
![Aplicación Web Revtek](docs/images/revtek-web-frontend.png)
![Swagger API Docs](docs/images/revtek-swagger-docs.png)

---

## 🔑 Gestión de Cuentas y Acceso

* **Administrador inicial:** Configurado en la base de datos con `rol = 'admin'` y contraseña almacenada como hash `bcrypt`.
* **Técnicos y administradores nuevos:** Se crean desde el módulo interno **Gestión de Usuarios** estando autenticado como administrador (contraseña con al menos una mayúscula, una minúscula y un número).
* **Clientes:** Se registran a través del formulario de registro público de clientes.

## 👨‍💻 Autor

**José Andrés Mamani Mollericona**

* GitHub: [@JOSSEL01](https://github.com/JOSSEL01)

Proyecto desarrollado para la materia de Desarrollo Web Backend - 2026