import type { DotType as LibraryDotType, Gradient, Options } from "qr-code-styling";
import type { DotStyleType, ExportFormat, QRCustomization } from "@/types/qr";

const SVG_NS = "http://www.w3.org/2000/svg";

function mapToLibraryDotType(dotsType: DotStyleType): LibraryDotType {
  if (dotsType === "solid-rounded") {
    return "square";
  }
  return dotsType;
}

function buildForegroundGradient(customization: QRCustomization): Gradient {
  const rotationRadians = (customization.fgGradientRotation * Math.PI) / 180;
  return {
    type: customization.fgGradientType,
    rotation: rotationRadians,
    colorStops: [
      { offset: 0, color: customization.fgColor },
      { offset: 1, color: customization.fgColorEnd },
    ],
  };
}

export function createQRStylingOptions(
  data: string,
  customization: QRCustomization,
  renderSize?: number
): Options {
  const effectiveSize = renderSize ?? customization.size;
  const finalMargin = Math.max(
    0,
    Math.round((effectiveSize * customization.margin) / 100)
  );

  const useGradient = customization.fgColorMode === "gradient";
  const fgGradient = useGradient
    ? buildForegroundGradient(customization)
    : undefined;

  const cornersSquareColor = customization.customCornerColors
    ? customization.cornersSquareColor
    : useGradient
      ? undefined
      : customization.fgColor;

  const cornersDotColor = customization.customCornerColors
    ? customization.cornersDotColor
    : useGradient
      ? undefined
      : customization.fgColor;

  return {
    type: "svg",
    shape: customization.shape,
    width: effectiveSize,
    height: effectiveSize,
    margin: finalMargin,
    data: data || "https://qr.masitasia.com.ar",
    image: customization.logoDataUrl ?? undefined,
    qrOptions: {
      typeNumber: 0,
      mode: "Byte",
      errorCorrectionLevel: customization.errorCorrectionLevel,
    },
    // Desactivamos hideBackgroundDots y margin nativos de qr-code-styling:
    // en la extensión SVG posicionamos el logo al tamaño exacto de logoSize
    // y despejamos los puntos según logoMargin sin achicar jamás el logotipo.
    imageOptions: {
      hideBackgroundDots: false,
      imageSize: customization.logoSize,
      margin: 0,
    },
    dotsOptions: {
      type: mapToLibraryDotType(customization.dotsType),
      color: useGradient ? undefined : customization.fgColor,
      gradient: fgGradient,
      // qr-code-styling requiere roundSize: true en shape: "circle" porque usa
      // _roundSize() para calcular índices enteros de matriz en el anillo circular.
      roundSize: customization.shape === "circle",
    },
    cornersSquareOptions: {
      type: customization.cornersSquareType,
      color: cornersSquareColor,
    },
    cornersDotOptions: {
      type: customization.cornersDotType,
      color: cornersDotColor,
    },
    backgroundOptions: {
      color: customization.transparentBg
        ? "transparent"
        : customization.bgColor,
      round:
        customization.shape === "circle" ? 1 : customization.backgroundRound,
    },
  };
}

function fmt(n: number): string {
  return Number(n.toFixed(2)).toString();
}

function buildRoundedRectPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  rTL: number,
  rTR: number,
  rBR: number,
  rBL: number
): string {
  const parts: string[] = [`M ${fmt(x1 + rTL)} ${fmt(y1)}`];
  parts.push(`L ${fmt(x2 - rTR)} ${fmt(y1)}`);
  if (rTR > 0) {
    parts.push(`A ${fmt(rTR)} ${fmt(rTR)} 0 0 1 ${fmt(x2)} ${fmt(y1 + rTR)}`);
  }
  parts.push(`L ${fmt(x2)} ${fmt(y2 - rBR)}`);
  if (rBR > 0) {
    parts.push(`A ${fmt(rBR)} ${fmt(rBR)} 0 0 1 ${fmt(x2 - rBR)} ${fmt(y2)}`);
  }
  parts.push(`L ${fmt(x1 + rBL)} ${fmt(y2)}`);
  if (rBL > 0) {
    parts.push(`A ${fmt(rBL)} ${fmt(rBL)} 0 0 1 ${fmt(x1)} ${fmt(y2 - rBL)}`);
  }
  parts.push(`L ${fmt(x1)} ${fmt(y1 + rTL)}`);
  if (rTL > 0) {
    parts.push(`A ${fmt(rTL)} ${fmt(rTL)} 0 0 1 ${fmt(x1 + rTL)} ${fmt(y1)}`);
  }
  parts.push("Z");
  return parts.join(" ");
}

