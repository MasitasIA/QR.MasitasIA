import type {
  CornerDotStyleType,
  CornerSquareStyleType,
  DotStyleType,
  ErrorCorrectionLevelType,
  ExportFormat,
  QRContentType,
  QRCustomization,
  QRFormState,
  QRGradientType,
  QRShapeType,
  QRStylePreset,
  QualityPresetId,
} from "@/types/qr";

export const SITE_CONFIG = {
  name: "MasitasQR",
  domain: "qr.masitasia.com.ar",
  url: "https://qr.masitasia.com.ar",
  brandName: "MasitasIA",
  brandUrl: "https://masitasia.com.ar",
  githubUrl: "https://github.com/masitasia",
  title: "Generador de códigos QR gratis sin vencimiento | MasitasQR",
  description:
    "Creá códigos QR gratis, sin registro y que nunca vencen. Personalizá colores, degradados y logo, y descargá en PNG 4K, SVG, WebP o JPG al instante.",
} as const;

export const FAQ_ITEMS: Array<{ question: string; answer: string }> = [
  {
    question:
      "¿MasitasQR es realmente gratis o los códigos vencen con el tiempo?",
    answer:
      "Es 100% gratuito y sin trampas. Muchos generadores crean «QR dinámicos» que dejan de funcionar tras unos días de prueba si no pagás una suscripción. MasitasQR genera códigos QR estáticos puros: no dependen de nosotros para funcionar y jamás vencen.",
  },
  {
    question: "¿Es seguro poner la contraseña de mi red Wi-Fi acá?",
    answer:
      "Sí. Toda la generación ocurre localmente dentro de la memoria de tu propio navegador mediante JavaScript. No enviamos el nombre de tu red, tu contraseña ni ningún otro dato a servidores externos.",
  },
  {
    question: "¿Qué diferencia hay entre descargar en PNG, SVG, WebP o JPG?",
    answer:
      "PNG (hasta 4K) conserva calidad sin pérdida y permite fondo transparente, ideal para diseños y presentaciones. SVG es vectorial e infinitamente escalable para imprenta y cartelería. WebP y JPG generan archivos más livianos para web, redes sociales y WhatsApp.",
  },
  {
    question: "¿Puedo cambiar el enlace de un código QR después de imprimirlo?",
    answer:
      "No. Al ser un código QR estático, el contenido está codificado directamente en el dibujo del código. Si necesitás cambiar el enlace o la contraseña en el futuro, simplemente tenés que generar y descargar un nuevo código QR.",
  },
  {
    question: "¿Qué nivel de corrección de errores me conviene elegir?",
    answer:
      "Para la mayoría de los usos digitales o impresos estándar, el nivel Medio (M - 15%) ofrece el equilibrio ideal. Si agregás un logotipo en el centro o el código estará expuesto a roces en exteriores, usá Alto (Q - 25%) o Máximo (H - 30%).",
  },
  {
    question: "¿Por qué es importante el contraste de colores en un código QR?",
    answer:
      "Las cámaras leen la diferencia de luminosidad entre los módulos oscuros y el fondo claro. Si ambos colores son muy parecidos o si invertís los tonos (puntos claros sobre fondo oscuro), algunos lectores pueden tardar o fallar. Nuestro indicador de contraste te avisa en tiempo real.",
  },
];

export const QR_TYPES_META: Array<{
  id: QRContentType;
  label: string;
  shortLabel: string;
  description: string;
}> = [
  {
    id: "url",
    label: "Sitio web (URL)",
    shortLabel: "URL",
    description: "Enlace a cualquier página web, portafolio o red social.",
  },
  {
    id: "text",
    label: "Texto libre",
    shortLabel: "Texto",
    description: "Notas, códigos, frases o información sin conexión.",
  },
  {
    id: "wifi",
    label: "Red Wi-Fi",
    shortLabel: "Wi-Fi",
    description: "Conectate a una red Wi-Fi escaneando sin escribir la clave.",
  },
  {
    id: "whatsapp",
    label: "WhatsApp",
    shortLabel: "WhatsApp",
    description: "Iniciá un chat directo con un mensaje predefinido.",
  },
  {
    id: "email",
    label: "Correo electrónico",
    shortLabel: "Email",
    description: "Prepará un correo con destinatario, asunto y mensaje.",
  },
  {
    id: "phone",
    label: "Teléfono",
    shortLabel: "Teléfono",
    description: "Realizá una llamada directa a un número telefónico.",
  },
];

