# MarketOps - Plataforma de Monitoreo y Gestión de Equipos

Plataforma web realizada por el Grupo 7 para el ramo Desarrollo Web y Móvil. Este sistema centraliza y visibiliza el estado operativo de los equipos (cajas, balanzas e impresoras) en las 12 sucursales de la cadena de supermercados MarketOps, optimizando la gestión del equipo de soporte técnico y encargados de tienda.

---

## Integrantes
Integrante 1: Darien Corsi (administración de la base de datos en MongoDB)
Integrante 2: Benjamin Doren (administración de la instancia de despliegue)
Integrante 3: Catalina Órdenes

---

## Descripción del Proyecto y Permisos
MarketOps permite a los encargados de sucursal y al equipo de soporte técnico supervisar la disponibilidad de los equipos, visualizar alertas de fallas y gestionar el estado operativo de los dispositivos de forma centralizada:
- **Pantalla de Inicio de Sesión (Index):** Accesible para todos los usuarios. Cuenta con autenticación validada contra la base de datos para ingresar según el rol asignado.
- **Panel General de Sucursales:** Orientado a técnicos de soporte y administradores para visualizar las 12 sucursales en cuadrícula y detectar alertas de fallas de forma inmediata.
- **Detalle de Sucursal:** Vista específica para técnicos, administradores y el encargado del local correspondiente (restringido a su sucursal), permitiendo aislar la información y revisar el listado exacto de equipos.

---

## Entrega 1 (Hito 1) - Maqueta Visual
En la primera entrega se desarrolló la maquetación inicial basada en HTML5 semántico y CSS estático:
- Maquetación base de la pantalla de inicio de sesión, panel de sucursales y detalle.
- Estructuración de navegación e interfaces por rol.
- Carga funcional en servidor web y control de versiones mediante repositorio público en GitHub.

---

## Entrega 2 (Hito 2) - Frontend Dinámico

### Descripción de la Entrega 2
En este Hito 2 la plataforma evolucionó hacia una aplicación de una sola página (SPA) interactiva desarrollada en React. Se implementó el control de estado dinámico para actualizar métricas en tiempo real y el flujo obligatorio de cambio de disponibilidad técnica en equipos.

### Cambios y Mejoras respecto a la Entrega 1
- **Migración a React:** Transformación del marcado estático a componentes reutilizables por responsabilidad (`Login.jsx`, `DetalleSucursal.jsx`, `SucursalCard.jsx`).
- **Manejo de Estado Dinámico (`useState`):** Gestión de datos de sucursales y equipos desde JavaScript, actualizando métricas sin recargar la página.
- **Navegación y Filtrado:** Pestañas interactivas para segmentar sucursales (*Todas*, *Con fallas*, *Sin fallas*) y vista individual por tienda.
- **Flujo con Modal y Validación Obligatoria:** Al cambiar el estado de un equipo se despliega un modal con un formulario que exige **ingresar obligatoriamente el motivo del cambio** antes de guardar.
- **Actualización Reflejada:** El cambio de estado y la observación se actualizan de forma inmediata tanto en la vista de detalle como en el listado general.
- **Diseño Responsivo:** Hoja `style.css` unificada y probada en resoluciones de 390px, 768px y 1366px.

---

## Entrega 3 (Hito 3) - Integración Full-Stack y Persistencia

### Descripción de la Entrega 3
En este Hito 3 la plataforma evolucionó hacia una arquitectura Full-Stack conectando el frontend en React con un servidor API REST en Node.js/Express y una base de datos en MongoDB, logrando persistencia real de los datos y control de acceso por rol.

### Cambios y Mejoras respecto a la Entrega 2
- **Backend API REST (`backend/index.js`):** Servidor en Node.js y Express con endpoints para autenticación (`POST /api/login`, `POST /api/logout`), consulta de sucursales (`GET /api/sucursales`) y actualización de estados de equipos (`PATCH /api/sucursales/:id`).
- **Base de Datos y Persistencia (MongoDB / Mongoose):** Modelado de las colecciones `Usuarios` y `Equipos` para almacenar sucursales, equipos y fallas de forma persistente tras recargar la página o reiniciar el servidor. Base de datos gestionada por Darien Corsi.
- **Validación y Seguridad:** Validación en el servidor de los arreglos recibidos y del motivo obligatorio al reportar una falla, protección de credenciales y aislamiento de variables sensibles en `.env`.
- **Integración con React y Roles:** Conexión mediante `fetch` desde los componentes (`App.jsx`, `Login.jsx`, `Dashboard.jsx`, `DetalleSucursal.jsx`), control de vistas por rol (`Administrador`, `Encargado`, `Tecnico`) e indicadores visuales de carga y error.

### Infraestructura y Ejecución Local
- **Instancia y Base de Datos:** La instancia de la aplicación está a cargo de Benjamin Doren y la base de datos en MongoDB está a cargo de Darien Corsi.
1. **Backend:** Ingresar a la carpeta `backend/`, configurar el archivo `.env` con `MONGODB_URI` y `PORT=3000`, instalar dependencias (`npm install`) y ejecutar `node index.js`.
2. **Frontend:** En otra terminal, ingresar a la carpeta `app-marketops/`, instalar dependencias (`npm install`) y ejecutar `npm run dev`.

---

Repositorio: https://github.com/benjamindoren-udp/pagweb-proyecto3-grupo7
Link pagina: http://44.212.201.30/
