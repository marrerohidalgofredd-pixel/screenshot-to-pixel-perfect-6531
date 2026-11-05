# Menú lateral, estados configurables, precio y proveedores editables

## 1. Menú desplegable desde la izquierda
- Se quitan los botones fijos de abajo.
- Botón de menú (☰) arriba a la izquierda en todas las pantallas; abre un panel que se desliza desde la izquierda con: Mi carga, Nuevo ticket, Proveedores, Resumen, Configuración (admin).
- Se cierra al elegir una página, al tocar fuera o con la X.

## 2. Configurar estados de los tickets
- Botón «Estados» dentro del panel admin (pide la clave).
- Se pueden añadir, renombrar, borrar y reordenar estados (ej. «Esperando material»).
- «Abierto» y «Cerrado» son fijos (no se borran), porque de ellos dependen la carga, el cierre y la garantía.
- Si se borra un estado en uso, esos tickets pasan a «Abierto».

## 3. Precio al crear ticket
- Interruptor «Este ticket requiere precio»; al activarlo aparece el campo «Precio estimado (MXN)».
- También se puede ver y editar en el detalle del ticket. El costo real del cierre sigue igual (es el que suma al resumen).

## 4. Configuración de proveedores
- Botón «Configurar» (⚙) en la pantalla Proveedores, pide la clave de admin.
- Dentro: añadir proveedor (nombre, categoría, teléfono opcional), editar nombre y categoría (los tickets ligados se actualizan), borrar con confirmación, subir/bajar para orden manual.
- Calificación manual de 1 a 5 estrellas por proveedor. En la lista se muestra la manual si existe; si no, el promedio de sus tickets.
- Selector de orden en la lista: Manual, A → Z, Z → A, Más recientes, Más antiguos (se recuerda).

## 5. Resumen
- Se quita el botón «Compartir por WhatsApp».

## Detalles técnicos
- Componente `SideMenu` en `kit.tsx` reemplaza el `nav` inferior del `Shell`.
- `config.estados: string[]` en el store (migración con los estados actuales); `TicketForm` lee de ahí.
- `Ticket.precioEstimado: number | null`; `Proveedor` gana `fechaAlta`, `calificacionManual`, `telefono`.
- Funciones puras en `rules.ts` (`sortProveedores`, `moveProveedor`, `renameProveedor`, `removeEstado`) con pruebas en vitest.
