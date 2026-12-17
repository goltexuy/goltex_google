<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/logos/logo_horizontal_texto_blanco.webp" />
    <source media="(prefers-color-scheme: light)" srcset="./public/logos/logo_horizontal_texto_negro.webp" />
    <img src="./public/logos/logo_horizontal_texto_negro.webp" alt="GOLTEX.uy" width="320" />
  </picture>

  <h3>Tienda Online de Camisetas de Fútbol en Uruguay</h3>
  <p>
    Plataforma e-commerce Full-Stack desarrollada con <strong>Next.js 16 App Router</strong>, inventario granular por talle,
    logística nacional para los 19 departamentos, mapa interactivo de puntos de retiro y checkout transaccional atómico.
  </p>

  <p>
    <a href="https://goltexuy.cloud.run">
      <img src="https://img.shields.io/badge/Tienda_en_Vivo-goltexuy.cloud.run-24B3F0?style=for-the-badge&logo=googlecloud&logoColor=white" alt="Tienda en vivo" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16.4-0B0D11?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js 16.4" />
    <img src="https://img.shields.io/badge/React-19.2-0077C2?style=flat-square&logo=react&logoColor=white" alt="React 19.2" />
    <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5.9" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Motion-12-0B0D11?style=flat-square&logo=framer&logoColor=white" alt="Motion 12" />
    <img src="https://img.shields.io/badge/Zod-4.3-3E67B1?style=flat-square&logo=zod&logoColor=white" alt="Zod 4" />
    <img src="https://img.shields.io/badge/Fuse.js-7.1-24B3F0?style=flat-square" alt="Fuse.js" />
    <img src="https://img.shields.io/badge/Firestore-NoSQL-FFCA28?style=flat-square&logo=firebase&logoColor=0B0D11" alt="Firestore" />
    <img src="https://img.shields.io/badge/Google_Maps-Pickup_Points-0E9F6E?style=flat-square&logo=googlemaps&logoColor=white" alt="Google Maps" />
  </p>

  <br />

  <img src="./public/images/hero-jerseys-campaign.jpg" alt="Colección oficial GOLTEX.uy — Camisetas de Fútbol" width="100%" />

  <br /><br />

  <p>
    <a href="#1-qué-es-goltexuy">¿Qué es?</a> ·
    <a href="#2-galería-visual-y-catálogo">Galería y Catálogo</a> ·
    <a href="#3-arquitectura-del-sistema">Arquitectura</a> ·
    <a href="#4-lógica-de-negocio-y-flujos-principales">Lógica de Negocio</a> ·
    <a href="#5-sistema-de-diseño-e-identidad-visual">Diseño</a> ·
    <a href="#6-mapa-de-rutas-y-endpoints-api">Rutas y API</a> ·
    <a href="#7-modelo-de-datos-y-seguridad">Datos y Seguridad</a> ·
    <a href="#8-estructura-del-proyecto">Estructura</a>
  </p>
</div>

---

## 1. ¿Qué es GOLTEX.uy?

**GOLTEX.uy** es una plataforma de comercio electrónico especializada en camisetas de fútbol en Uruguay. Cubre cuatro líneas principales —**Fútbol Uruguayo**, **Selecciones**, **Clubes Europeos** y **Ediciones Retro & Colección**— bajo una identidad visual propia (*Celeste Estudio + Obsidian Ink*) y reglas de negocio pensadas para la operativa real del mercado uruguayo.

### Capacidades principales de la plataforma

- **Catálogo curado de 42 modelos:** inventario estructurado por equipo, temporada, versión (*Hincha / Stadium* y *Jugador / Authentic*) y talles (`S` a `XXL`) con SKU individual.
- **Renderizado visual híbrido:** soporte nativo para galerías fotográficas multiperspectiva en `.webp` con respaldo vectorial dinámico (`JerseyVisual`) cuando un artículo aún no cuenta con fotografía.
- **Buscador difuso y exploración instantánea:** filtrado tolerante a errores tipográficos con **Fuse.js**, combinación de versión y disponibilidad de stock en tiempo real.
- **Carrito reactivo con cajón lateral (`CartDrawer`):** sincronizado con backend, actualizaciones optimistas con reversión ante errores y recompra atómica de pedidos anteriores.
- **Logística nacional para los 19 departamentos de Uruguay:** cálculo automático de tarifas entre Montevideo/Canelones e interior, despacho prioritario, agencias nacionales y **mapa interactivo de puntos de retiro** sin costo.
- **Checkout transaccional con integridad de servidor:** validación integral con **Zod 4**, recálculo de precios/cupones/envíos exclusivamente en servidor y descuento atómico de stock en base de datos.
- **Seguimiento en 5 etapas y consola `/admin`:** línea de tiempo por pedido (`confirmada` → `preparando` → `despachado` → `en_camino` → `entregado`), sección pública de preguntas/respuestas por camiseta y panel de administración.

