<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/logos/logo_horizontal_texto_blanco.webp" />
    <source media="(prefers-color-scheme: light)" srcset="./public/logos/logo_horizontal_texto_negro.webp" />
    <img src="./public/logos/logo_horizontal_texto_negro.webp" alt="GOLTEX.uy" width="320" />
  </picture>

  <h3>Tienda Online de Camisetas de Fútbol en Uruguay</h3>
  <p>
    Plataforma e-commerce Full-Stack desarrollada con <strong>Next.js 16 App Router</strong>, personalización de dorsal con vista previa en vivo,
    campañas y sorteos dinámicos, inventario granular por talle, logística para los 19 departamentos, mapa interactivo de puntos de retiro,
    checkout transaccional atómico y suite administrativa ejecutiva de 6 módulos.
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
- **Portada cinética y banners administrables:** carrusel hero interactivo con **Embla Carousel** e indicador de progreso, banners promocionales desde base de datos, menú de navegación cinético (`SplitTextHover` / `NavMenuOverlay`) y enlace directo por slug legado (`/producto/[slug]`).
- **Personalización de dorsal en vivo (`+$U 450`):** selector opcional de nombre y número en la ficha de producto con **vista previa vectorial trasera en tiempo real** (`ProductGallery` + `JerseyVisual`), galería multiperspectiva con visor ampliado (*lightbox*) y recálculo autoritativo en servidor.
- **Campañas globales y sorteos interactivos (`SiteCampaignOverlay`):** barra superior de alertas, ventanas promocionales configurables por rango de fechas y formularios de inscripción a sorteos con deduplicación por correo.
- **Buscador difuso y exploración instantánea:** filtrado tolerante a errores tipográficos con **Fuse.js**, combinación de versión y disponibilidad de stock en tiempo real.
- **Cuenta de comprador (`/mi-cuenta`) y carrito reactivo (`CartDrawer`):** libreta de datos personales y dirección predeterminada en Uruguay con prellenado automático en checkout, cupones globales y actualizaciones optimistas con reversión ante errores.
- **Logística nacional para los 19 departamentos de Uruguay:** cálculo automático de tarifas entre Montevideo/Canelones e interior, despacho prioritario, agencias nacionales y **mapa interactivo de puntos de retiro** sin costo.
- **Checkout transaccional con integridad de servidor:** validación integral con **Zod 4**, recálculo de precios/dorsales/cupones/envíos exclusivamente en servidor y descuento atómico de stock en base de datos.
- **Suite Administrativa de 6 módulos (`/admin/*`):** gestión completa de catálogo y despachos (`/admin`), tablero BI omnicanal (`/admin/dashboard`), ventas manuales y web (`/admin/ventas`), matriz de costos/artículos (`/admin/articulos`), banners y sorteos (`/admin/campanas`) y analítica inteligente de redes (`/admin/instagram-ai`).

---

## 2. Galería Visual y Catálogo

### Campañas destacadas

<table>
  <tr>
    <td width="33%" align="center">
      <img src="./public/images/banner-futbol-uruguayo.jpg" alt="Fútbol Uruguayo — Peñarol, Nacional y La Celeste" width="100%" />
      <br />
      <strong>Fútbol Uruguayo y La Celeste</strong>
      <br />
      <sub>Ediciones 2026, aniversario CURCC 1891 y piezas históricas</sub>
    </td>
    <td width="33%" align="center">
      <img src="./public/images/banner-clubes-europeos.jpg" alt="Clubes Europeos — Temporada 2026 y Retro" width="100%" />
      <br />
      <strong>Clubes Europeos y Retro</strong>
      <br />
      <sub>Dorsales icónicos, versiones Hincha y Jugador</sub>
    </td>
    <td width="33%" align="center">
      <img src="./public/images/banner-promo-despacho.jpg" alt="Despacho Prioritario GOLTEX.uy a todo el país" width="100%" />
      <br />
      <strong>Despacho Prioritario Uruguay</strong>
      <br />
      <sub>Envíos ágiles en Montevideo, Interior y puntos de retiro</sub>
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

