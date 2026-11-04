# App de tickets de mantenimiento — Condominios Puebla

Hecha para el celular, en español, sin inicio de sesión. Todo se guarda en el navegador (localStorage).

## Pantallas

1. **Mi carga (/)** — Selector «Elige tu nombre» (Fernanda, Iván, Rosa), que se recuerda. Una tarjeta por persona con sus iniciales, cuántos tickets tiene abiertos y el aviso «Supera el tope (6)» (avisa, pero no bloquea). Abajo, la lista de mis tickets con estado, prioridad y la etiqueta «Garantía» en color ámbar.
2. **Detalle de ticket (/tickets/$id)** — Ficha editable, con Asignar/Reasignar (los contadores se actualizan), «Cerrar ticket» (pide costo, días de garantía y calificación de 1 a 5; si tiene proveedor, los tres son obligatorios) y «Reabrir por garantía» (solo aparece si hoy es antes del fin de garantía; el ticket vuelve a «Con proveedor» con la marca Garantía).
3. **Nuevo ticket (/tickets/nuevo)** — Todos los campos de la ficha. La garantía viene por defecto de la configuración.
4. **Padrón de proveedores (/proveedores)** — Calificación promedio y veces reabierto por garantía.
5. **Resumen mesa directiva (/resumen)** — Se elige condominio y mes; muestra el gasto y los tickets. Un reabierto por garantía no vuelve a sumar costo. Botón «Compartir por WhatsApp» (wa.me con el texto ya armado).
6. **/admin** — Clave simple (por defecto «admin123», se puede cambiar ahí mismo). Ahí se editan el tope de abiertos y la garantía por defecto.

Navegación inferior fija para el celular.

## Datos de ejemplo

3 responsables, 4 condominios (entre ellos Jardines de Zavaleta), 8 proveedores (entre ellos Plomería Tonantzintla) y unos 12 tickets, incluido el de Zavaleta reabierto por garantía. Se cargan solo la primera vez.

## Diseño

Identidad visual

#1D3F72Copiar #1D3F72#3A7CA5Copiar #3A7CA5#E9B44CCopiar #E9B44C#B5533CCopiar #B5533C#FBF6ECCopiar #FBF6EC#FFFFFFCopiar #FFFFFF#2A2A33Copiar #2A2A33

Tipografía: Playfair Display (títulos) · Lato (texto)

Limpio, en tonos papel cálido con un verde petróleo como color principal y ámbar para Garantía. Usa Bricolage Grotesque y Figtree. Solo iniciales, sin fotos.

## Detalles técnicos

- `src/lib/store.ts`: tipos, carga de datos de ejemplo, un hook `useStore` con `useSyncExternalStore` sobre localStorage (se lee después de que carga la página, para evitar errores al mostrarla) y las reglas como funciones puras: `canClose`, `canReopenWarranty`, `monthlySpend` (cuenta el costo solo en el cierre original y no en la reapertura) y `providerStats`.
- Pruebas con vitest de esas reglas: tope 6, cierre que exige costo, días y calificación, ventana de garantía, sin doble costo y promedios.
- Cada ruta con su propio head() y metadatos; README con instrucciones, cuáles son los datos de ejemplo y cómo cambiar la clave.