---

## 2. Galería Visual y Catálogo

### Campañas destacadas

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./public/images/banner-futbol-uruguayo.jpg" alt="Fútbol Uruguayo — Peñarol, Nacional y La Celeste" width="100%" />
      <br />
      <strong>Fútbol Uruguayo y La Celeste</strong>
      <br />
      <sub>Ediciones 2026, aniversario CURCC 1891 y piezas históricas</sub>
    </td>
    <td width="50%" align="center">
      <img src="./public/images/banner-clubes-europeos.jpg" alt="Clubes Europeos — Temporada 2026 y Retro" width="100%" />
      <br />
      <strong>Clubes Europeos y Retro de Colección</strong>
      <br />
      <sub>Dorsales icónicos, versiones Hincha y Jugador</sub>
    </td>
  </tr>
</table>

### Distribución actual del catálogo (42 modelos)

| Categoría | Slug | Modelos | Ejemplos destacados |
| :--- | :--- | :---: | :--- |
| **Fútbol Uruguayo** | `futbol-uruguayo` | 4 | Peñarol 2026, Peñarol CURCC 1891, Nacional 2026, Nacional 2026 Golero |
| **Selecciones** | `selecciones` | 12 | Uruguay 2026, Argentina 2026 Messi #10, Alemania 2026, Portugal 2026 Ronaldo #7 |
| **Clubes Europeos** | `clubes-europeos` | 8 | Real Madrid 2026 Valverde #8, Man. United 2026 Ugarte #25, Liverpool 2026 Araújo #33 |
| **Retro y Colección** | `retro` | 18 | Peñarol 1998 #10, Barcelona 2011 Messi #10, Colombia 1990 Valderrama #10, Brasil 1994 Romário #11 |

> De las **42 camisetas**, **37 cuentan con galería fotográfica real en `.webp`** (hasta 3 vistas por modelo) y **5 utilizan vista previa vectorial dinámica** generada a partir de su especificación visual (`visualSpec`). Además, **4 piezas de colección** se exhiben bajo modalidad *"Consultar precio"* y **3 modelos** figuran temporalmente sin stock para pruebas de disponibilidad.

### Muestra del catálogo real

<table>
  <tr>
    <td width="25%" align="center" valign="top">
      <img src="./public/catalog/uruguay-2026/01.webp" alt="Uruguay 2026" width="170" />
      <br />
      <strong>Uruguay 2026</strong>
      <br />
      <sub>Selecciones</sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="./public/catalog/penarol-2026/01.webp" alt="Peñarol 2026" width="170" />
      <br />
      <strong>Peñarol 2026</strong>
      <br />
      <sub>Fútbol Uruguayo</sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="./public/catalog/nacional-2026/01.webp" alt="Nacional 2026" width="170" />
      <br />
      <strong>Nacional 2026</strong>
      <br />
      <sub>Fútbol Uruguayo</sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="./public/catalog/real-madrid-2026-valverde-8/01.webp" alt="Real Madrid 2026 Valverde #8" width="170" />
      <br />
      <strong>Real Madrid · Valverde #8</strong>
      <br />
      <sub>Clubes Europeos</sub>
    </td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top">
      <img src="./public/catalog/manchester-united-2026-ugarte-25/01.webp" alt="Manchester United 2026 Ugarte #25" width="170" />
      <br />
      <strong>Man. United · Ugarte #25</strong>
      <br />
      <sub>Clubes Europeos</sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="./public/catalog/argentina-2026-messi-10/01.webp" alt="Argentina 2026 Messi #10" width="170" />
      <br />
      <strong>Argentina · Messi #10</strong>
      <br />
      <sub>Selecciones</sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="./public/catalog/barcelona-2011-messi-10/01.webp" alt="Barcelona 2011 Messi #10" width="170" />
      <br />
      <strong>Barcelona 2011 · Messi #10</strong>
      <br />
      <sub>Retro y Colección</sub>
    </td>
    <td width="25%" align="center" valign="top">
      <img src="./public/catalog/penarol-1998-10/01.webp" alt="Peñarol 1998 Retro #10" width="170" />
      <br />
      <strong>Peñarol 1998 · #10</strong>
      <br />
      <sub>Retro y Colección</sub>
    </td>
  </tr>