La aplicación sigue un patrón híbrido **SSR + Client Islands** sobre **Next.js 16 App Router**: el *layout* raíz y las rutas principales cargan catálogo, banners y campañas activas desde el servidor, mientras que la interacción en tiempo real (carrito con dorsales, perfil, sorteos, filtros difusos, mapa de retiros, checkout y suite administrativa) se resuelve mediante contexto reactivo y Route Handlers tipados.

```mermaid
flowchart LR
  subgraph UI["Capa de Presentación (Next.js 16 + React 19)"]
    RSC["Server Components / SSR"]
    CTX["StoreProvider + CartDrawer"]
    HERO["HeroCarousel (Embla) + Campaigns"]
    EXP["CatalogExplorer + Fuse.js"]
    GAL["ProductGallery + Dorsal SVG"]
    ADM["Admin Suite (6 Módulos + Charts SVG)"]
  end

  subgraph API["Capa de API y Reglas de Negocio (/api/*)"]
    ZOD["Validación Zod 4"]
    CAT["Catálogo & Costos Aislados"]
    SHP["Envíos UY, Cupones & Dorsal (+$U 450)"]
    TXN["Transacciones Atómicas Web/Manual"]
    BI["Motor BI & Instagram AI Engine"]
  end

  subgraph DATA["Persistencia y Servicios"]
    DB[("Base de Datos Documental NoSQL")]
    AUTH["Autenticación OAuth Verificada"]
    GMAP["Servicio de Mapas y Lugares"]
  end

  RSC --> CAT
  CTX --> ZOD
  HERO --> ZOD
  EXP --> RSC
  GAL --> CTX
  ADM --> BI

  ZOD --> CAT
  ZOD --> SHP
  ZOD --> TXN
  BI --> DB

  CAT --> DB
  TXN --> DB
  ZOD --> AUTH
  ZOD --> GMAP
```

### Stack tecnológico

| Capa | Tecnología | Rol en el proyecto |
| :--- | :--- | :--- |
| **Framework & Runtime** | Next.js `16.4.6` + React `19.2` + TypeScript `5.9` | App Router, compilación *standalone* optimizada, Server Components, SSR/Streaming y Route Handlers |
| **Design System & UI** | Tailwind CSS `3.4` + CVA + Radix UI (`Dialog`, `DropdownMenu`, `Tabs`, `Slot`) + Lucide | Primitivas reutilizables (`Button`, `Badge`, `Card`, `Tabs`, `Input`, `Skeleton`), modales accesibles y contraste editorial |
| **Carrusel & Movimiento** | Motion `12` (`LazyMotion` + `domMax` + `MotionConfig`) + Embla Carousel `8.6` | Carrusel Hero fluido, navegación cinética por caracteres (`SplitTextHover`), lightbox y accesibilidad `prefers-reduced-motion` |
| **Búsqueda** | Fuse.js `7.1` | Búsqueda difusa en cliente sobre título, equipo, marca, temporada y descripción |
| **Validación** | Zod `4.3` | Contratos estrictos de entrada en carrito, órdenes, perfil, campañas, mapa y los 6 módulos administrativos |
| **Persistencia** | Firestore (Admin SDK + Client SDK) | Lecturas públicas/por usuario, aislamiento estricto de costos/PII y escrituras transaccionales exclusivamente en servidor |
| **Geolocalización** | `@vis.gl/react-google-maps` | Selector visual de agencias y puntos de retiro en los 19 departamentos de Uruguay |
| **Feedback UI & BI** | Sonner `2.0` + Gráficos SVG Nativos | Notificaciones instantáneas y visualización ligera de métricas de ventas y redes sin sobrecarga de paquete |

---

## 4. Lógica de Negocio y Flujos Principales

### 4.1 Motor de catálogo, aislamiento de costos y ordenamiento

