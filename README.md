# MarketOps — Plataforma de Monitoreo y Gestión de Equipos

Plataforma web desarrollada por el Grupo 7 para la asignatura de Desarrollo Web y Móvil. El sistema centraliza y visibiliza en tiempo real el estado operativo de los equipos (cajas, balanzas e impresoras) en las 12 sucursales de la cadena de supermercados MarketOps, optimizando la gestión del equipo de soporte técnico y encargados de tienda.

---

## Equipo y Enlaces

* **Integrantes:**
  * Darien Corsi
  * Benjamín Doren
  * Catalina Órdenes
* **Repositorio:** https://github.com/benjamindoren-udp/pagweb-proyecto3-grupo7
* **Sitio Desplegado:** http://44.212.201.30/

---

## Arquitectura del Proyecto

```text
pagweb-proyecto3-grupo7/
├── app-marketops/          # Frontend SPA en React + Vite
│   └── src/                # Componentes (Login, Dashboard, DetalleSucursal, etc.)
├── backend/                # Servidor API REST en Node.js + Express + Mongoose
│   └── index.js            # Rutas, validaciones y conexión a MongoDB
├── public/                 # Archivos HTML estáticos originales (Hito 1)
└── README.md               # Documentación general del proyecto