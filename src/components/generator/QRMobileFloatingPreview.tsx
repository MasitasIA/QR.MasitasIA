"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  AlertTriangle,
  Download,
  Maximize2,
  Minimize2,
  QrCode,
  X,
} from "lucide-react";
import { QRCodeCanvas } from "@/components/qr/QRCodeCanvas";
import { QUALITY_PRESETS } from "@/constants/qr";
import type {
  ContrastCheckResult,
  ExportFormat,
  QRCustomization,
  ValidationResult,
} from "@/types/qr";

interface QRMobileFloatingPreviewProps {
  payload: string;
  customization: QRCustomization;
  validation: ValidationResult;
  contrast: ContrastCheckResult;
  exportFormat: ExportFormat;
  isDownloading: boolean;
  hideWhenVisibleRef: React.RefObject<HTMLDivElement | null>;
  onDownload: (overrideFormat?: ExportFormat) => void;
}

const MOBILE_MEDIA_QUERY = "(max-width: 1023px)";

function subscribeMobileViewport(onStoreChange: () => void): () => void {
  const mql = window.matchMedia(MOBILE_MEDIA_QUERY);
  mql.addEventListener("change", onStoreChange);
  return () => mql.removeEventListener("change", onStoreChange);
}

function getMobileViewportSnapshot(): boolean {
  return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
}

function getMobileViewportServerSnapshot(): boolean {
  return false;
}