interface ClearanceRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function getElementBounds(el: Element): ClearanceRect | null {
  const tag = el.tagName.toLowerCase();
  if (tag === "rect") {
    const x = Number(el.getAttribute("x"));
    const y = Number(el.getAttribute("y"));
    const w = Number(el.getAttribute("width"));
    const h = Number(el.getAttribute("height"));
    if (Number.isNaN(x) || Number.isNaN(y) || w <= 0 || h <= 0) return null;
    return { x1: x, y1: y, x2: x + w, y2: y + h };
  }
  if (tag === "circle") {
    const cx = Number(el.getAttribute("cx"));
    const cy = Number(el.getAttribute("cy"));
    const r = Number(el.getAttribute("r"));
    if (Number.isNaN(cx) || Number.isNaN(cy) || r <= 0) return null;
    return { x1: cx - r, y1: cy - r, x2: cx + r, y2: cy + r };
  }
  if (tag === "path") {
    // qr-code-styling inicia los paths de módulos con "M x y ..."
    const d = el.getAttribute("d") ?? "";
    const match = /^M\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/.exec(d.trim());
    if (!match) return null;
    const x = Number(match[1]);
    const y = Number(match[2]);
    if (Number.isNaN(x) || Number.isNaN(y)) return null;
    return { x1: x, y1: y, x2: x, y2: y };
  }
  return null;
}

function intersectsRect(a: ClearanceRect, b: ClearanceRect): boolean {
  return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
}

/**
 * Posiciona el <image> central con un tamaño exacto basado únicamente en
 * `logoSize` (sin que `logoMargin` lo achique jamás) y devuelve el área de
 * despeje ampliada por `logoMargin` para ocultar los módulos que la tocan.
 */
function layoutCenterLogo(
  svg: SVGElement,
  svgWidth: number,
  svgHeight: number,
  customization: QRCustomization
): ClearanceRect | null {
  const imageEl = svg.querySelector("image");
  if (!imageEl) return null;

  const origW = Number(imageEl.getAttribute("width")) || 1;
  const origH = Number(imageEl.getAttribute("height")) || 1;
  const aspect = origW > 0 && origH > 0 ? origW / origH : 1;

  const outerMargin = (svgWidth * customization.margin) / 100;
  const qrAreaSide = Math.max(1, svgWidth - 2 * outerMargin);
  const innerSide =
    customization.shape === "circle" ? qrAreaSide / Math.SQRT2 : qrAreaSide;

  // Escala visual continua y predecible (logoSize 0.20..0.85 -> 16%..42% del lado interior).
  const maxLogoSide = innerSide * (0.12 + customization.logoSize * 0.35);

  let drawW = maxLogoSide;
  let drawH = maxLogoSide;
  if (aspect > 1) {
    drawH = maxLogoSide / aspect;
  } else if (aspect < 1) {
    drawW = maxLogoSide * aspect;
  }

  const drawX = (svgWidth - drawW) / 2;
  const drawY = (svgHeight - drawH) / 2;

  imageEl.setAttribute("x", fmt(drawX));
  imageEl.setAttribute("y", fmt(drawY));
  imageEl.setAttribute("width", fmt(drawW));
  imageEl.setAttribute("height", fmt(drawH));
  imageEl.setAttribute("preserveAspectRatio", "xMidYMid meet");

  if (!customization.logoHideBackgroundDots) {
    return null;
  }

  const pad = (customization.logoMargin / 280) * svgWidth;
  return {
    x1: drawX - pad,
    y1: drawY - pad,
    x2: drawX + drawW + pad,
    y2: drawY + drawH + pad,
  };
}

/**
 * Reconstruye los módulos de una grilla cuadrada ("square" o "solid-rounded")
 * expandiendo únicamente los bordes que tocan a otro módulo adyacente para
 * eliminar el 100% de las separaciones blancas subpíxel sin engrosar bordes
 * exteriores. En "solid-rounded", redondea suavemente solo esquinas exteriores
 * expuestas (radio 26%) para evitar huecos excesivos.
 */