export const INITIAL_FORM_STATE: QRFormState = {
  url: {
    url: "https://masitasia.com.ar",
  },
  text: {
    text: "",
  },
  wifi: {
    ssid: "",
    password: "",
    encryption: "WPA",
    hidden: false,
  },
  email: {
    email: "",
    subject: "",
    body: "",
  },
  phone: {
    phone: "",
  },
  whatsapp: {
    phone: "",
    message: "",
  },
};

export const DEFAULT_CUSTOMIZATION: QRCustomization = {
  fgColor: "#1B4965",
  fgColorMode: "solid",
  fgColorEnd: "#0E7490",
  fgGradientType: "linear",
  fgGradientRotation: 45,
  bgColor: "#FFFFFF",
  transparentBg: false,
  backgroundRound: 0.12,
  shape: "square",
  dotsType: "square",
  cornersSquareType: "extra-rounded",
  cornersDotType: "dot",
  customCornerColors: false,
  cornersSquareColor: "#1B4965",
  cornersDotColor: "#0E7490",
  size: 1024,
  exportQuality: 0.92,
  margin: 5,
  errorCorrectionLevel: "M",
  logoDataUrl: null,
  logoName: null,
  logoSize: 0.45,
  logoMargin: 6,
  logoHideBackgroundDots: true,
};

export const STYLE_PRESETS: QRStylePreset[] = [
  {
    id: "fiordo",
    name: "Fiordo",
    description: "Azul invernal profundo con módulos sólidos continuos",
    fgColor: "#1B4965",
    fgColorMode: "solid",
    bgColor: "#FFFFFF",
    backgroundRound: 0.12,
    shape: "square",
    dotsType: "square",
    cornersSquareType: "extra-rounded",
    cornersDotType: "dot",
    customCornerColors: false,
  },
  {
    id: "classic",
    name: "Clásico Puro",
    description: "Máxima legibilidad universal en pizarra y blanco",
    fgColor: "#0F1E2E",
    fgColorMode: "solid",
    bgColor: "#FFFFFF",
    backgroundRound: 0,
    shape: "square",
    dotsType: "square",
    cornersSquareType: "square",
    cornersDotType: "square",
    customCornerColors: false,
  },
  {
    id: "glaciar",
    name: "Glaciar",
    description: "Degradado lineal de azul fiordo a cian helado",
    fgColor: "#13364B",
    fgColorMode: "gradient",
    fgColorEnd: "#0E7490",
    fgGradientType: "linear",
    fgGradientRotation: 135,
    bgColor: "#FFFFFF",
    backgroundRound: 0.16,
    shape: "square",
    dotsType: "solid-rounded",
    cornersSquareType: "extra-rounded",
    cornersDotType: "dot",
    customCornerColors: false,
  },
  {
    id: "pino-invernal",
    name: "Pino Invernal",
    description: "Verde nórdico profundo con acento turquesa en esquinas",
    fgColor: "#113B32",
    fgColorMode: "solid",
    bgColor: "#F5FAF8",
    backgroundRound: 0.14,
    shape: "square",
    dotsType: "classy-rounded",
    cornersSquareType: "extra-rounded",
    cornersDotType: "dot",
    customCornerColors: true,
    cornersSquareColor: "#113B32",
    cornersDotColor: "#0F766E",
  },
  {
    id: "aurora-boreal",
    name: "Aurora Boreal",
    description: "Degradado frío azul petróleo a índigo polar",
    fgColor: "#1B4965",
    fgColorMode: "gradient",
    fgColorEnd: "#4338CA",
    fgGradientType: "linear",
    fgGradientRotation: 45,
    bgColor: "#F8FBFF",
    backgroundRound: 0.14,
    shape: "square",
    dotsType: "extra-rounded",
    cornersSquareType: "extra-rounded",
    cornersDotType: "dot",
    customCornerColors: false,
  },
  {
    id: "nieve-polar",
    name: "Nieve Polar",
    description: "Diseño circular minimalista en tonos árticos",
    fgColor: "#0F1E2E",
    fgColorMode: "solid",
    bgColor: "#F4F8FB",
    backgroundRound: 0.5,
    shape: "circle",
    dotsType: "dots",
    cornersSquareType: "dot",
    cornersDotType: "dot",
    customCornerColors: true,
    cornersSquareColor: "#1B4965",
    cornersDotColor: "#0E7490",
  },
];