</table>

---

## 3. Arquitectura del Sistema

La aplicación sigue un patrón híbrido **SSR + Client Islands** sobre **Next.js 16 App Router**: las páginas de catálogo y ficha de producto cargan el estado inicial desde el servidor, mientras que la interacción en tiempo real (carrito, favoritos, filtros difusos, mapa de retiros y checkout) se resuelve mediante contexto reactivo y Route Handlers tipados.

```mermaid
flowchart LR
  subgraph UI["Capa de Presentación (Next.js 16 + React 19)"]
    RSC["Server Components / SSR"]
    CTX["StoreProvider + CartDrawer"]
    EXP["CatalogExplorer + Fuse.js"]
    MAP["PickupPointsMap"]
    MOT["MotionProvider (LazyMotion)"]
  end

  subgraph API["Capa de API y Reglas de Negocio (/api/*)"]
    ZOD["Validación Zod 4"]
    CAT["Motor de Catálogo (server-catalog)"]
    SHP["Motor de Envíos y Cupones UY"]
    TXN["Transacciones Atómicas de Compra"]
  end

  subgraph DATA["Persistencia y Servicios"]
    DB[("Base de Datos Documental NoSQL")]
    AUTH["Autenticación de Sesión"]
    GMAP["Servicio de Mapas y Lugares"]
  end

  RSC --> CAT
  CTX --> ZOD
  EXP --> RSC
  MAP --> ZOD
  MOT -.-> CTX
  MOT -.-> EXP

  ZOD --> CAT
  ZOD --> SHP
  ZOD --> TXN

  CAT --> DB
  TXN --> DB
  ZOD --> AUTH
  ZOD --> GMAP
```

### Stack tecnológico

| Capa | Tecnología | Rol en el proyecto |
| :--- | :--- | :--- |
| **Framework & Runtime** | Next.js `16.4.6` + React `19.2` + TypeScript `5.9` | App Router, compilación *standalone* optimizada, Server Components y Route Handlers |
| **UI & Estilos** | Tailwind CSS `3.4` + Radix UI (`Dialog`, `DropdownMenu`) + Lucide | Sistema de diseño responsivo, modales accesibles y componentes base |
| **Animaciones** | Motion `12` (`LazyMotion` + `domMax` + `MotionConfig`) | Microinteracciones, cajón lateral y respeto automático a `prefers-reduced-motion` |
| **Búsqueda** | Fuse.js `7.1` | Búsqueda difusa en cliente sobre título, equipo, marca, temporada y descripción |
| **Validación** | Zod `4.3` | Contratos estrictos de entrada en carrito, órdenes, preguntas, mapa y panel admin |
| **Persistencia** | Firestore (Admin SDK + Client SDK) | Lecturas públicas/por usuario y escrituras centralizadas con transacciones atómicas |
| **Geolocalización** | `@vis.gl/react-google-maps` | Selector visual de agencias y puntos de retiro en los 19 departamentos de Uruguay |
| **Feedback UI** | Sonner `2.0` | Notificaciones instantáneas de acciones, carrito y confirmaciones de compra |

---

## 4. Lógica de Negocio y Flujos Principales

### 4.1 Motor de catálogo y ordenamiento inteligente

En [`src/lib/catalog/server-catalog.ts`](./src/lib/catalog/server-catalog.ts), el catálogo implementa sincronización idempotente (`ensureCatalogSeeded`) protegida por promesa única en memoria para evitar condiciones de carrera durante el arranque en frío.