function enhanceContiguousSquareGrid(
  container: Element,
  doc: Document,
  mode: "square" | "solid-rounded"
): void {
  const rectNodes = Array.from(container.children).filter(
    (el): el is SVGRectElement => el.tagName.toLowerCase() === "rect"
  );
  if (rectNodes.length === 0) return;

  // Detectamos el tamaño de módulo estándar (el ancho más frecuente entre los <rect>).
  const sizeCounts = new Map<number, number>();
  for (const rect of rectNodes) {
    const w = Number(rect.getAttribute("width"));
    const h = Number(rect.getAttribute("height"));
    if (w > 0 && Math.abs(w - h) < 0.01) {
      const rounded = Math.round(w * 100) / 100;
      sizeCounts.set(rounded, (sizeCounts.get(rounded) ?? 0) + 1);
    }
  }

  let dotSize = 0;
  let maxCount = 0;
  for (const [size, count] of sizeCounts.entries()) {
    if (count > maxCount) {
      maxCount = count;
      dotSize = size;
    }
  }
  if (dotSize <= 0) return;

  type ModuleEntry = {
    el: SVGRectElement;
    x: number;
    y: number;
    col: number;
    row: number;
  };

  const modules: ModuleEntry[] = [];
  let minX = Infinity;
  let minY = Infinity;

  for (const rect of rectNodes) {
    const w = Number(rect.getAttribute("width"));
    const h = Number(rect.getAttribute("height"));
    if (Math.abs(w - dotSize) > 0.1 || Math.abs(h - dotSize) > 0.1) continue;
    const x = Number(rect.getAttribute("x"));
    const y = Number(rect.getAttribute("y"));
    if (Number.isNaN(x) || Number.isNaN(y)) continue;
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    modules.push({ el: rect, x, y, col: 0, row: 0 });
  }

  if (modules.length === 0) return;

  const occupied = new Set<string>();
  for (const m of modules) {
    m.col = Math.round((m.x - minX) / dotSize);
    m.row = Math.round((m.y - minY) / dotSize);
    occupied.add(`${m.col},${m.row}`);
  }

  // Solapamiento interno exclusivo en bordes conectados: sella uniones a cualquier DPI/zoom.
  const bleed = Math.max(0.55, dotSize * 0.06);
  const cornerRadius = mode === "solid-rounded" ? dotSize * 0.26 : 0;

  for (const m of modules) {
    const hasTop = occupied.has(`${m.col},${m.row - 1}`);
    const hasBottom = occupied.has(`${m.col},${m.row + 1}`);
    const hasLeft = occupied.has(`${m.col - 1},${m.row}`);
    const hasRight = occupied.has(`${m.col + 1},${m.row}`);

    const x1 = hasLeft ? m.x - bleed : m.x;
    const y1 = hasTop ? m.y - bleed : m.y;
    const x2 = hasRight ? m.x + dotSize + bleed : m.x + dotSize;
    const y2 = hasBottom ? m.y + dotSize + bleed : m.y + dotSize;

    if (mode === "square") {
      m.el.setAttribute("x", fmt(x1));
      m.el.setAttribute("y", fmt(y1));
      m.el.setAttribute("width", fmt(x2 - x1));
      m.el.setAttribute("height", fmt(y2 - y1));
    } else {
      const rTL = !hasTop && !hasLeft ? cornerRadius : 0;
      const rTR = !hasTop && !hasRight ? cornerRadius : 0;
      const rBR = !hasBottom && !hasRight ? cornerRadius : 0;
      const rBL = !hasBottom && !hasLeft ? cornerRadius : 0;

      if (rTL === 0 && rTR === 0 && rBR === 0 && rBL === 0) {
        m.el.setAttribute("x", fmt(x1));
        m.el.setAttribute("y", fmt(y1));
        m.el.setAttribute("width", fmt(x2 - x1));
        m.el.setAttribute("height", fmt(y2 - y1));
      } else {
        const path = doc.createElementNS(SVG_NS, "path");
        path.setAttribute(
          "d",
          buildRoundedRectPath(x1, y1, x2, y2, rTL, rTR, rBR, rBL)
        );
        m.el.parentNode?.replaceChild(path, m.el);
      }
    }
  }
}

/**
 * Crea una extensión SVG para `qr-code-styling` que:
 * 1. Posiciona el logotipo central al tamaño exacto de `logoSize` y despeja
 *    los módulos en el área de `logoMargin` sin achicar jamás el logotipo.
 * 2. Elimina separaciones blancas entre módulos adyacentes en todos los estilos
 *    conectados y soporta la variante "solid-rounded".
 */
