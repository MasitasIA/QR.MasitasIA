import type { ContrastCheckResult } from "@/types/qr";

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return { r, g, b };
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return { r, g, b };
  }
  return null;
}

function srgbChannelToLinear(channel: number): number {
  const normalized = channel / 255;
  return normalized <= 0.03928
    ? normalized / 12.92
    : Math.pow((normalized + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0;
  const r = srgbChannelToLinear(rgb.r);
  const g = srgbChannelToLinear(rgb.g);
  const b = srgbChannelToLinear(rgb.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function normalizeHexColor(input: string, fallback: string): string {
  const trimmed = input.trim();
  const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  if (/^#[0-9a-fA-F]{6}$/.test(withHash)) {
    return withHash.toUpperCase();
  }
  if (/^#[0-9a-fA-F]{3}$/.test(withHash)) {
    const [, r, g, b] = withHash;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return fallback.toUpperCase();
}

export function evaluateQRContrast(
  fgHex: string,
  bgHex: string,
  options?: {
    fgHexEnd?: string;
    transparentBg?: boolean;
  }
): ContrastCheckResult {
  if (options?.transparentBg) {
    return {
      ratio: 21,
      level: "good",
      isReadable: true,
      isInverted: false,
      message:
        "Fondo transparente activo: asegurate de colocar el QR sobre una superficie que contraste bien con el color del código.",
    };
  }

  const fgLumStart = getRelativeLuminance(fgHex);
  const bgLum = getRelativeLuminance(bgHex);
  const startRatio = getContrastRatio(fgHex, bgHex);

  let effectiveRatio = startRatio;
  let isInverted = fgLumStart > bgLum;

  if (options?.fgHexEnd) {
    const endRatio = getContrastRatio(options.fgHexEnd, bgHex);
    const fgLumEnd = getRelativeLuminance(options.fgHexEnd);
    if (endRatio < effectiveRatio) {
      effectiveRatio = endRatio;
      isInverted = fgLumEnd > bgLum;
    }
  }

  const ratio = Number(effectiveRatio.toFixed(2));

  if (ratio < 2.5) {
    return {
      ratio,
      level: "poor",
      isReadable: false,
      isInverted,
      message:
        "Contraste crítico: muchas cámaras no podrán leer este código QR. Elegí colores más diferenciados.",
    };
  }

  if (ratio < 4.5) {
    return {
      ratio,
      level: "warning",
      isReadable: true,
      isInverted,
      message: isInverted
        ? "Contraste moderado y colores invertidos (código claro sobre fondo oscuro). Probá escanearlo antes de imprimir."
        : "Contraste bajo (menor a 4.5:1). Se recomienda oscurecer el código o aclarar el fondo para una lectura óptima.",
    };
  }

  if (isInverted) {
    return {
      ratio,
      level: "warning",
      isReadable: true,
      isInverted: true,
      message:
        "Buen contraste, pero el código es más claro que el fondo. Algunos lectores antiguos prefieren puntos oscuros sobre fondo claro.",
    };
  }

  if (ratio >= 7) {
    return {
      ratio,
      level: "excellent",
      isReadable: true,
      isInverted: false,
      message: "Contraste excelente para lectura rápida en pantalla e impresión.",
    };
  }

  return {
    ratio,
    level: "good",
    isReadable: true,
    isInverted: false,
    message: "Buen contraste. El código QR es claramente legible.",
  };
}