Cada listado pasa por un comparador compuesto (`sortProductsCatalog`) con cinco niveles de prioridad:

1. **Disponibilidad:** los productos con al menos un talle con `stock > 0` aparecen primero.
2. **Precio publicado:** artículos con `price > 0` preceden a las piezas *"Consultar precio"*.
3. **Destacados:** prioridad para modelos marcados como `featured: true`.
4. **Despacho inmediato:** modelos habilitados para entrega prioritaria (`isFullShipping`).
5. **Popularidad:** desempate descendente por `soldCount`.

### 4.2 Talles, guía de medidas, precios especiales y vista híbrida

- **Inventario por variante (`ProductVariant`):** cada camiseta maneja stock independiente para `S`, `M`, `L`, `XL` y `XXL` junto a un código `sku` único (`CAM-<SLUG>-<TALLE>`).
- **Tabla de talles estandarizada (`SIZE_GUIDE_ROWS`):** disponible en la ficha de producto con medidas reales de pecho, largo y estatura sugerida:

| Talle | Ancho de pecho | Largo | Estatura recomendada |
| :---: | :---: | :---: | :---: |
| **S** | 49 cm | 70 cm | 1,65 - 1,73 m |
| **M** | 52 cm | 73 cm | 1,73 - 1,80 m |
| **L** | 55 cm | 76 cm | 1,80 - 1,87 m |
| **XL** | 59 cm | 79 cm | 1,87 - 1,94 m |
| **XXL** | 63 cm | 82 cm | +1,94 m |

- **Piezas "Consultar precio" (`price === 0`):** tanto la interfaz (`ProductCard` y ficha de detalle) como los endpoints `/api/cart` y `/api/orders` bloquean la compra directa de artículos con `price <= 0`, orientando la consulta por canal directo (`@goltex.uy`).
- **Componente híbrido [`JerseyVisual`](./src/components/store/JerseyVisual.tsx):** prioriza las fotos reales `.webp`; si un producto no posee imagen, ocurre un error de carga o el usuario activa la vista previa del dorsal, genera una camiseta SVG a partir de `visualSpec` (colores primarios/secundarios/acento, patrón de franjas o cuello, insignia y estrellas).

### 4.3 Estado reactivo del carrito y recompras (`StoreProvider` + `CartDrawer`)

El proveedor global [`StoreProvider`](./src/context/StoreProvider.tsx) coordina sesión, favoritos, departamento elegido en Uruguay, apertura del cajón lateral [`CartDrawer`](./src/components/store/CartDrawer.tsx) y sincronización del carrito:

- **Actualizaciones optimistas con reversión:** cada modificación (`addToCart`, `updateQuantity`, `removeFromCart`) actualiza la UI de inmediato y revierte al estado previo si la petición al servidor falla.
- **Referencia sincronizada (`cartRef`) y carga por lote (`addManyToCart`):** evita problemas de cierres obsoletos (*stale closures*) al ejecutar acciones como *"Volver a comprar"* desde el historial de órdenes, fusionando múltiples ítems en una sola operación atómica.

### 4.4 Checkout transaccional atómico (`POST /api/orders`)

El proceso de compra en [`src/app/api/orders/route.ts`](./src/app/api/orders/route.ts) nunca confía en los importes enviados por el navegador. Todo el cálculo y la reserva de inventario ocurren dentro de una única transacción en servidor:

```mermaid
sequenceDiagram
  actor Cliente as Navegador (CartDrawer / Checkout)
  participant API as POST /api/orders
  participant Motor as Motor de Envíos y Cupones
  participant DB as Transacción Firestore

  Cliente->>API: Envía ítems (productId, size, qty), envío, departamento, cupón y pago
  API->>API: Valida estructura de entrada con Zod 4 y reglas de retiro/dirección
  API->>DB: Inicia transacción y lee documentos de productos en lote
  loop Por cada ítem del pedido
    DB-->>API: Verifica status == "active", price > 0 y stock >= quantity
  end
  API->>Motor: Recalcula subtotal, descuento de cupón y costo de envío UY
  Motor-->>API: Devuelve montos autoritativos (subtotal, discount, shipping, total)
  API->>DB: Descuenta stock por talle e incrementa soldCount
  API->>DB: Crea orden GX-XXXXXX con trackingStage = 1 (Compra confirmada)
  API->>DB: Vacía el carrito del usuario en la misma transacción
  DB-->>API: Commit atómico exitoso
  API-->>Cliente: HTTP 201 con snapshot completo de la orden
```

