# MasitasQR

Generador web gratuito, moderno y privado de códigos QR estáticos desarrollado por **MasitasIA**.

- **Dominio oficial:** [https://qr.masitasia.com.ar](https://qr.masitasia.com.ar)
- **Sitio principal:** [https://masitasia.com.ar](https://masitasia.com.ar)

---

## Características principales

- **100% gratuito y sin límites comerciales:** sin planes pagos, sin anuncios, sin marcas de agua ni redirecciones que caduquen.
- **Privacidad total en el navegador:** toda la codificación y generación gráfica ocurre del lado del cliente. Ninguna URL, mensaje ni contraseña Wi-Fi se envía a servidores externos.
- **6 tipos de contenido QR:**
  1. Sitio web (URL)
  2. Texto libre (UTF-8 completo, emojis y saltos de línea)
  3. Red Wi-Fi (`WPA/WPA2/WPA3`, `WEP` o abierta, con soporte de red oculta y escape de caracteres especiales)
  4. WhatsApp (`wa.me` con número internacional y mensaje predefinido)
  5. Correo electrónico (`mailto:` con asunto y cuerpo)
  6. Teléfono (`tel:`)
- **Personalización completa:**
  - Combinaciones predeterminadas de estilos con paleta invernal profesional.
  - Colores sólidos o degradados (lineal/radial), fondo transparente y colores independientes para esquinas, con validación de contraste WCAG en tiempo real.
  - Patrones de módulos sólidos continuos sin separaciones, variante redondeada sólida, silueta cuadrada o circular y estilos independientes para marcos y centros de esquinas.
  - Niveles de corrección de errores (`L`, `M`, `Q`, `H`).
  - Logotipo central opcional con control de tamaño, margen y ocultamiento de puntos, procesado localmente en memoria.
  - Control de calidad y resolución (`512px` a `4096px`), compresión para WebP/JPG y margen exterior proporcional (`0%` a `16%`).
- **Exportación directa:** descarga instantánea en **PNG**, **SVG** (vectorial), **WebP** y **JPG**, además de copiado rápido del payload al portapapeles.
- **Accesibilidad y tema claro/oscuro:** soporte automático de `color-scheme` del sistema con selector manual libre de parpadeos (FOUC), navegación por teclado y etiquetas accesibles.

---

## Tecnologías utilizadas

- **React 19** + **Next.js 16 (App Router)**
- **TypeScript**
- **Tailwind CSS v4**
- **Lucide React** (iconografía)
- **`qr-code-styling`** (motor de renderizado QR en cliente)
- **`@opennextjs/cloudflare` + Wrangler** (adaptador de producción para Cloudflare Workers)

---

## Arquitectura del proyecto

```text
scripts/
├── cf-cli.mjs               # Wrapper multiplataforma para OpenNext Cloudflare CLI
└── win32-cpsync-preload.mjs # Compatibilidad en Windows con rutas que contienen tildes
src/
├── app/
│   ├── globals.css          # Variables de diseño MasitasIA, modo claro/oscuro y utilidades
│   ├── icon.svg             # Favicon vectorial propio
│   ├── layout.tsx           # Metadata SEO, Open Graph, fuentes e inicialización de tema
│   ├── opengraph-image.tsx  # Imagen Open Graph generada estáticamente
│   ├── page.tsx             # Landing compacta + generador + secciones informativas
│   ├── robots.ts            # Reglas de indexación /robots.txt
│   └── sitemap.ts           # Mapa del sitio /sitemap.xml
├── components/
│   ├── generator/           # Selector de tipos, formularios dinámicos, personalización y vista previa
│   ├── layout/              # Header, Footer y secciones informativas (QR estáticos, FAQ, Privacidad)
│   ├── qr/                  # Wrapper cliente de qr-code-styling para renderizado y descarga
│   └── ui/                  # ThemeToggle y sistema discreto de notificaciones (Toast)
├── constants/
│   └── qr.ts                # Configuración del sitio, presets visuales y opciones
├── hooks/
│   ├── useQRGenerator.ts    # Estado centralizado del generador
│   └── useTheme.ts          # Gestión accesible de tema claro/oscuro/sistema
├── lib/
│   ├── qr/                  # Construcción de payloads QR y opciones de renderizado
│   ├── utils/               # Cálculo de luminancia relativa y contraste WCAG
│   └── validators/          # Validaciones específicas por tipo de QR
└── types/
    └── qr.ts                # Contratos TypeScript de toda la aplicación
```

---

## Requisitos previos

- **Node.js** `>= 20.9.0` (recomendado Node 22 LTS)
- **npm** `>= 10`

---

## Instalación y desarrollo local

1. **Instalar dependencias:**

   ```bash
   npm install
   ```

2. **Iniciar el servidor de desarrollo:**

   ```bash
   npm run dev
   ```

   Abrí [http://localhost:3000](http://localhost:3000) en tu navegador.

3. **Comprobar tipos, linter y compilación:**

   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```

---

## Despliegue en Cloudflare (`qr.masitasia.com.ar`)

El proyecto está preconfigurado con **OpenNext para Cloudflare Workers** mediante [`open-next.config.ts`](./open-next.config.ts) y [`wrangler.jsonc`](./wrangler.jsonc). No requiere variables de entorno obligatorias ni bases de datos.

### 1. Previsualización local en el runtime de Cloudflare (`workerd`)

```bash
npm run preview
```

### 2. Autenticación en Cloudflare (primera vez)

```bash
npx wrangler login
```

### 3. Publicar en producción

```bash
npm run deploy
```

### Configuración del dominio personalizado

En `wrangler.jsonc` ya se encuentra declarada la ruta de dominio personalizado:

```jsonc
"routes": [
  {
    "pattern": "qr.masitasia.com.ar",
    "custom_domain": true
  }
]
```

Asegurate de que la zona DNS `masitasia.com.ar` esté activa dentro de la misma cuenta de Cloudflare donde ejecutás `npm run deploy`. Wrangler aprovisionará automáticamente el certificado SSL/TLS y conectará el Worker a `https://qr.masitasia.com.ar`.

También podés conectar el repositorio de GitHub directamente desde **Cloudflare Dashboard → Workers & Pages → Create → Workers → Connect to Git**, configurando:

- **Build command:** `npx opennextjs-cloudflare build`
- **Deploy command:** `npx opennextjs-cloudflare deploy`

---

## Licencia y autoría

Distribuido bajo licencia **[MIT](./LICENSE)**. Proyecto libre y sin fines comerciales creado por **[MasitasIA](https://masitasia.com.ar)**.