En [`src/lib/catalog/server-catalog.ts`](./src/lib/catalog/server-catalog.ts), el catálogo implementa sincronización idempotente (`ensureCatalogSeeded`) protegida contra condiciones de carrera y garantiza que el costo mayorista interno (`costPrice`) **nunca resida ni se serialice en documentos públicos de catálogo**: los costos viven aislados en una colección administrativa dedicada (`product_costs`) y se fusionan únicamente para vistas autenticadas del propietario.

Cada listado pasa por `sortProductsCatalog` con cinco niveles de prioridad:

1. **Disponibilidad:** los productos con al menos un talle con `stock > 0` aparecen primero.
2. **Precio publicado:** artículos con `price > 0` preceden a las piezas *"Consultar precio"*.
3. **Destacados:** prioridad para modelos marcados como `featured: true`.
4. **Despacho inmediato:** modelos habilitados para entrega prioritaria (`isFullShipping`).
5. **Popularidad:** desempate descendente por `soldCount`.

### 4.2 Talles, personalización de dorsal (`+$U 450`) y vista híbrida

- **Inventario por variante (`ProductVariant`):** cada camiseta maneja stock independiente para `S`, `M`, `L`, `XL` y `XXL` junto a un código `sku` único (`CAM-<SLUG>-<TALLE>`).
- **Tabla de talles estandarizada (`SIZE_GUIDE_ROWS`):**

| Talle | Ancho de pecho | Largo | Estatura recomendada |
| :---: | :---: | :---: | :---: |
| **S** | 49 cm | 70 cm | 1,65 - 1,73 m |
| **M** | 52 cm | 73 cm | 1,73 - 1,80 m |
| **L** | 55 cm | 76 cm | 1,80 - 1,87 m |
| **XL** | 59 cm | 79 cm | 1,87 - 1,94 m |
| **XXL** | 63 cm | 82 cm | +1,94 m |

- **Estampado de dorsal a pedido (`PERSONALIZATION_FEE = 450`):** en [`ProductDetailClient`](./src/components/producto/ProductDetailClient.tsx), el comprador puede ingresar nombre (hasta 14 caracteres) y número (hasta 3 dígitos). [`ProductGallery`](./src/components/producto/ProductGallery.tsx) genera al instante una vista previa trasera sobre la camiseta y tanto `PUT /api/cart` como `POST /api/orders` normalizan los datos (`sanitizeCustomName` / `sanitizeCustomNumber`), distinguen líneas en carrito mediante `getCartLineKey` (`productId::size::NAME::NUMBER`) y suman los `$U 450` de forma autoritativa en servidor.
- **Piezas "Consultar precio" (`price === 0`):** la UI y el servidor bloquean la compra directa de artículos con `price <= 0`, orientando la consulta personalizada.
- **Componente híbrido [`JerseyVisual`](./src/components/store/JerseyVisual.tsx):** prioriza las fotos reales `.webp` con *lightbox* interactivo y cambia al renderizado SVG ante ausencia de imagen, error de carga o vista previa de dorsal.

### 4.3 Estado reactivo, perfil de cliente (`/mi-cuenta`) y recompras

El proveedor global [`StoreProvider`](./src/context/StoreProvider.tsx) coordina hidratación SSR inicial (catálogo y campañas), sesión, favoritos, departamento elegido en Uruguay, cupón promocional aplicado globalmente, apertura de modales globales (`LocationModal`, `PaymentMethodsModal`, `FavoritesDrawer`, `CartDrawer`) y perfil del comprador (`/api/profile`).

- **Actualizaciones optimistas con reversión:** cada cambio en carrito (`addToCart`, `updateQuantity`, `removeFromCart`) actualiza la interfaz al instante y revierte si la validación en servidor falla.
- **Libreta de perfil y envíos (`/mi-cuenta`):** el usuario guarda su nombre, teléfono, documento, departamento, localidad, dirección y código postal, prellenando automáticamente el formulario de checkout en `/cart`.
- **Recompra atómica (`addManyToCart`):** permite volver a cargar todos los talles y dorsales de un pedido anterior en una única operación sincronizada contra `cartRef`.