### 4.5 Logística Nacional para Uruguay y Cupones (`src/lib/uruguay/shipping.ts`)

El motor logístico en [`src/lib/uruguay/shipping.ts`](./src/lib/uruguay/shipping.ts) soporta los **19 departamentos** del país (Montevideo, Canelones, Maldonado, Colonia, Salto, Paysandú, Rivera, Tacuarembó, Rocha, San José, Soriano, Lavalleja, Cerro Largo, Artigas, Durazno, Florida, Flores, Río Negro y Treinta y Tres):

| Modalidad (`ShippingMethod`) | Zona Metropolitana (MVD / Canelones) | Interior del país | Plazo estimado |
| :--- | :---: | :---: | :--- |
| **`full_flex`** *(Express)* | `$U 190` | `$U 290` | Mismo día / 24 hs (MVD/Canelones) · 24–48 hs (Interior) |
| **`agencia_interior`** *(DAC / Mirtrans / Correo)* | `$U 210` | `$U 260` | 24 hs (MVD/Canelones) · 48–72 hs con seguimiento (Interior) |
| **`retiro_sucursal`** *(Montevideo / Abitab / DAC)* | **Sin costo (`$U 0`)** | **Sin costo (`$U 0`)** | Selección en mapa interactivo (`PickupPointsMap`) |

- **Envío gratis automático:** al alcanzar **`$U 3.900`** (luego de aplicar cupones de descuento), las modalidades a domicilio pasan automáticamente a `$U 0`.
- **Cupones promocionales validados en servidor:**
  - `GOLTEX10`: **10% OFF** en toda la tienda sin mínimo de compra.
  - `CELESTE15`: **15% OFF** en compras desde **`$U 4.500`**.
  - `DEPORTE10`: código heredado compatible con **10% OFF**.
- **Medios de pago contemplados:** Tarjeta de crédito (hasta **12 cuotas sin recargo**), Mercado Pago, Transferencia / Débito (BROU / Visa / Master) y Efectivo a coordinar (Abitab / RedPagos / retiro).

### 4.6 Seguimiento de pedidos, Q&A y Panel `/admin`

- **Línea de tiempo logística en 5 etapas:** cada orden registra su historial cronológico en `trackingEvents`:
  1. `confirmada` — *Compra confirmada*
  2. `preparando` — *Preparando en Centro GOLTEX.uy*
  3. `despachado` — *Despachado*
  4. `en_camino` — *En camino*
  5. `entregado` — *Entregado*
- **Preguntas por producto:** los usuarios autenticados pueden consultar sobre talles, dorsales o envíos en cada camiseta; las respuestas desde el panel `/admin` se publican en tiempo real junto al producto.
- **Consola `/admin`:** permite crear/editar/archivar camisetas con sus 5 variantes de talle y SKU, avanzar las etapas de seguimiento de cada orden y responder preguntas de compradores.

### 4.7 Explorador y buscador difuso (`CatalogExplorer`)

En [`src/components/store/CatalogExplorer.tsx`](./src/components/store/CatalogExplorer.tsx), la búsqueda utiliza una instancia memoizada de **Fuse.js** ponderada sobre `title`, `team`, `brand`, `subcategory`, `season` y `description`, combinada con filtros por versión (*Hincha / Jugador*), stock disponible y ordenamiento por relevancia, menor/mayor precio o más vendidos.

---

## 5. Sistema de Diseño e Identidad Visual

La interfaz abandona estéticas genéricas mediante variables CSS declaradas en [`src/styles/globals.css`](./src/styles/globals.css), tipografías variables optimizadas en [`src/app/layout.tsx`](./src/app/layout.tsx) y una capa de movimiento controlada por [`MotionProvider`](./src/components/motion/MotionProvider.tsx).