export function createSeamlessDotsExtension(customization: QRCustomization) {
  const { dotsType } = customization;

  return function applySeamlessDotsExtension(
    svg: SVGElement,
    options: Options
  ): void {
    // qr-code-styling agrega shape-rendering="crispEdges" cuando roundSize es false,
    // lo cual vuelve dentadas las curvas; lo quitamos para mantener suavizado limpio.
    svg.removeAttribute("shape-rendering");

    const svgWidth = Number(svg.getAttribute("width")) || options.width || 280;
    const svgHeight =
      Number(svg.getAttribute("height")) || options.height || 280;

    const clearance = layoutCenterLogo(svg, svgWidth, svgHeight, customization);

    const defs = svg.querySelector("defs");
    if (!defs) return;

    const dotsClipPath = Array.from(defs.querySelectorAll("clipPath")).find(
      (el) => el.id.startsWith("clip-path-dot-color-")
    );
    if (!dotsClipPath) return;

    // Despejamos los módulos que caen dentro del área del logotipo + margen.
    if (clearance) {
      for (const child of Array.from(dotsClipPath.children)) {
        const bounds = getElementBounds(child);
        if (bounds && intersectsRect(bounds, clearance)) {
          child.remove();
        }
      }
    }

    if (dotsType === "dots") {
      return;
    }

    const clipId = dotsClipPath.id;
    const clippedRect = Array.from(svg.querySelectorAll("rect")).find(
      (rect) => {
        const clipAttr = rect.getAttribute("clip-path") ?? "";
        return clipAttr.includes(clipId);
      }
    );
    if (!clippedRect) return;

    const fill = clippedRect.getAttribute("fill");
    if (!fill) return;

    const doc = svg.ownerDocument;
    const isGradientFill = fill.trim().startsWith("url(");

    const isContiguousGrid =
      dotsType === "square" || dotsType === "solid-rounded";

    if (isContiguousGrid) {
      enhanceContiguousSquareGrid(dotsClipPath, doc, dotsType);
    }

    const needsStrokeSealer = !isContiguousGrid;
    const seamStrokeWidth = Number(
      Math.max(0.55, svgWidth * 0.0022).toFixed(2)
    );

    if (isGradientFill) {
      const maskId = clipId.replace("clip-path-", "mask-");
      const mask = doc.createElementNS(SVG_NS, "mask");
      mask.setAttribute("id", maskId);
      mask.setAttribute("maskUnits", "userSpaceOnUse");
      mask.setAttribute("x", "0");
      mask.setAttribute("y", "0");
      mask.setAttribute("width", String(svgWidth));
      mask.setAttribute("height", String(svgHeight));

      const maskGroup = doc.createElementNS(SVG_NS, "g");
      maskGroup.setAttribute("fill", "#ffffff");
      if (needsStrokeSealer) {
        maskGroup.setAttribute("stroke", "#ffffff");
        maskGroup.setAttribute("stroke-width", String(seamStrokeWidth));
        maskGroup.setAttribute("stroke-linejoin", "round");
        maskGroup.setAttribute("stroke-linecap", "round");
      }

      while (dotsClipPath.firstChild) {
        maskGroup.appendChild(dotsClipPath.firstChild);
      }

      mask.appendChild(maskGroup);
      defs.replaceChild(mask, dotsClipPath);

      clippedRect.removeAttribute("clip-path");
      clippedRect.setAttribute("mask", `url('#${maskId}')`);
    } else {
      const group = doc.createElementNS(SVG_NS, "g");
      group.setAttribute("fill", fill);
      if (needsStrokeSealer) {
        group.setAttribute("stroke", fill);
        group.setAttribute("stroke-width", String(seamStrokeWidth));
        group.setAttribute("stroke-linejoin", "round");
        group.setAttribute("stroke-linecap", "round");
      }

      while (dotsClipPath.firstChild) {
        group.appendChild(dotsClipPath.firstChild);
      }

      clippedRect.parentNode?.replaceChild(group, clippedRect);
      dotsClipPath.remove();
    }
  };
}

export async function rasterizeSvgBlob(
  svgBlob: Blob,
  size: number,
  format: Exclude<ExportFormat, "svg">,
  quality: number,
  jpegBackdropColor?: string
): Promise<Blob> {
  const objectUrl = URL.createObjectURL(svgBlob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () =>
        reject(new Error("No se pudo rasterizar el código QR."));
      image.src = objectUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("No se pudo inicializar el lienzo de exportación.");
    }

    if (format === "jpeg") {
      ctx.fillStyle = jpegBackdropColor ?? "#FFFFFF";
      ctx.fillRect(0, 0, size, size);
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, size, size);

    const mimeType =
      format === "png"
        ? "image/png"
        : format === "webp"
          ? "image/webp"
          : "image/jpeg";

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(
        resolve,
        mimeType,
        format === "png" ? undefined : quality
      );
    });

    if (!blob) {
      throw new Error("No se pudo generar el archivo de imagen.");
    }

    return blob;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildDownloadFilename(
  type: string,
  format: ExportFormat,
  size?: number
): string {
  const safeType = type.replace(/[^a-z0-9-]/gi, "").toLowerCase() || "codigo";
  const ext = format === "jpeg" ? "jpg" : format;
  const sizeSuffix = format === "svg" || !size ? "" : `-${size}px`;
  return `masitasqr-${safeType}${sizeSuffix}.${ext}`;
}
