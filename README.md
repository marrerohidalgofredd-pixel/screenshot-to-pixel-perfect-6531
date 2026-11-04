# Tickets de mantenimiento — Condominios Puebla

App sin inicio de sesión: cada persona elige su nombre en «Mi carga» y se recuerda en el navegador.

## Ejecutar
```
bun install
bun run dev      # http://localhost:8080
bunx vitest run  # pruebas de reglas
```

## Datos
Todo se guarda en `localStorage` (clave `mant-tickets-v1`), visible solo en ese navegador.
**Datos de ejemplo** (se cargan la primera vez): 3 responsables (Fernanda, Iván, Rosa), 4 condominios, 8 proveedores y 12 tickets, incluido el de Jardines de Zavaleta reabierto por garantía de Plomería Tonantzintla. Se pueden restaurar desde /admin.

## Panel /admin
Clave por defecto: `admin123`. Para cambiarla, entra a /admin, edita «Clave del panel» y guarda. También se editan el tope de tickets abiertos (6) y la garantía por defecto (30 días).
