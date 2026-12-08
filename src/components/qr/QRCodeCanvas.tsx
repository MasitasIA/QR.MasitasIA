"use client";

import {
  forwardRef,
  useDeferredValue,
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

type QRCodeStylingCtor = typeof QRCodeStylingType;
let qrStylingModulePromise: Promise<QRCodeStylingCtor> | null = null;

function getQRCodeStylingCtor(): Promise<QRCodeStylingCtor> {
  if (!qrStylingModulePromise) {
    qrStylingModulePromise = import("qr-code-styling").then(
      (mod) => mod.default
    );
  }
  return qrStylingModulePromise;
}

export const QRCodeCanvas = forwardRef<QRCodeCanvasHandle, QRCodeCanvasProps>(
  function QRCodeCanvas(
    { payload, customization, isValid, displaySize = DEFAULT_PREVIEW_SIZE },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isReady, setIsReady] = useState(false);

    // React 19 deferred values keep color pickers and range sliders responsive at 60fps
    // while QR SVG regeneration yields to active user input.
    const deferredPayload = useDeferredValue(payload);
    const deferredCustomization = useDeferredValue(customization);

    useEffect(() => {
      let cancelled = false;
      let frameId: number | null = null;

      frameId = window.requestAnimationFrame(() => {
        void getQRCodeStylingCtor().then((QRCodeStyling) => {
          if (cancelled || !containerRef.current) return;

          const options = createQRStylingOptions(
            deferredPayload,
            deferredCustomization,
            Math.max(displaySize * 2, 560)
          );

          const instance = new QRCodeStyling(options);
          instance.applyExtension(
            createSeamlessDotsExtension(deferredCustomization)
          );
          containerRef.current.innerHTML = "";
          instance.append(containerRef.current);
          setIsReady(true);
        });
      });

      return () => {
        cancelled = true;
        if (frameId !== null) {
          window.cancelAnimationFrame(frameId);
        }
      };
    }, [deferredPayload, deferredCustomization, displaySize]);

    useImperativeHandle(
      ref,
      () => ({
        async download(format: ExportFormat, contentType: QRContentType) {
          const QRCodeStyling = await getQRCodeStylingCtor();
          const exportOptions = createQRStylingOptions(
            payload,
            customization,
            customization.size
          );
          exportOptions.type = "svg";

          const exportInstance = new QRCodeStyling(exportOptions);
          exportInstance.applyExtension(
            createSeamlessDotsExtension(customization)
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