export const QR_SHAPE_OPTIONS: Array<{
  value: QRShapeType;
  label: string;
  hint: string;
}> = [
  { value: "square", label: "Cuadrado", hint: "Formato tradicional" },
  { value: "circle", label: "Circular", hint: "Silueta redonda" },
];

export const GRADIENT_TYPE_OPTIONS: Array<{
  value: QRGradientType;
  label: string;
}> = [
  { value: "linear", label: "Lineal" },
  { value: "radial", label: "Radial" },
];

export const GRADIENT_ANGLE_PRESETS = [0, 45, 90, 135] as const;

export const BACKGROUND_ROUND_OPTIONS: Array<{
  value: number;
  label: string;
}> = [
  { value: 0, label: "Cuadrado" },
  { value: 0.12, label: "Redondeado" },
  { value: 0.24, label: "Muy redondeado" },
];

export const DOT_STYLE_OPTIONS: Array<{ value: DotStyleType; label: string }> = [
  { value: "square", label: "Sólido continuo" },
  { value: "solid-rounded", label: "Redondeado sólido" },
  { value: "rounded", label: "Redondeado" },
  { value: "extra-rounded", label: "Muy suave" },
  { value: "dots", label: "Puntos" },
  { value: "classy", label: "Clásico" },
  { value: "classy-rounded", label: "Elegante" },
];

export const CORNER_SQUARE_OPTIONS: Array<{
  value: CornerSquareStyleType;
  label: string;
}> = [
  { value: "square", label: "Cuadrada" },
  { value: "extra-rounded", label: "Redondeada" },
  { value: "dot", label: "Circular" },
];

export const CORNER_DOT_OPTIONS: Array<{
  value: CornerDotStyleType;
  label: string;
}> = [
  { value: "square", label: "Cuadrado" },
  { value: "dot", label: "Punto" },
];

export const ERROR_CORRECTION_OPTIONS: Array<{
  value: ErrorCorrectionLevelType;
  label: string;
  recovery: string;
  hint: string;
}> = [
  {
    value: "L",
    label: "Bajo (L)",
    recovery: "7%",
    hint: "Código más simple, ideal para textos largos sin logo.",
  },
  {
    value: "M",
    label: "Medio (M)",
    recovery: "15%",
    hint: "Equilibrio recomendado para uso general.",
  },
  {
    value: "Q",
    label: "Alto (Q)",
    recovery: "25%",
    hint: "Mayor resistencia para impresiones o superficies curvas.",
  },
  {
    value: "H",
    label: "Máximo (H)",
    recovery: "30%",
    hint: "Ideal cuando agregás un logotipo central.",
  },
];

export const QUALITY_PRESETS: Array<{
  id: QualityPresetId;
  label: string;
  badge: string;
  size: number;
  hint: string;
}> = [
  {
    id: "web",
    label: "Web",
    badge: "512 px",
    size: 512,
    hint: "Liviano para web y correos",
  },
  {
    id: "standard",
    label: "HD",
    badge: "1024 px",
    size: 1024,
    hint: "Ideal para redes y PDFs",
  },
  {
    id: "high",
    label: "Full HD",
    badge: "2048 px",
    size: 2048,
    hint: "Alta nitidez para folletos",
  },
  {
    id: "ultra",
    label: "Ultra 4K",
    badge: "4096 px",
    size: 4096,
    hint: "Imprenta y cartelería grande",
  },
];

export const EXPORT_FORMAT_OPTIONS: Array<{
  value: ExportFormat;
  label: string;
  hint: string;
}> = [
  { value: "png", label: "PNG", hint: "Sin pérdida" },
  { value: "svg", label: "SVG", hint: "Vectorial" },
  { value: "webp", label: "WebP", hint: "Liviano" },
  { value: "jpeg", label: "JPG", hint: "Universal" },
];

export const MARGIN_PRESETS = [0, 4, 8, 12, 16] as const;

export const COMPRESSION_QUALITY_OPTIONS: Array<{
  value: number;
  label: string;
}> = [
  { value: 0.78, label: "Liviana (78%)" },
  { value: 0.92, label: "Alta (92%)" },
  { value: 1, label: "Máxima (100%)" },
];