export function QRMobileFloatingPreview({
  payload,
  customization,
  validation,
  contrast,
  exportFormat,
  isDownloading,
  hideWhenVisibleRef,
  onDownload,
}: QRMobileFloatingPreviewProps) {
  const isMobileViewport = useSyncExternalStore(
    subscribeMobileViewport,
    getMobileViewportSnapshot,
    getMobileViewportServerSnapshot
  );
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isMainPreviewVisible, setIsMainPreviewVisible] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const canExport = validation.isValid && !validation.isEmpty;
  const formatLabel =
    exportFormat === "jpeg" ? "JPG" : exportFormat.toUpperCase();
  const qualityMeta = QUALITY_PRESETS.find((q) => q.size === customization.size);
  const effectivePayload = canExport ? payload : "https://qr.masitasia.com.ar";

  useEffect(() => {
    const target = hideWhenVisibleRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsMainPreviewVisible(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.25 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hideWhenVisibleRef]);

  // Fallback for browsers without native <dialog closedby="any"> support (e.g., Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => setIsModalOpen(false);
    dialog.addEventListener("close", handleClose);

    const supportsClosedBy = "closedBy" in HTMLDialogElement.prototype;
    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const isInside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!isInside) {
        dialog.close();
      }
    };

    if (!supportsClosedBy) {
      dialog.addEventListener("click", handleBackdropClick);
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      if (!supportsClosedBy) {
        dialog.removeEventListener("click", handleBackdropClick);
      }
    };
  }, []);

  const openModal = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    setIsModalOpen(true);
    dialog.showModal();
  };

  const closeModal = () => {
    dialogRef.current?.close();
  };

  const showFloatingWidget =
    isMobileViewport && !isMainPreviewVisible && !isModalOpen;

  if (!isMobileViewport) {
    return null;
  }

  return (
    <div className="lg:hidden">
      {/* Floating compact preview widget across the page */}
      {showFloatingWidget && (
        <div
          aria-label="Vista previa flotante del código QR"
          className="fixed right-4 bottom-4 z-40"
        >
          {isMinimized ? (
            <button
              type="button"
              onClick={() => setIsMinimized(false)}
              className="glass-panel flex min-h-12 items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold text-main shadow-lg transition-transform active:scale-95 cursor-pointer"
            >
              <QrCode className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>Ver QR</span>
              <span
                className={`h-2 w-2 rounded-full ${
                  canExport ? "bg-emerald-500" : "bg-muted-text/60"
                }`}
                aria-hidden="true"
              />
            </button>
          ) : (
            <div className="glass-panel flex flex-col items-center gap-2 rounded-2xl p-2.5 shadow-xl">
              <div className="flex w-full items-center justify-between gap-2 px-0.5">
                <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-secondary-text">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      !contrast.isReadable
                        ? "bg-rose-500"
                        : canExport
                          ? "bg-emerald-500"
                          : "bg-muted-text/60"
                    }`}
                    aria-hidden="true"
                  />
                  QR en vivo
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={openModal}
                    aria-label="Ampliar vista previa del código QR"
                    title="Ampliar"
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md text-secondary-text hover:bg-subtle hover:text-main cursor-pointer"
                  >
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMinimized(true)}
                    aria-label="Minimizar vista previa flotante"
                    title="Minimizar"
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md text-secondary-text hover:bg-subtle hover:text-main cursor-pointer"
                  >
                    <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={openModal}
                aria-label="Abrir modal con vista previa completa del código QR"
                className="qr-checkerboard rounded-xl border border-border-subtle p-1.5 transition-transform active:scale-95 cursor-pointer"
              >
                <QRCodeCanvas
                  payload={effectivePayload}
                  customization={customization}
                  isValid={canExport}
                  displaySize={84}
                />
              </button>

              <button
                type="button"
                onClick={() => onDownload()}
                disabled={isDownloading}
                aria-disabled={!canExport}
                className={`flex w-full items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  canExport
                    ? "bg-[#1B4965] text-white hover:bg-[#13364B] dark:bg-[#2A7B9B] dark:hover:bg-[#3591B5]"
                    : "border border-border-subtle bg-subtle text-secondary-text"
                }`}
              >
                <Download className="h-3 w-3" aria-hidden="true" />
                <span>{formatLabel}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Expanded floating modal using native <dialog closedby="any"> */}
      <dialog
        ref={dialogRef}
        aria-labelledby="mobile-qr-modal-title"
        {...({ closedby: "any" } as Record<string, string>)}
        className="qr-mobile-dialog m-auto w-[min(92vw,360px)] rounded-3xl border border-border-subtle bg-surface p-5 text-main shadow-2xl"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">
              Vista previa en vivo
            </span>
            <h3
              id="mobile-qr-modal-title"
              className="text-sm font-semibold text-main"
            >
              Tu código QR
            </h3>
          </div>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Cerrar vista previa"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border-subtle bg-muted-bg text-secondary-text hover:text-main cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="qr-checkerboard flex items-center justify-center rounded-2xl border border-border-subtle p-4">
          {isModalOpen && (
            <QRCodeCanvas
              payload={effectivePayload}
              customization={customization}
              isValid={canExport}
              displaySize={224}
            />
          )}
        </div>

        {!contrast.isReadable && (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300"
          >
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Contraste bajo ({contrast.ratio}:1). Podría no escanearse.
            </span>
          </div>
        )}

        <div className="mt-3 flex items-center justify-between rounded-xl border border-border-subtle bg-muted-bg/60 px-3 py-2 text-xs text-secondary-text">
          <span>
            <strong className="text-main">{formatLabel}</strong> ·{" "}
            {exportFormat === "svg"
              ? "Vectorial"
              : `${qualityMeta?.label ?? ""} ${customization.size}px`.trim()}
          </span>
          <span>Nivel {customization.errorCorrectionLevel}</span>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => onDownload()}
            disabled={isDownloading}
            aria-disabled={!canExport}
            className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
              canExport
                ? "bg-[#1B4965] text-white hover:bg-[#13364B] dark:bg-[#2A7B9B] dark:hover:bg-[#3591B5]"
                : "border border-border-subtle bg-subtle text-secondary-text"
            }`}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>
              {isDownloading
                ? "Preparando..."
                : `Descargar ${formatLabel}`}
            </span>
          </button>
          <button
            type="button"
            onClick={closeModal}
            className="min-h-11 rounded-xl border border-border-subtle bg-surface px-3.5 text-xs font-semibold text-secondary-text hover:text-main cursor-pointer"
          >
            Seguir editando
          </button>
        </div>
      </dialog>
    </div>
  );
}