| Variable CSS | Valor Hex | Uso en interfaz |
| :--- | :---: | :--- |
| `--goltex-ink` | `#0B0D11` | Tipografía principal, encabezados de alto contraste y bloques oscuros |
| `--goltex-celeste` | `#24B3F0` | Acento primario Celeste GOLTEX, estados de foco y badges |
| `--goltex-celeste-deep` | `#0077C2` | Botones de acción principal, enlaces activos y gradientes |
| `--goltex-surface` | `#FAFAFB` | Fondo general de lectura limpia |
| `--goltex-studio` | `#F3F5F8` | Fondo neutro de estudio fotográfico para tarjetas de camisetas |
| `--goltex-success` | `#0E9F6E` | Confirmaciones de envío gratis, stock disponible y etapas completadas |

- **Tipografía:** `Plus Jakarta Sans` para cuerpo/UI y `Space Grotesk` para titulares y cifras tabulares (`tabular-nums`).
- **Coreografía de movimiento:** `LazyMotion` con `domMax` y `MotionConfig reducedMotion="user"` para garantizar transiciones suaves en tarjetas, cajón del carrito y acordeón FAQ respetando las preferencias de accesibilidad del sistema operativo.

---

## 6. Mapa de Rutas y Endpoints API

### Páginas (Next.js App Router)

| Ruta | Tipo | Descripción |
| :--- | :---: | :--- |
| `/` | SSR + Client | Portada con hero de campaña, categorías, destacados y FAQ |
| `/products` | SSR + Client | Catálogo completo de 42 modelos con filtros avanzados |
| `/[category]` | SSR + Client | Vistas filtradas por categoría (`futbol-uruguayo`, `selecciones`, `clubes-europeos`, `retro`) |
| `/[category]/[id]` | SSR + Client | Ficha de producto: galería/SVG, talles, guía de medidas, cuotas y preguntas |
| `/new-in` | SSR + Client | Ingresos recientes y ediciones destacadas 2026 |
| `/search` | SSR + Client | Resultados de búsqueda difusa global |
| `/cart` | Client | Vista completa de carrito y formulario de checkout para Uruguay |
| `/wishlist` | Client | Lista de camisetas guardadas en favoritos |
| `/orders` y `/orders/[id]` | Client | Historial de compras y detalle con línea de tiempo de seguimiento |
| `/admin`, `/admin/products/create`, `/admin/products/[id]/edit` | Client | Consola administrativa de catálogo, pedidos y preguntas |

### Route Handlers (`/api/*`)

