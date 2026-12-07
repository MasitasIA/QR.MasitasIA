"use client";

import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileCode2,
  FileImage,
  Sparkles,
} from "lucide-react";
import { QR_TYPES_META, QUALITY_PRESETS } from "@/constants/qr";
import {
  QRCodeCanvas,
  type QRCodeCanvasHandle,
} from "@/components/qr/QRCodeCanvas";
import type {
  ContrastCheckResult,
  ExportFormat,
  QRContentType,
  QRCustomization,
  ValidationResult,
} from "@/types/qr";

interface QRPreviewCardProps {
  qrRef: React.RefObject<QRCodeCanvasHandle | null>;
  activeType: QRContentType;
  payload: string;
  customization: QRCustomization;
  validation: ValidationResult;
  contrast: ContrastCheckResult;
  exportFormat: ExportFormat;
  copied: boolean;
  isDownloading: boolean;
  onDownload: (overrideFormat?: ExportFormat) => void;
  onCopyPayload: () => void;
}

export function QRPreviewCard({
  qrRef,
  activeType,
  payload,
  customization,
  validation,
  contrast,
  exportFormat,
  copied,
  isDownloading,
  onDownload,
  onCopyPayload,
}: QRPreviewCardProps) {
  const typeLabel =
    QR_TYPES_META.find((item) => item.id === activeType)?.label ?? "Código QR";

  const canExport = validation.isValid && !validation.isEmpty;
  const formatLabel = exportFormat === "jpeg" ? "JPG" : exportFormat.toUpperCase();
  const qualityMeta = QUALITY_PRESETS.find((q) => q.size === customization.size);

  return (
    <div className="card-surface rounded-3xl p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-accent">
            Vista previa en vivo
          </span>
          <h3 className="text-base font-semibold text-main">{typeLabel}</h3>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
            canExport
              ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
              : "bg-subtle text-muted-text"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              canExport ? "bg-emerald-500" : "bg-muted-text/60"
            }`}
            aria-hidden="true"
          />
          {canExport ? "Listo para escanear" : "Completá los datos"}
        </span>
      </div>

      {/* Neutral stage */}
      <div className="qr-checkerboard relative flex min-h-[328px] flex-col items-center justify-center rounded-2xl border border-border-subtle p-6">
        <QRCodeCanvas
          ref={qrRef}
          payload={canExport ? payload : "https://qr.masitasia.com.ar"}
          customization={customization}
          isValid={canExport}
        />

        {!canExport && (
          <div className="mt-4 max-w-xs text-center">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface/90 px-3 py-1 text-xs font-medium text-secondary-text shadow-xs">
              <Sparkles
                className="h-3.5 w-3.5 text-accent"
                aria-hidden="true"
              />
              {validation.isEmpty
                ? "Ingresá el contenido para activar tu código QR"
                : "Revisá los campos marcados para generar el QR"}
            </p>
          </div>
        )}
      </div>

      {/* Contrast critical warning right below preview */}
      {!contrast.isReadable && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-300"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Contraste insuficiente ({contrast.ratio}:1). Podría no escanearse.
          </span>
        </div>
      )}

      {/* Format and quality summary */}
      <dl className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-border-subtle bg-muted-bg/60 p-3 text-center">
        <div>
          <dt className="text-[11px] text-muted-text">Formato</dt>
          <dd className="mt-0.5 text-xs font-semibold uppercase text-main">
            {formatLabel}
          </dd>
        </div>
        <div className="border-x border-border-subtle">
          <dt className="text-[11px] text-muted-text">Calidad</dt>
          <dd className="mt-0.5 font-mono text-xs font-semibold text-main">
            {exportFormat === "svg"
              ? "Vectorial"
              : `${qualityMeta?.label ?? ""} ${customization.size}px`.trim()}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted-text">Corrección</dt>
          <dd className="mt-0.5 text-xs font-semibold text-main">
            Nivel {customization.errorCorrectionLevel}
          </dd>
        </div>
      </dl>

      {/* Primary actions */}
      <div className="mt-5 space-y-2.5">
        <button
          type="button"
          onClick={() => onDownload()}
          disabled={isDownloading}
          aria-disabled={!canExport}
          className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-all cursor-pointer ${
            canExport
              ? "bg-[#1B4965] text-white shadow-sm hover:bg-[#13364B] dark:bg-[#2A7B9B] dark:hover:bg-[#3591B5]"
              : "border border-border-subtle bg-subtle text-secondary-text hover:bg-complement/60"
          }`}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>
            {isDownloading
              ? "Preparando archivo..."
              : `Descargar QR en ${formatLabel}`}
          </span>
        </button>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onDownload(exportFormat === "svg" ? "png" : "svg")}
            disabled={isDownloading}
            aria-disabled={!canExport}
            className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3 py-2 text-xs font-semibold text-secondary-text transition-colors hover:border-border-strong hover:bg-muted-bg hover:text-main cursor-pointer"
          >
            {exportFormat === "svg" ? (
              <>
                <FileImage className="h-3.5 w-3.5" aria-hidden="true" />
                Descargar PNG
              </>
            ) : (
              <>
                <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
                Descargar SVG
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onCopyPayload}
            aria-disabled={!canExport}
            className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3 py-2 text-xs font-semibold text-secondary-text transition-colors hover:border-border-strong hover:bg-muted-bg hover:text-main cursor-pointer"
          >
            {copied ? (
              <>
                <Check
                  className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span>¡Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copiar contenido</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Encoded raw content preview */}
      {canExport && payload ? (
        <div className="mt-4 rounded-xl border border-border-subtle bg-muted-bg/50 px-3 py-2">
          <p className="text-[11px] font-medium text-muted-text">
            Contenido codificado
          </p>
          <p className="mt-0.5 truncate font-mono text-xs text-secondary-text">
            {activeType === "wifi" && payload.includes("P:")
              ? payload.replace(/P:([^;]*);/, "P:••••••••;")
              : payload}
          </p>
        </div>
      ) : null}
    </div>
  );
}
