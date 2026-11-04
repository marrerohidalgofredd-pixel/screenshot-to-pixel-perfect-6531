# Proveedores editables y quitar botón de WhatsApp

## 1. Quitar «Compartir por WhatsApp»
- Se elimina el botón de la pantalla Resumen. El resto del resumen (gasto y tickets del mes) se queda igual.

## 2. Añadir proveedor (cualquier persona)
- Botón «+ Proveedor» arriba en la pantalla Proveedores.
- Abre un formulario corto: nombre y categoría. No se permiten nombres repetidos ni vacíos.
- Se guarda la fecha de alta de cada proveedor.

## 3. Ordenar la lista
- Selector arriba de la lista: «Orden manual», «A → Z», «Z → A», «Más recientes», «Más antiguos».
- La opción elegida se recuerda en el celular.

## 4. Modo edición (solo admin)
- Botón «Editar lista» que pide la clave de admin (la misma de /admin).
- Ya dentro, cada proveedor muestra:
  - Editar nombre y categoría (si cambia el nombre, los tickets ligados se actualizan).
  - Borrar (con confirmación; sus tickets conservan el nombre como texto).
  - Flechas subir / bajar para el orden manual.
- Botón «Listo» para salir del modo edición.

## Detalles técnicos
- `Proveedor` gana `fechaAlta` (ISO); los datos de ejemplo existentes reciben fechas escalonadas al cargarse si no la tienen.
- Funciones puras en `rules.ts`: `sortProveedores`, `moveProveedor`, `renameProveedor`, con pruebas en vitest (orden alfabético, por fecha, mover, renombrar actualiza tickets, nombre duplicado rechazado).
- El acceso de admin en esta pantalla dura solo mientras está abierta (no se guarda).