| Endpoint | Métodos | Responsabilidad |
| :--- | :---: | :--- |
| `/api/products` | `GET` | Lista catálogo activo con sincronización idempotente inicial |
| `/api/products/[id]` | `GET` | Obtiene detalle de una camiseta por ID o slug |
| `/api/products/[id]/questions` | `GET`, `POST` | Lista preguntas públicas y registra nuevas consultas de usuarios |
| `/api/cart` | `GET`, `PUT` | Lee y persiste el carrito validando existencias y precios |
| `/api/wishlist` | `GET`, `PUT` | Gestiona lista de favoritos deduplicada |
| `/api/orders` | `GET`, `POST` | Lista órdenes del comprador y ejecuta el checkout transaccional atómico |
| `/api/orders/[id]` | `GET` | Obtiene detalle de una orden verificando propiedad |
| `/api/maps/pickup-points` | `GET` | Busca sucursales y agencias de retiro cercanas según departamento |
| `/api/admin/products` y `/api/admin/products/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | CRUD de productos y variantes exclusivo para administración |
| `/api/admin/orders` y `/api/admin/orders/[id]` | `GET`, `PATCH` | Consulta global y avance de etapas de seguimiento logístico |
| `/api/admin/questions` y `/api/admin/questions/[id]` | `GET`, `PATCH` | Moderación y publicación de respuestas oficiales |

---

## 7. Modelo de Datos y Seguridad

La arquitectura separa estrictamente las lecturas de la lógica de escritura:

| Colección | Contenido principal | Política de acceso (Reglas + Backend) |
| :--- | :--- | :--- |
| `products` | Catálogo de camisetas, precios, imágenes, `visualSpec` y variantes por talle | Lectura pública para artículos `active`; escrituras exclusivas vía backend y transacciones de orden |
| `carts` | Ítems del carrito persistidos por identificador de usuario | Lectura exclusiva del propietario; escritura validada por `PUT /api/cart` |
| `wishlists` | Arreglo deduplicado de `productIds` guardados | Lectura exclusiva del propietario; escritura validada por `PUT /api/wishlist` |
| `orders` | Snapshot de ítems, importes calculados en servidor, envío, pago y `trackingEvents` | Lectura limitada al comprador propietario o rol administrador; creación atómica solo vía `POST /api/orders` |
| `questions` | Consultas de compradores y respuestas públicas por producto | Lectura pública si `isPublic == true`; creación y respuesta exclusivas mediante API validada |

**Principios de seguridad aplicados:**
- **Cero escrituras directas desde el navegador:** todas las reglas bloquean `create`, `update` y `delete` desde cliente; toda mutación pasa por Route Handlers con validación **Zod 4**.
- **Integridad de precios y stock:** los totales, cupones y tarifas de envío siempre se recalculan en el servidor antes de confirmar la transacción.
- **Aislamiento por usuario y rol administrador:** cada carrito, wishlist y orden se vincula al identificador verificado de sesión (`ownerId`), mientras que las rutas `/api/admin/*` exigen verificación de privilegio administrativo en servidor.

---

## 8. Estructura del Proyecto

```text
.
├── public/
│   ├── catalog/               # Galerías .webp reales organizadas por slug de camiseta
│   ├── images/                # Hero de campaña y banners por categoría
│   └── logos/                 # Logotipos GOLTEX.uy (horizontales claro/oscuro y circulares)
├── src/
│   ├── app/
│   │   ├── [category]/        # Listado por categoría y ficha dinámica /[category]/[id]
│   │   ├── admin/             # Panel de gestión (productos, pedidos y preguntas)
│   │   ├── api/               # Route Handlers (catálogo, carrito, órdenes, mapas y admin)
│   │   ├── cart/              # Página de carrito y checkout Uruguay
│   │   ├── new-in/            # Novedades 2026
│   │   ├── orders/            # Historial y seguimiento de órdenes /[id]
│   │   ├── products/          # Catálogo completo
│   │   ├── search/            # Buscador global
│   │   └── wishlist/          # Favoritos
│   ├── components/
│   │   ├── admin/             # Formulario de productos, variantes y SKUs
│   │   ├── layout/            # Header con navegación y Footer con FAQ animado
│   │   ├── maps/              # Selector interactivo de puntos de retiro en Uruguay
│   │   ├── motion/            # LazyMotion provider y primitivas animadas
│   │   ├── store/             # CatalogExplorer, ProductCard, CartDrawer, JerseyVisual, BrandTrustPanel
│   │   └── ui/                # Primitivas accesibles (Dialog, DropdownMenu)
│   ├── context/               # StoreProvider (estado optimista, sesión y departamento)
│   ├── lib/
│   │   ├── catalog/           # Datos semilla (42 camisetas) y sincronización en servidor
│   │   ├── firebase/          # Inicialización cliente/servidor y cliente tipado de API
│   │   ├── uruguay/           # Tarifas por departamento, cupones y formateo $U
│   │   ├── motion.ts          # Curvas de animación compartidas
│   │   └── utils.ts           # Utilidades CSS (cn)
│   ├── styles/                # Variables de diseño y estilos globales
│   └── types/                 # Contratos TypeScript de dominio y guía de talles
├── firestore.rules            # Reglas declarativas de aislamiento y lectura segura
├── firebase-blueprint.json    # Esquema documental de colecciones
├── next.config.js             # Configuración Next.js (output standalone)
└── start.mjs                  # Script de arranque en producción
```

---

<div align="center">
  <img src="./public/logos/circular_celeste_blanco.webp" alt="Emblema GOLTEX.uy" width="56" />
  <br /><br />
  <strong>GOLTEX.uy</strong> · Camisetas de Fútbol en Uruguay
  <br />
  <sub><a href="https://goltexuy.cloud.run">goltexuy.cloud.run</a> · Licencia <a href="./LICENSE">MIT</a></sub>
</div>
