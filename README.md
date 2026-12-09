# 🛠️ Revtek - Sistema de Gestión de Servicio Técnico

**Revtek** es una aplicación web full-stack diseñada para talleres de servicio técnico. Permite administrar clientes, equipos (PC, laptops, celulares), servicios realizados, actualizaciones, limpieza, compatibilidad, usuarios y registros de actividad, además de gestionar solicitudes de soporte remoto con validación CAPTCHA y notificaciones por correo, generar reportes en PDF, consultar un asistente técnico con IA y visualizar estadísticas en tiempo real. Su interfaz presenta una estética oscura inspirada en terminales de sistemas operativos (estilo Termux/Linux) y es completamente adaptable a dispositivos móviles.

---

## 🎓 Información Académica y Enlaces Principales

* **Estudiante:** José Andrés Mamani Mollericona
* **Materia:** Desarrollo Web Backend
* **Proyecto:** Sistema de Gestión de Servicio Técnico (Frontend React + Backend NestJS + MySQL/MariaDB + Agente IA)
* **Año:** 2026
* **Repositorio GitHub:** [https://github.com/JOSSEL01/revtek](https://github.com/JOSSEL01/revtek)
* **Frontend en Producción (Vercel):** `https://revtek.vercel.app/`
* **Backend API y Swagger en Producción (Railway):** `https://revtek-production.up.railway.app` / `https://revtek-production.up.railway.app/api/docs`

---

## 📋 Cumplimiento de Requisitos del Proyecto (Rúbrica)

| # | Requisito Solicitado | Implementación en Revtek |
| :---: | :--- | :--- |
| **1** | **Objetivo bien definido** | Sistema integral para la gestión operativa de talleres de servicio técnico (clientes, recepción de equipos, diagnósticos, servicios, limpieza, actualizaciones, soporte remoto y reportes). |
| **2** | **Menú de navegación** | Menú lateral responsive (colapsable en móvil) con navegación filtrada dinámicamente según el rol del usuario autenticado (`admin`, `tecnico`, `cliente`). |
| **3** | **CRUD con eliminación lógica** | Operaciones completas de creación, lectura, edición y eliminación lógica (`deleted` / `deletedAt`) en Clientes, Equipos, Servicios, Usuarios y demás módulos para conservar trazabilidad. |
| **4** | **Frontend en React** | Desarrollado con **React 18**, **TypeScript**, **Vite**, **Tailwind CSS** y **Zustand**. |
| **5** | **Backend en NestJS** | API REST modular desarrollada con **NestJS**, **TypeORM** y **MySQL / MariaDB**. |
| **6** | **Validaciones en campos de entrada** | Validación tanto en formularios del frontend como mediante DTOs y `ValidationPipe` en los endpoints de NestJS. |
| **7** | **Reporte en PDF** | Exportación de reportes descargables en formato PDF (Clientes, Equipos, Servicios y resúmenes) usando **jsPDF** y **jspdf-autotable**. |
| **8** | **Gráfico estadístico** | Dashboard con indicadores clave (KPIs) y gráficos estadísticos interactivos construidos con **Recharts**. |
| **9** | **Validación de contraseña (débil/intermedia/fuerte) y encriptación** | Indicador visual en tiempo real de fortaleza de contraseña (débil, intermedia, fuerte) y almacenamiento encriptado en base de datos mediante **bcrypt**. |
| **10** | **Autenticación, permisos, solicitud remota y CAPTCHA** | Inicio de sesión con validación de credenciales, control de acceso por roles (`admin`, `tecnico`, `cliente`), modal de **Solicitud Remota** (`POST /auth/soporte-remoto`) con notificaciones vía **Brevo** (`SOPORTE_EMAIL`) y **CAPTCHA de un solo uso firmado con HMAC (`CaptchaService` + `GET /auth/captcha`)** dibujado en `<canvas>` (`TerminalCaptcha`) para login y soporte remoto. |
| **11** | **Bloqueo tras 3 intentos fallidos** | Control de intentos fallidos limitado a **3 intentos**; al superarlo, la cuenta se bloquea temporalmente y vuelve a habilitarse tras cumplir el tiempo de espera. |
| **12** | **Recuperación de contraseña olvidada** | Flujo en dos pasos con **Brevo** (`MailService` + `BREVO_API_KEY`): solicitud de enlace con token temporal con expiración (`POST /auth/recuperar-password` hacia `/reset-password?token=...` usando `FRONTEND_URL`) y cambio de contraseña validado (`POST /auth/restablecer-password`) con hash **bcrypt** y correo de confirmación. |
| **13** | **Log de acceso (usuario, IP, evento, browser, fecha/hora)** | Módulo de auditoría (`/logs`) que registra automáticamente cada evento de `ingreso` y `salida`, almacenando usuario, dirección IP, navegador (`User-Agent`), fecha y hora exacta. |
| **14** | **Funcionamiento en dispositivo móvil** | Interfaz *responsive* diseñada con Tailwind CSS con menú adaptable, tablas desplazables y tarjetas optimizadas para pantallas de teléfonos móviles y tablets. |
| **15** | **Documentación API con Swagger** | Documentación interactiva generada con **Swagger (`@nestjs/swagger`)** disponible en `/api/docs` tanto en local como en producción. |
| **16** | **Subido a GitHub** | Código fuente completo versionado y publicado en GitHub (`https://github.com/JOSSEL01/revtek`). |
| **17** | **Desplegado en plataforma gratuita** | Frontend publicado en **Vercel** y Backend + Base de Datos MySQL desplegados en **Railway**. |
| **18** | **Implementación sobre Docker** | Contenedorización completa con `Dockerfile` para frontend y backend y orquestación mediante `docker-compose.yml` con MariaDB. |
| **19** | **Implementación sobre Kubernetes** | Despliegue orquestado mediante el manifiesto `k8s-revtek.yaml` sobre un clúster local de Kubernetes (`kubeadm` en Docker Desktop) con `Deployments`, `Services (LoadBalancer)`, `Secret` para credenciales y sondas de salud. |
| **20** | **Agente inteligente (Opcional)** | Implementado mediante `AiAgentModule` (NestJS) y `AiAgentWidget` (React): asistente técnico en español con contexto en vivo de clientes, equipos y servicios del taller, respaldado por Groq (`llama-3.1-8b-instant` con selección dinámica de modelos disponibles) y clave protegida por variable de entorno / Kubernetes `Secret`. |

---

## 🏗️ Arquitectura del Sistema

Revtek está dividido en tres capas desacopladas que funcionan de manera consistente tanto en entorno local (**Docker** / **Kubernetes**) como en producción en la nube (**Vercel + Railway**):

1. **Frontend (React + Vite + TypeScript):**
   * Renderiza la interfaz web responsive estilo terminal (desktop y móvil), incluyendo el flujo de recuperación y restablecimiento de contraseña (`/forgot-password` y `/reset-password`), el modal de **Solicitud Remota** con verificación CAPTCHA y el widget flotante **Revtek AI** en la vista autenticada.
   * Renderiza el componente `TerminalCaptcha` sobre `<canvas>` con ruido visual, obteniendo el reto firmado desde `GET /auth/captcha` y enviando `captchaToken` y `captchaRespuesta` tanto en `POST /auth/login` como en `POST /auth/soporte-remoto`.
   * Consume los endpoints de la API REST mediante `src/api/api.ts` usando `VITE_API_URL` (`http://localhost:3001` en local/Kubernetes o la URL HTTPS de Railway en Vercel).
   * Protege rutas según sesión y rol (`admin`, `tecnico`, `cliente`).

2. **Backend (NestJS + TypeORM + Swagger):**
   * Expone la API REST en el puerto `3001` y su documentación Swagger en `/api/docs`.
   * Gestiona la generación y validación criptográfica HMAC de retos CAPTCHA (`CaptchaService`), autenticación, hash `bcrypt`, bloqueo por 3 intentos, envío de notificaciones y confirmaciones de soporte remoto (`POST /auth/soporte-remoto`), recuperación de contraseña con tokens temporales y envío de correos vía **Brevo** (`MailService`), registro de logs de auditoría (usuario, IP, evento `ingreso`/`salida`, navegador, fecha y hora) y el endpoint del agente inteligente (`AiAgentModule`).
   * Lee dinámicamente las variables de entorno (`MYSQLHOST`, `MYSQLPORT`, `MYSQLDATABASE`, `MYSQLUSER`, `MYSQLPASSWORD`, `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`, `SOPORTE_EMAIL`, `CAPTCHA_SECRET`, `FRONTEND_URL` y `GROQ_API_KEY`) para conectarse sin cambios de código a MariaDB local o a MySQL en Railway.

3. **Base de Datos (MySQL / MariaDB):**
   * Almacena las entidades del sistema (`revtek_db`), incluyendo campos de token de recuperación (`resetToken`, `resetTokenExpires`), contraseñas encriptadas con `bcrypt` y borrado lógico.

---

## 📂 Estructura del Proyecto

```text
revtek/
├── frontend/
│   ├── src/
│   │   ├── api/            # Cliente HTTP (api.ts) configurado con VITE_API_URL y servicios (auth.service.ts)
│   │   ├── components/     # Componentes reutilizables, TerminalCaptcha.tsx, menú responsive, modales y AiAgentWidget.tsx
│   │   ├── features/       # Módulos funcionales (auth con LandingPage, LoginPage, ForgotPasswordPage y ResetPasswordPage, users, clients, devices, services, logs, etc.)
│   │   ├── lib/            # Utilidades (generación de PDF con jsPDF, validaciones)
│   │   ├── routes/         # Configuración de rutas y control de acceso por rol
│   │   ├── store/          # Estado global de sesión y autenticación (Zustand)
│   │   └── types/          # Interfaces y tipos TypeScript
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── src/
│   │   ├── ai-agent/       # Módulo del asistente técnico Revtek AI
│   │   ├── app.module.ts   # Configuración TypeORM multi-entorno (local y Railway)
│   │   ├── auth/           # Login, CaptchaService (HMAC), soporte remoto, bloqueo 3 intentos, MailService (Brevo) y recuperación de contraseña
│   │   ├── logs/           # Registro de accesos (usuario, IP, ingreso/salida, browser, fecha/hora)
│   │   └── ...             # Módulos CRUD (usuarios, clientes, equipos, servicios, reportes)
│   ├── Dockerfile
│   └── package.json
├── docs/
│   └── images/             # Capturas de evidencia (Docker, Kubernetes, Vercel, Railway, Móvil y Revtek AI)
├── docker-compose.yml      # Orquestación local de MariaDB + Backend + Frontend
├── k8s-revtek.yaml         # Manifiesto declarativo de despliegue en Kubernetes
└── README.md
```

---

## 🐳 1. Implementación sobre Docker (Docker Compose)

El archivo `docker-compose.yml` levanta de forma coordinada tres contenedores: `app_mariadb` (MariaDB), `nestjs_backend` (puerto `3001`) y `app_react` (puerto `5173`). Las credenciales sensibles y URLs de entorno (`GROQ_API_KEY`, `BREVO_API_KEY`, `SOPORTE_EMAIL`, `CAPTCHA_SECRET`, `FRONTEND_URL`) se cargan desde un archivo `.env` local ignorado por Git (nunca se escriben en el repositorio).

### Comandos en orden

1. **Preparar el archivo `.env` local (fuera de Git) y construir las imágenes sin caché:**
   ```bash
   # En .env (no versionado):
   # GROQ_API_KEY=tu_clave_de_groq
   # BREVO_API_KEY=tu_clave_de_brevo
   # SOPORTE_EMAIL=correo_destino_soporte@ejemplo.com
   # CAPTCHA_SECRET=clave_secreta_hmac_captcha
   # FRONTEND_URL=http://localhost:5173
   docker compose build --no-cache
   ```

2. **Levantar los servicios recreando contenedores:**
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

## ☸️ 2. Implementación sobre Kubernetes (Clúster Local)

El manifiesto `k8s-revtek.yaml` implementa el despliegue completo sobre un clúster local de **Kubernetes (`kubeadm`)** en Docker Desktop, definiendo `Deployments`, `Services (LoadBalancer)`, `initContainers` de espera para MariaDB, referencia a `Secret` para credenciales y sondas de salud (`startupProbe`, `readinessProbe`, `livenessProbe`).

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

### 2. Preparación de Imágenes Locales y Secretos

Antes de aplicar el manifiesto (configurado con `imagePullPolicy: Never`), detén Docker Compose para liberar puertos, crea o actualiza los secretos en el clúster sin poner claves en los archivos YAML y construye las imágenes locales:

```bash
docker compose down
kubectl create secret generic gemini-secret --from-literal=GEMINI_API_KEY="TU_CLAVE_DE_GROQ" --dry-run=client -o yaml | kubectl apply -f -
kubectl create secret generic brevo-secret --from-literal=BREVO_API_KEY="TU_CLAVE_DE_BREVO" --dry-run=client -o yaml | kubectl apply -f -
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
# Reiniciar el deployment del backend si se actualizó la imagen o los secretos
kubectl rollout restart deployment/backend

# Ver logs de la base de datos MariaDB
kubectl logs -l app=database --tail=50

# Eliminar todos los recursos desplegados en Kubernetes
kubectl delete -f k8s-revtek.yaml --ignore-not-found
```

---

## ☁️ 3. Despliegue en la Nube (Vercel + Railway)

El sistema está desplegado en producción conectando **Vercel** (Frontend) con **Railway** (Backend NestJS + Base de Datos MySQL).

### 1. Base de Datos MySQL y Backend NestJS en Railway
* En **Railway** se aprovisiona el servicio **MySQL** y el servicio **Backend (NestJS)** conectado directamente al repositorio de GitHub (`root directory: backend`).
* Railway inyecta automáticamente las variables de conexión (`MYSQLHOST`, `MYSQLPORT`, `MYSQLDATABASE`, `MYSQLUSER`, `MYSQLPASSWORD`) que `backend/src/app.module.ts` lee por defecto, además de `GROQ_API_KEY`, `BREVO_API_KEY`, `SOPORTE_EMAIL`, `CAPTCHA_SECRET` y `FRONTEND_URL=https://revtek.vercel.app/` configuradas en las variables del servicio del backend.
* El servidor inicia en `process.env.PORT` con CORS habilitado para permitir peticiones desde el dominio de Vercel y expone Swagger en `/api/docs`.

### 2. Frontend React en Vercel
* En **Vercel** se importa el repositorio de GitHub configurando como directorio raíz `frontend`.
* En **Settings → Environment Variables** se define:
  ```env
  VITE_API_URL=https://revtek-production.up.railway.app
  ```
* Tras ejecutar *Redeploy*, Vite compila la aplicación apuntando directamente al backend en Railway y permite navegar y recargar rutas (`F5`) sin errores.

---

## 🔑 Cuenta de Acceso (Administrador)

Para ingresar y administrar todo el sistema (incluyendo la gestión de usuarios, técnicos, clientes, equipos, servicios, logs, reportes y el asistente Revtek AI):

* **Rol:** `admin`
* **Correo:** `admin@revtek.com`
* **Contraseña:** `Admin1234`

---

## 📸 Evidencia de Despliegue y Funcionamiento

> **Nota de organización:** Guarda las capturas dentro de la carpeta `docs/images/` en la raíz del repositorio con los nombres indicados a continuación para que se visualicen automáticamente en GitHub (sin mostrar claves secretas).

### 1. Clúster Kubernetes en Docker Desktop (`kubeadm`)
![Clúster Kubernetes en Docker Desktop](docs/images/k8s-cluster-dashboard.png)

### 2. Estado de Nodos, Pods y Services (`kubectl`)
![Estado de Nodos, Pods y Services](docs/images/k8s-nodos-pods-services.png)

### 3. Logs del Backend NestJS en Kubernetes
![Logs del Backend en Kubernetes](docs/images/k8s-logs-backend.png)

### 4. Despliegue en la Nube Railway
![Panel de Railway Backend y MySQL](docs/images/railway-deploy.png)

### 5. Despliegue en la Nube Vercel
![Panel de Vercel Frontend](docs/images/vercel-deploy.png)

### 6. Aplicación Web
![Interfaz Principal Revtek](docs/images/revtek-web-frontend.png)

### 7. Aplicación Swagger
![Documentación Swagger API](docs/images/revtek-swagger-docs.png)

### 8. Aplicación Vista Móvil
![Vista Responsive en Dispositivo Móvil](docs/images/revtek-mobile-view.png)

### 9. Agente Inteligente Revtek AI
![Asistente Técnico Revtek AI](docs/images/revtek-ai-agent.png)

---

## 👨‍💻 Autor

**José Andrés Mamani Mollericona**

* GitHub: [@JOSSEL01](https://github.com/JOSSEL01)

Proyecto desarrollado para la materia de Desarrollo Web Backend - 2026