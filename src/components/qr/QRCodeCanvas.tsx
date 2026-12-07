"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import type QRCodeStylingType from "qr-code-styling";
import {
  buildDownloadFilename,
  createQRStylingOptions,
  createSeamlessDotsExtension,
  rasterizeSvgBlob,
  triggerBlobDownload,
} from "@/lib/qr/options";
import type { ExportFormat, QRContentType, QRCustomization } from "@/types/qr";

export interface QRCodeCanvasHandle {
  download: (format: ExportFormat, contentType: QRContentType) => Promise<void>;
}

interface QRCodeCanvasProps {
  payload: string;
  customization: QRCustomization;
  isValid: boolean;
  displaySize?: number;
}

const DEFAULT_PREVIEW_SIZE = 280;

export const QRCodeCanvas = forwardRef<QRCodeCanvasHandle, QRCodeCanvasProps>(
  function QRCodeCanvas(
    { payload, customization, isValid, displaySize = DEFAULT_PREVIEW_SIZE },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const qrInstanceRef = useRef<QRCodeStylingType | null>(null);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
      let cancelled = false;

      async function initQR() {
        const mod = await import("qr-code-styling");
        if (cancelled || !containerRef.current) return;

        const QRCodeStyling = mod.default;
        const options = createQRStylingOptions(
          payload,
          customization,
          Math.max(displaySize, 200)
        );

        const instance = new QRCodeStyling(options);
        instance.applyExtension(
          createSeamlessDotsExtension(customization.dotsType)
        );
        containerRef.current.innerHTML = "";
        instance.append(containerRef.current);
        qrInstanceRef.current = instance;
        setIsReady(true);
      }

      void initQR();

      return () => {
        cancelled = true;
      };
    }, [payload, customization, displaySize]);

    useImperativeHandle(
      ref,
      () => ({
        async download(format: ExportFormat, contentType: QRContentType) {
          const mod = await import("qr-code-styling");
          const QRCodeStyling = mod.default;
          const exportOptions = createQRStylingOptions(
            payload,
            customization,
            customization.size
          );
          exportOptions.type = "svg";

          const exportInstance = new QRCodeStyling(exportOptions);
          exportInstance.applyExtension(
            createSeamlessDotsExtension(customization.dotsType)
          );

          const rawSvg = await exportInstance.getRawData("svg");
          if (!(rawSvg instanceof Blob)) {
            throw new Error("No se pudo generar el archivo SVG del código QR.");
          }

          const filename = buildDownloadFilename(
            contentType,
            format,
            customization.size
          );

          if (format === "svg") {
            triggerBlobDownload(rawSvg, filename);
            return;
          }

          const rasterBlob = await rasterizeSvgBlob(
            rawSvg,
            customization.size,
            format,
            customization.exportQuality,
            customization.transparentBg ? "#FFFFFF" : customization.bgColor
          );
          triggerBlobDownload(rasterBlob, filename);
        },
      }),
      [payload, customization]
    );

    return (
      <div className="relative flex items-center justify-center">
        <div
          ref={containerRef}
          style={{ width: displaySize, height: displaySize }}
          aria-label={
            isValid
              ? "Vista previa del código QR generado"
              : "Vista previa de ejemplo del código QR"
          }
          role="img"
          className={`flex items-center justify-center drop-shadow-sm transition-opacity duration-200 [&_canvas]:max-h-full [&_canvas]:max-w-full [&_svg]:h-full [&_svg]:w-full ${
            !isReady
              ? "opacity-0"
              : isValid
                ? "opacity-100"
                : "opacity-35 grayscale"
          }`}
        />

        {!isReady && (
          <div
            aria-hidden="true"
            style={{ width: displaySize, height: displaySize }}
            className="absolute inset-0 flex items-center justify-center rounded-2xl border border-border-subtle bg-surface"
          >
            <div className="h-8 w-8 animate-pulse rounded-xl bg-complement/60" />
          </div>
        )}
      </div>
    );
  }
);
