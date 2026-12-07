"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { QRContentForm } from "@/components/generator/QRContentForm";
import { QRCustomizationPanel } from "@/components/generator/QRCustomizationPanel";
import { QRMobileFloatingPreview } from "@/components/generator/QRMobileFloatingPreview";
import { QRPreviewCard } from "@/components/generator/QRPreviewCard";
import { QRTypeSelector } from "@/components/generator/QRTypeSelector";
import type { QRCodeCanvasHandle } from "@/components/qr/QRCodeCanvas";
import { Toast, type ToastMessage } from "@/components/ui/Toast";
import { useQRGenerator } from "@/hooks/useQRGenerator";
import type { ExportFormat } from "@/types/qr";

export function QRGeneratorWorkspace() {
  const {
    activeType,
    handleTypeChange,
    formState,
    updateFormField,
    touchedFields,
    markFieldTouched,
    markAllCurrentFieldsTouched,
    customization,
    updateCustomization,
    applyPreset,
    activePresetId,
    setLogo,
    resetCustomization,
    swapColors,
    exportFormat,
    setExportFormat,
    payload,
    validation,
    contrast,
  } = useQRGenerator();

  const qrCanvasRef = useRef<QRCodeCanvasHandle | null>(null);
  const previewColumnRef = useRef<HTMLDivElement | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [copied, setCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((type: "success" | "error", text: string) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), type, text });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3800);
  }, []);

  const handleDownload = useCallback(
    async (overrideFormat?: ExportFormat) => {
      if (!validation.isValid || validation.isEmpty) {
        markAllCurrentFieldsTouched();
        showToast(
          "error",
          "Completá los datos requeridos antes de descargar tu código QR."
        );
        return;
      }

      const formatToUse = overrideFormat ?? exportFormat;
      const formatLabel =
        formatToUse === "jpeg" ? "JPG" : formatToUse.toUpperCase();
      try {
        setIsDownloading(true);
        await qrCanvasRef.current?.download(formatToUse, activeType);
        showToast(
          "success",
          `Código QR descargado en formato ${formatLabel}.`
        );
      } catch {
        showToast("error", "Ocurrió un inconveniente al generar la descarga.");
      } finally {
        setIsDownloading(false);
      }
    },
    [
      activeType,
      exportFormat,
      markAllCurrentFieldsTouched,
      showToast,
      validation.isEmpty,
      validation.isValid,
    ]
  );

  const handleCopyPayload = useCallback(async () => {
    if (!validation.isValid || validation.isEmpty || !payload) {
      markAllCurrentFieldsTouched();
      showToast("error", "Todavía no hay contenido válido para copiar.");
      return;
    }

    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      showToast("success", "Contenido del QR copiado al portapapeles.");
      setTimeout(() => setCopied(false), 2200);
    } catch {
      showToast("error", "Tu navegador no permitió copiar automáticamente.");
    }
  }, [
    markAllCurrentFieldsTouched,
    payload,
    showToast,
    validation.isEmpty,
    validation.isValid,
  ]);

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void handleDownload();
  };

  return (
    <>
      <form
        onSubmit={handleFormSubmit}
        noValidate
        aria-labelledby="generator-heading"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8"
      >
        {/* Left Column: Configuration */}
        <div className="card-surface space-y-6 rounded-3xl p-5 sm:p-7 lg:col-span-7">
          <QRTypeSelector
            activeType={activeType}
            onSelect={handleTypeChange}
          />

          <div className="border-t border-border-subtle pt-6">
            <QRContentForm
              activeType={activeType}
              formState={formState}
              validation={validation}
              touchedFields={touchedFields}
              onUpdateField={updateFormField}
              onBlurField={markFieldTouched}
            />
          </div>

          <QRCustomizationPanel
            customization={customization}
            contrast={contrast}
            activePresetId={activePresetId}
            exportFormat={exportFormat}
            onUpdateCustomization={updateCustomization}
            onApplyPreset={applyPreset}
            onSwapColors={swapColors}
            onSetLogo={setLogo}
            onReset={() => {
              resetCustomization();
              showToast("success", "Diseño restablecido a los valores originales.");
            }}
            onChangeExportFormat={setExportFormat}
            onLogoError={(msg) => showToast("error", msg)}
          />
        </div>

        {/* Right Column: Live Preview & Export (slides with scroll on desktop) */}
        <div
          ref={previewColumnRef}
          className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start"
        >
          <QRPreviewCard
            qrRef={qrCanvasRef}
            activeType={activeType}
            payload={payload}
            customization={customization}
            validation={validation}
            contrast={contrast}
            exportFormat={exportFormat}
            copied={copied}
            isDownloading={isDownloading}
            onDownload={handleDownload}
            onCopyPayload={handleCopyPayload}
          />
        </div>
      </form>

      <QRMobileFloatingPreview
        payload={payload}
        customization={customization}
        validation={validation}
        contrast={contrast}
        exportFormat={exportFormat}
        isDownloading={isDownloading}
        hideWhenVisibleRef={previewColumnRef}
        onDownload={handleDownload}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