### 4.4 Checkout transaccional atómico (`POST /api/orders`)

El proceso de compra en [`src/app/api/orders/route.ts`](./src/app/api/orders/route.ts) recalcula todos los importes exclusivamente en el servidor dentro de una transacción atómica:

```mermaid
sequenceDiagram
  actor Cliente as Navegador (CartDrawer / Checkout)
  participant API as POST /api/orders
  participant Motor as Motor Envíos, Cupones & Dorsal
  participant DB as Transacción Firestore

  Cliente->>API: Envía ítems (productId, size, qty, customName, customNumber), envío, cupón y pago
  API->>API: Valida entrada con Zod 4 y reglas de retiro/dirección
  API->>DB: Inicia transacción y lee productos en lote
  loop Por cada ítem del pedido
    DB-->>API: Verifica status == "active", price > 0 y stock >= quantity
  end
  API->>Motor: Suma dorsal (+$U 450 si aplica), calcula subtotal, descuento y envío UY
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

- **Envío gratis automático:** al alcanzar **`$U 3.900`** (luego de aplicar cupones), las modalidades a domicilio pasan automáticamente a `$U 0`.
- **Cupones promocionales validados en servidor:** `GOLTEX10` (**10% OFF** sin mínimo), `CELESTE15` (**15% OFF** desde `$U 4.500`) y `DEPORTE10` (**10% OFF**).
- **Medios de pago contemplados:** Tarjeta de crédito (hasta **12 cuotas sin recargo**), Mercado Pago, Transferencia / Débito (BROU / Visa / Master) y Efectivo a coordinar (Abitab / RedPagos / retiro).

### 4.6 Seguimiento de pedidos, Campañas/Sorteos y Suite Administrativa (6 módulos)

- **Línea de tiempo logística en 5 etapas:** `confirmada` → `preparando` → `despachado` → `en_camino` → `entregado`, con actualización en tiempo real desde `/admin`.
- **Campañas dinámicas y sorteos (`/api/campaigns/*`):** alertas globales, modales promocionales y sorteos configurables con ventana de vigencia, campos obligatorios configurables y selección aleatoria de ganador.
- **Suite Administrativa de 6 módulos:**
  1. **`/admin` (Catálogo, Órdenes y Preguntas):** gestión de publicaciones, costos internos aislados, variantes/SKUs, avance de seguimiento y moderación Q&A.
  2. **`/admin/dashboard` (Dashboard BI):** facturación combinada (web + canales manuales), ganancia neta, valorización de inventario a costo y venta, distribución por canal/departamento y gráficos SVG responsivos (`AdminCharts`).
  3. **`/admin/ventas` (Centro Omnicanal):** registro atómico de ventas por WhatsApp, Instagram o presencial con descuento automático de inventario e historial unificado junto a pedidos web.
  4. **`/admin/articulos` (Lista de Costos y Precios):** importación masiva desde tienda, cruce inteligente por nombre/equipo, edición rápida de precio/costo/margen y exportación CSV.
  5. **`/admin/campanas` (Banners, Alertas y Sorteos):** CRUD de diapositivas de portada (`hero_banners`), gestión de campañas emergentes y padrón de inscriptos con sorteo de ganador.
  6. **`/admin/instagram-ai` (Instagram AI Analytics):** carga de métricas por publicación, evolución diaria y *snapshots* de cuenta procesados por un motor determinístico de 3 pilares ([`instagram-engine.ts`](./src/lib/analytics/instagram-engine.ts)) con chat de consultas tácticas.

---

## 5. Sistema de Diseño e Identidad Visual

La interfaz combina variables CSS declaradas en [`src/styles/globals.css`](./src/styles/globals.css), primitivas CVA reutilizables en [`src/components/ui`](./src/components/ui) y tipografías variables en [`src/app/layout.tsx`](./src/app/layout.tsx):

| Variable / Token | Valor Hex | Uso en interfaz |
| :--- | :---: | :--- |
| `--goltex-ink` | `#0B0D11` | Tipografía principal, encabezados de alto contraste y bloques oscuros |
| `--goltex-celeste` | `#24B3F0` | Acento primario Celeste GOLTEX, estados de foco y badges |
| `--goltex-celeste-deep` | `#0077C2` | Botones de acción principal, enlaces activos y gradientes |
| `goltex.celesteSoft` | `#E0F4FD` | Superficies suaves de destaque, dorsal y etiquetas promocionales |
| `--goltex-surface` | `#FAFAFB` | Fondo general de lectura limpia |
| `--goltex-studio` | `#F3F5F8` | Fondo neutro de estudio fotográfico para tarjetas de camisetas |
| `--goltex-success` | `#0E9F6E` | Confirmaciones de envío gratis, stock disponible y etapas completadas |

- **Tipografía:** `Plus Jakarta Sans` para cuerpo/UI y `Space Grotesk` para titulares y cifras tabulares (`tabular-nums`).
- **Sombras y animaciones:** elevaciones semánticas (`card-subtle`, `card-hover`, `floating`), subrayado SVG en navegación (`nav-svg-underline`), rotación tipográfica en menú (`SplitTextHover`) y respeto integral a `prefers-reduced-motion`.

---

## 6. Mapa de Rutas y Endpoints API

### Páginas (Next.js App Router)

| Ruta | Tipo | Descripción |
| :--- | :---: | :--- |
| `/` | SSR + Client | Portada con `HeroCarousel` dinámico, categorías, destacados y FAQ |
| `/products` | SSR + Client | Catálogo completo de 42 modelos con filtros avanzados |
| `/[category]` | SSR + Client | Vistas filtradas por categoría (`futbol-uruguayo`, `selecciones`, `clubes-europeos`, `retro`) |
| `/[category]/[id]` | SSR + Client | Ficha de producto: galería/SVG con lightbox, personalización dorsal, cuotas y Q&A |
| `/producto/[slug]` | SSR Redirect | Redirección automática desde rutas heredadas por slug hacia `/[category]/[slug]` |
| `/new-in` | SSR + Client | Ingresos recientes y ediciones destacadas 2026 |
| `/search` | SSR + Client | Resultados de búsqueda difusa global |
| `/mi-cuenta` | Client | Perfil personal del comprador y libreta predeterminada de envío en Uruguay |
| `/cart` | Client | Vista completa de carrito, cupones y checkout transaccional Uruguay |
| `/wishlist` | Client | Lista de camisetas guardadas en favoritos |
| `/orders` y `/orders/[id]` | Client | Historial de compras y detalle con línea de tiempo de seguimiento en 5 etapas |
| `/admin`, `/admin/products/*` | Client | Consola administrativa de catálogo, costos aislados, pedidos y preguntas |
| `/admin/dashboard` | Client | Tablero BI omnicanal (ingresos, costos, ganancia neta, envíos y redes) |
| `/admin/ventas` | Client | Registro de ventas manuales con descuento de stock y vista unificada |
| `/admin/articulos` | Client | Gestión de matriz de precios y márgenes internos del propietario |
| `/admin/campanas` | Client | Administración de `HeroCarousel`, alertas, modales y sorteos |
| `/admin/instagram-ai` | Client | Motor analítico de contenido, crecimiento diario y asistente táctico Instagram |

### Route Handlers (`/api/*`)

| Endpoint | Métodos | Responsabilidad |
| :--- | :---: | :--- |
| `/api/products` y `/api/products/[id]` | `GET` | Catálogo activo y detalle público por ID o slug (sin campos internos) |
| `/api/products/[id]/questions` | `GET`, `POST` | Lista preguntas públicas y registra nuevas consultas de usuarios |
| `/api/cart` y `/api/wishlist` | `GET`, `PUT` | Carrito (validando existencias y dorsal `+$U 450`) y favoritos deduplicados |
| `/api/profile` | `GET`, `PUT` | Lee y actualiza el perfil privado y dirección predeterminada del usuario |
| `/api/orders` y `/api/orders/[id]` | `GET`, `POST` | Historial y checkout transaccional atómico con descuento de inventario |
| `/api/campaigns/active` y `/api/campaigns/register` | `GET`, `POST` | Expone banners/campañas vigentes y registra participantes con deduplicación |
| `/api/maps/pickup-points` | `GET` | Busca sucursales y agencias de retiro cercanas según departamento |
| `/api/admin/products` y `[id]` | `GET`, `POST`, `PATCH`, `DELETE` | CRUD de catálogo y aislamiento atómico de costos en `product_costs` |
| `/api/admin/orders` y `[id]`, `/api/admin/questions` y `[id]` | `GET`, `PATCH` | Gestión de seguimiento de órdenes y respuestas oficiales Q&A |
| `/api/admin/dashboard` | `GET` | Agregación BI de ventas web/manuales, stock, márgenes y métricas sociales |
| `/api/admin/sales` y `[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Gestión omnicanal de ventas manuales con descuento atómico de stock |
| `/api/admin/owner-articles` y `[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Sincronización de costos/precios e importación masiva desde tienda |
| `/api/admin/banners` y `[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Administración de diapositivas del carrusel hero principal |
| `/api/admin/campaigns`, `[id]` y `[id]/registrations` | `GET`, `POST`, `PATCH`, `DELETE` | Gestión de alertas/modales/sorteos, padrón de participantes y elección de ganador |
| `/api/admin/social-metrics` y `[id]`, `/api/admin/instagram-ai` | `GET`, `POST`, `DELETE` | Registro histórico de redes/pauta y datasets del motor analítico Instagram AI |

---

## 7. Modelo de Datos y Seguridad

La arquitectura implementa reglas estrictas de aislamiento por colección y separa completamente los datos públicos de la información sensible o de negocio:

| Colección | Contenido principal | Política de acceso (Reglas + Backend) |
| :--- | :--- | :--- |
| `products` | Catálogo público de camisetas, precios, imágenes, `visualSpec` y variantes | Lectura pública para artículos `active`; cero exposición de costos internos |
| `product_costs` | Costo mayorista confidencial (`costPrice`) por identificador de producto | Lectura exclusiva de administración; totalmente inaccesible desde cliente |
| `carts` | Ítems del carrito y personalización de dorsal por usuario | Lectura exclusiva del propietario; escritura validada por `PUT /api/cart` |
| `wishlists` | Arreglo deduplicado de `productIds` guardados | Lectura exclusiva del propietario; escritura validada por `PUT /api/wishlist` |
| `orders` | Snapshot de ítems/dorsales, totales calculados en servidor y `trackingEvents` | Lectura limitada al comprador propietario o administración; creación solo transaccional |
| `questions` | Consultas de compradores y respuestas públicas por producto | Lectura pública si `isPublic == true`; creación y respuesta vía API validada |
| `profiles` | Datos personales y dirección predeterminada de envío en Uruguay | Lectura exclusiva del propietario o administración; listado bloqueado |
| `hero_banners` | Diapositivas promocionales del carrusel hero principal | Lectura pública únicamente para registros `isActive == true` |
| `site_campaigns` | Alertas globales, ventanas promocionales y sorteos | Lectura pública únicamente para campañas `isActive == true` |
| `campaign_registrations` | Inscripciones a sorteos y datos de contacto de participantes | Lectura exclusiva de administración (protege PII de participantes) |
| `manual_sales` | Ventas registradas en canales externos, costos y margen neto | Lectura exclusiva de administración |
| `owner_articles` | Matriz de precios/costos del propietario y estado de catálogo | Lectura exclusiva de administración |
| `social_metrics` | Histórico periódico de alcance, consultas e inversión en pauta | Lectura exclusiva de administración |
| `instagram_analytics` | Publicaciones, series diarias y resumen de cuenta para Instagram AI | Lectura exclusiva de administración |

**Principios de seguridad aplicados:**
- **Cero escrituras directas desde el navegador:** todas las reglas bloquean `create`, `update` y `delete` desde cliente; toda mutación pasa por Route Handlers con validación **Zod 4**.
- **Aislamiento de costos y PII:** el costo mayorista (`product_costs`) y los registros con información personal (`profiles`, `orders`, `campaign_registrations`, `manual_sales`) están segregados del catálogo público y protegidos por identidad verificada.
- **Integridad de precios, dorsales y stock:** los totales, el adicional de dorsal (`+$U 450`), cupones y tarifas de envío se recalculan íntegramente en el servidor antes de confirmar la transacción.

---

## 8. Estructura del Proyecto

```text
.
├── public/
│   ├── catalog/               # Galerías .webp reales organizadas por slug de camiseta
│   ├── images/                # Hero principal y banners promocionales/logísticos
│   └── logos/                 # Logotipos GOLTEX.uy (horizontales claro/oscuro y circulares)
├── src/
│   ├── app/
│   │   ├── [category]/        # Listado por categoría y ficha dinámica /[category]/[id]
│   │   ├── admin/             # Suite de 6 módulos (catálogo, dashboard, ventas, artículos, campañas, instagram-ai)
│   │   ├── api/               # Route Handlers (tienda, perfil, campañas, mapas y suite administrativa)
│   │   ├── cart/              # Página de carrito y checkout Uruguay
│   │   ├── mi-cuenta/         # Perfil personal y libreta de direcciones
│   │   ├── new-in/            # Novedades 2026
│   │   ├── orders/            # Historial y seguimiento de órdenes /[id]
│   │   ├── producto/[slug]/   # Redirección heredada por slug
│   │   ├── products/          # Catálogo completo
│   │   ├── search/            # Buscador global
│   │   └── wishlist/          # Favoritos
│   ├── components/
│   │   ├── admin/             # Shell administrativo, navegación, gráficos SVG y vistas de los 6 módulos
│   │   ├── home/              # Carrusel Hero Embla, banner promocional y portada
│   │   ├── layout/            # Header cinético, overlay de menú, modales globales, campañas y Footer FAQ
│   │   ├── maps/              # Selector interactivo de puntos de retiro en Uruguay
│   │   ├── motion/            # LazyMotion provider y primitivas animadas
│   │   ├── producto/          # Galería multiperspectiva/lightbox y configurador de dorsal en vivo
│   │   ├── store/             # CatalogExplorer, ProductCard, CartDrawer, JerseyVisual, BrandTrustPanel
│   │   └── ui/                # Primitivas CVA + Radix UI (Button, Badge, Card, Tabs, Input, Skeleton, Dialog)
│   ├── context/               # StoreProvider (SSR hydration, perfil, cupones globales, modales y carrito optimista)
│   ├── lib/
│   │   ├── analytics/         # Motor determinístico de recomendaciones Instagram AI
│   │   ├── campaigns/         # Consultas SSR con ventana temporal para banners y campañas
│   │   ├── catalog/           # Datos semilla (42 camisetas), sincronización y costos aislados
│   │   ├── firebase/          # Inicialización cliente/servidor y cliente tipado de API
│   │   ├── uruguay/           # Tarifas por departamento, dorsal, cupones y formateo $U
│   │   ├── motion.ts          # Curvas de animación compartidas
│   │   └── utils.ts           # Utilidades CSS (cn)
│   ├── styles/                # Variables de diseño, sombras semánticas y utilidades de animación
│   └── types/                 # Contratos TypeScript de dominio, campañas, admin BI y guía de talles
├── firestore.rules            # Reglas declarativas de mínimo privilegio (14 colecciones)
├── firebase-blueprint.json    # Esquema documental de entidades y colecciones
├── next.config.js             # Configuración Next.js (output standalone y headers de seguridad)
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
