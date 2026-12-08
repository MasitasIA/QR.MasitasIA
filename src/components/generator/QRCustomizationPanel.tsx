"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  ChevronDown,
  Download,
  ImagePlus,
  Palette,
  RotateCcw,
  Sliders,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  BACKGROUND_ROUND_OPTIONS,
  COMPRESSION_QUALITY_OPTIONS,
  CORNER_DOT_OPTIONS,
  CORNER_SQUARE_OPTIONS,
  DOT_STYLE_OPTIONS,
  ERROR_CORRECTION_OPTIONS,
  EXPORT_FORMAT_OPTIONS,
  GRADIENT_ANGLE_PRESETS,
  GRADIENT_TYPE_OPTIONS,
  MARGIN_PRESETS,
  QR_SHAPE_OPTIONS,
  QUALITY_PRESETS,
  STYLE_PRESETS,
} from "@/constants/qr";
import { normalizeHexColor } from "@/lib/utils/contrast";
import type {
  ContrastCheckResult,
  ExportFormat,
  QRCustomization,
  QRStylePreset,
} from "@/types/qr";

interface QRCustomizationPanelProps {
  customization: QRCustomization;
  contrast: ContrastCheckResult;
  activePresetId: string | null;
  exportFormat: ExportFormat;
  onUpdateCustomization: <K extends keyof QRCustomization>(
    key: K,
    value: QRCustomization[K]
  ) => void;
  onApplyPreset: (preset: QRStylePreset) => void;
  onSwapColors: () => void;
  onSetLogo: (dataUrl: string | null, fileName: string | null) => void;
  onReset: () => void;
  onChangeExportFormat: (format: ExportFormat) => void;
  onLogoError: (message: string) => void;
}

type HexColorKey =
  | "fgColor"
  | "fgColorEnd"
  | "bgColor"
  | "cornersSquareColor"
  | "cornersDotColor";

const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2 MB

export function QRCustomizationPanel({
  customization,
  contrast,
  activePresetId,
  exportFormat,
  onUpdateCustomization,
  onApplyPreset,
  onSwapColors,
  onSetLogo,
  onReset,
  onChangeExportFormat,
  onLogoError,
}: QRCustomizationPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [hexDrafts, setHexDrafts] = useState<Partial<Record<HexColorKey, string>>>(
    {}
  );

  const handleHexChange = (raw: string, target: HexColorKey) => {
    setHexDrafts((prev) => ({ ...prev, [target]: raw }));

    const cleaned = raw.trim();
    const candidate = cleaned.startsWith("#") ? cleaned : `#${cleaned}`;
    if (/^#[0-9a-fA-F]{6}$/.test(candidate)) {
      onUpdateCustomization(target, candidate.toUpperCase());
    }
  };

  const handleHexBlur = (target: HexColorKey) => {
    const draft = hexDrafts[target];
    if (draft !== undefined) {
      const normalized = normalizeHexColor(draft, customization[target]);
      onUpdateCustomization(target, normalized);
      setHexDrafts((prev) => {
        const next = { ...prev };
        delete next[target];
        return next;
      });
    }
  };

  const handlePickerChange = (value: string, target: HexColorKey) => {
    setHexDrafts((prev) => {
      if (!(target in prev)) return prev;
      const next = { ...prev };
      delete next[target];
      return next;
    });
    onUpdateCustomization(target, value.toUpperCase());
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      onLogoError(
        "Seleccioná un archivo de imagen válido (PNG, SVG, JPG o WebP)."
      );
      event.target.value = "";
      return;
    }

    if (file.size > MAX_LOGO_BYTES) {
      onLogoError("La imagen supera los 2 MB. Usá un logotipo más liviano.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onSetLogo(reader.result, file.name);
      }
    };
    reader.onerror = () => {
      onLogoError("No se pudo leer el archivo seleccionado.");
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const isLossyFormat = exportFormat === "webp" || exportFormat === "jpeg";

  return (
    <div className="space-y-4 border-t border-border-subtle pt-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold tracking-tight text-main">
          3. Personalización y exportación
        </h3>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-secondary-text transition-colors hover:bg-subtle hover:text-main cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Restablecer diseño
        </button>
      </div>

      {/* Presets */}
      <details
        open
        className="group rounded-2xl border border-border-subtle bg-muted-bg/50"
      >
        <summary className="flex min-h-12 items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-main cursor-pointer select-none">
          <span className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
            Estilos predeterminados
          </span>
          <ChevronDown
            className="h-4 w-4 text-muted-text transition-transform duration-200 group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div className="grid grid-cols-2 gap-2.5 px-4 pb-4 pt-1 sm:grid-cols-3">
          {STYLE_PRESETS.map((preset) => {
            const isSelected = activePresetId === preset.id;
            const swatchBg =
              preset.fgColorMode === "gradient" && preset.fgColorEnd
                ? `linear-gradient(${preset.fgGradientRotation ?? 45}deg, ${preset.fgColor}, ${preset.fgColorEnd})`
                : preset.fgColor;
            const subtitle =
              preset.shape === "circle"
                ? "Circular"
                : preset.fgColorMode === "gradient"
                  ? "Degradado"
                  : preset.dotsType === "square"
                    ? "Clásico"
                    : "Suave";

            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onApplyPreset(preset)}
                className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                  isSelected
                    ? "border-brand bg-brand-tint shadow-xs"
                    : "border-border-subtle bg-surface hover:border-border-strong"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center border border-border-strong/40 ${
                    preset.shape === "circle"
                      ? "rounded-full"
                      : preset.backgroundRound > 0
                        ? "rounded-lg"
                        : "rounded-xs"
                  }`}
                  style={{ backgroundColor: preset.bgColor }}
                >
                  <span
                    className={`h-4 w-4 ${
                      preset.shape === "circle"
                        ? "rounded-full"
                        : preset.dotsType === "square"
                          ? "rounded-none"
                          : "rounded-xs"
                    }`}
                    style={{ background: swatchBg }}
                  />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-semibold text-main">
                    {preset.name}
                  </span>
                  <span className="block truncate text-[11px] text-muted-text">
                    {subtitle}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </details>

      {/* Colors, Gradients & Contrast */}
      <details
        open
        className="group rounded-2xl border border-border-subtle bg-muted-bg/50"
      >
        <summary className="flex min-h-12 items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-main cursor-pointer select-none">
          <span className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-accent" aria-hidden="true" />
            Colores, degradados y contraste
          </span>
          <ChevronDown
            className="h-4 w-4 text-muted-text transition-transform duration-200 group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div className="space-y-4 px-4 pb-4 pt-1">
          {/* Solid vs Gradient mode */}
          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-secondary-text">
              Estilo de color del código
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { value: "solid", label: "Color sólido" },
                  { value: "gradient", label: "Degradado" },
                ] as const
              ).map((opt) => {
                const active = customization.fgColorMode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onUpdateCustomization("fgColorMode", opt.value)
                    }
                    className={`min-h-10 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-brand bg-brand-tint text-brand"
                        : "border-border-subtle bg-surface text-secondary-text hover:border-border-strong hover:text-main"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Primary Color Row */}
          {customization.fgColorMode === "solid" ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
              <div className="space-y-1.5">
                <label
                  htmlFor="qr-fg-hex"
                  className="block text-xs font-medium text-secondary-text"
                >
                  Color del código
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="qr-fg-picker"
                    type="color"
                    aria-label="Selector visual del color del código"
                    value={customization.fgColor}
                    onChange={(e) =>
                      handlePickerChange(e.target.value, "fgColor")
                    }
                    className="h-11 w-11 shrink-0 rounded-xl border border-border-subtle bg-surface p-1 cursor-pointer"
                  />
                  <input
                    id="qr-fg-hex"
                    type="text"
                    maxLength={7}
                    value={hexDrafts.fgColor ?? customization.fgColor}
                    onChange={(e) => handleHexChange(e.target.value, "fgColor")}
                    onBlur={() => handleHexBlur("fgColor")}
                    autoCorrect="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 font-mono text-sm uppercase text-main"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={onSwapColors}
                disabled={customization.transparentBg}
                aria-label="Intercambiar color del código y de fondo"
                title="Intercambiar colores"
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3 text-xs font-medium text-secondary-text transition-colors hover:border-border-strong hover:text-main disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                <span className="sm:hidden">Invertir colores</span>
              </button>

              <div className="space-y-1.5">
                <label
                  htmlFor="qr-bg-hex"
                  className="block text-xs font-medium text-secondary-text"
                >
                  Color de fondo
                </label>
                <div
                  className={`flex items-center gap-2 ${
                    customization.transparentBg ? "opacity-50" : ""
                  }`}
                >
                  <input
                    id="qr-bg-picker"
                    type="color"
                    disabled={customization.transparentBg}
                    aria-label="Selector visual del color de fondo"
                    value={customization.bgColor}
                    onChange={(e) =>
                      handlePickerChange(e.target.value, "bgColor")
                    }
                    className="h-11 w-11 shrink-0 rounded-xl border border-border-subtle bg-surface p-1 cursor-pointer disabled:cursor-not-allowed"
                  />
                  <input
                    id="qr-bg-hex"
                    type="text"
                    maxLength={7}
                    disabled={customization.transparentBg}
                    value={
                      customization.transparentBg
                        ? "TRANSP."
                        : (hexDrafts.bgColor ?? customization.bgColor)
                    }
                    onChange={(e) => handleHexChange(e.target.value, "bgColor")}
                    onBlur={() => handleHexBlur("bgColor")}
                    autoCorrect="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 font-mono text-sm uppercase text-main disabled:cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Gradient stops */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
                <div className="space-y-1.5">
                  <label
                    htmlFor="qr-fg-hex"
                    className="block text-xs font-medium text-secondary-text"
                  >
                    Color inicial
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="qr-fg-picker"
                      type="color"
                      aria-label="Selector visual del color inicial del degradado"
                      value={customization.fgColor}
                      onChange={(e) =>
                        handlePickerChange(e.target.value, "fgColor")
                      }
                      className="h-11 w-11 shrink-0 rounded-xl border border-border-subtle bg-surface p-1 cursor-pointer"
                    />
                    <input
                      id="qr-fg-hex"
                      type="text"
                      maxLength={7}
                      value={hexDrafts.fgColor ?? customization.fgColor}
                      onChange={(e) =>
                        handleHexChange(e.target.value, "fgColor")
                      }
                      onBlur={() => handleHexBlur("fgColor")}
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 font-mono text-sm uppercase text-main"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onSwapColors}
                  aria-label="Invertir colores del degradado"
                  title="Invertir degradado"
                  className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface px-3 text-xs font-medium text-secondary-text transition-colors hover:border-border-strong hover:text-main cursor-pointer"
                >
                  <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                  <span className="sm:hidden">Invertir degradado</span>
                </button>

                <div className="space-y-1.5">
                  <label
                    htmlFor="qr-fg-end-hex"
                    className="block text-xs font-medium text-secondary-text"
                  >
                    Color final
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="qr-fg-end-picker"
                      type="color"
                      aria-label="Selector visual del color final del degradado"
                      value={customization.fgColorEnd}
                      onChange={(e) =>
                        handlePickerChange(e.target.value, "fgColorEnd")
                      }
                      className="h-11 w-11 shrink-0 rounded-xl border border-border-subtle bg-surface p-1 cursor-pointer"
                    />
                    <input
                      id="qr-fg-end-hex"
                      type="text"
                      maxLength={7}
                      value={hexDrafts.fgColorEnd ?? customization.fgColorEnd}
                      onChange={(e) =>
                        handleHexChange(e.target.value, "fgColorEnd")
                      }
                      onBlur={() => handleHexBlur("fgColorEnd")}
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 font-mono text-sm uppercase text-main"
                    />
                  </div>
                </div>
              </div>

              {/* Gradient type & angle + bg color */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <fieldset className="space-y-1.5">
                  <legend className="text-xs font-medium text-secondary-text">
                    Tipo de degradado
                  </legend>
                  <div className="grid grid-cols-2 gap-2">
                    {GRADIENT_TYPE_OPTIONS.map((opt) => {
                      const active = customization.fgGradientType === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            onUpdateCustomization("fgGradientType", opt.value)
                          }
                          className={`min-h-10 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                            active
                              ? "border-brand bg-brand-tint text-brand"
                              : "border-border-subtle bg-surface text-secondary-text hover:border-border-strong hover:text-main"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="space-y-1.5">
                  <label
                    htmlFor="qr-bg-hex-grad"
                    className="block text-xs font-medium text-secondary-text"
                  >
                    Color de fondo
                  </label>
                  <div
                    className={`flex items-center gap-2 ${
                      customization.transparentBg ? "opacity-50" : ""
                    }`}
                  >
                    <input
                      id="qr-bg-picker-grad"
                      type="color"
                      disabled={customization.transparentBg}
                      aria-label="Selector visual del color de fondo"
                      value={customization.bgColor}
                      onChange={(e) =>
                        handlePickerChange(e.target.value, "bgColor")
                      }
                      className="h-10 w-10 shrink-0 rounded-xl border border-border-subtle bg-surface p-1 cursor-pointer disabled:cursor-not-allowed"
                    />
                    <input
                      id="qr-bg-hex-grad"
                      type="text"
                      maxLength={7}
                      disabled={customization.transparentBg}
                      value={
                        customization.transparentBg
                          ? "TRANSP."
                          : (hexDrafts.bgColor ?? customization.bgColor)
                      }
                      onChange={(e) =>
                        handleHexChange(e.target.value, "bgColor")
                      }
                      onBlur={() => handleHexBlur("bgColor")}
                      autoCorrect="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 font-mono text-sm uppercase text-main disabled:cursor-not-allowed"
                    />
                  </div>
                </div>
              </div>

              {customization.fgGradientType === "linear" && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="qr-gradient-angle"
                      className="text-xs font-medium text-secondary-text"
                    >
                      Ángulo del degradado
                    </label>
                    <div className="flex items-center gap-1">
                      {GRADIENT_ANGLE_PRESETS.map((angle) => (
                        <button
                          key={angle}
                          type="button"
                          onClick={() =>
                            onUpdateCustomization("fgGradientRotation", angle)
                          }
                          className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] transition-colors cursor-pointer ${
                            customization.fgGradientRotation === angle
                              ? "bg-brand-tint font-semibold text-brand"
                              : "text-muted-text hover:bg-subtle hover:text-main"
                          }`}
                        >
                          {angle}°
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    id="qr-gradient-angle"
                    type="range"
                    min={0}
                    max={360}
                    step={5}
                    value={customization.fgGradientRotation}
                    onChange={(e) =>
                      onUpdateCustomization(
                        "fgGradientRotation",
                        Number(e.target.value)
                      )
                    }
                    className="w-full cursor-pointer"
                  />
                </div>
              )}
            </div>
          )}

          {/* Background transparency & custom corner colors toggles */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <label className="flex items-center gap-2.5 rounded-xl border border-border-subtle bg-surface px-3 py-2.5 text-xs font-medium text-secondary-text cursor-pointer hover:border-border-strong">
              <input
                type="checkbox"
                checked={customization.transparentBg}
                onChange={(e) =>
                  onUpdateCustomization("transparentBg", e.target.checked)
                }
                className="h-4 w-4 rounded cursor-pointer"
              />
              <span>Fondo transparente (PNG / SVG / WebP)</span>
            </label>

            <label className="flex items-center gap-2.5 rounded-xl border border-border-subtle bg-surface px-3 py-2.5 text-xs font-medium text-secondary-text cursor-pointer hover:border-border-strong">
              <input
                type="checkbox"
                checked={customization.customCornerColors}
                onChange={(e) =>
                  onUpdateCustomization("customCornerColors", e.target.checked)
                }
                className="h-4 w-4 rounded cursor-pointer"
              />
              <span>Colores propios en esquinas</span>
            </label>
          </div>

          {/* Independent corner color pickers */}
          {customization.customCornerColors && (
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-border-subtle bg-surface/80 p-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="qr-corner-sq-hex"
                  className="block text-xs font-medium text-secondary-text"
                >
                  Color marco de esquinas
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="qr-corner-sq-picker"
                    type="color"
                    aria-label="Color del marco de esquinas"
                    value={customization.cornersSquareColor}
                    onChange={(e) =>
                      handlePickerChange(e.target.value, "cornersSquareColor")
                    }
                    className="h-10 w-10 shrink-0 rounded-xl border border-border-subtle bg-surface p-1 cursor-pointer"
                  />
                  <input
                    id="qr-corner-sq-hex"
                    type="text"
                    maxLength={7}
                    value={
                      hexDrafts.cornersSquareColor ??
                      customization.cornersSquareColor
                    }
                    onChange={(e) =>
                      handleHexChange(e.target.value, "cornersSquareColor")
                    }
                    onBlur={() => handleHexBlur("cornersSquareColor")}
                    autoCorrect="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 font-mono text-xs uppercase text-main"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="qr-corner-dot-hex"
                  className="block text-xs font-medium text-secondary-text"
                >
                  Color centro de esquinas
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="qr-corner-dot-picker"
                    type="color"
                    aria-label="Color del centro de esquinas"
                    value={customization.cornersDotColor}
                    onChange={(e) =>
                      handlePickerChange(e.target.value, "cornersDotColor")
                    }
                    className="h-10 w-10 shrink-0 rounded-xl border border-border-subtle bg-surface p-1 cursor-pointer"
                  />
                  <input
                    id="qr-corner-dot-hex"
                    type="text"
                    maxLength={7}
                    value={
                      hexDrafts.cornersDotColor ?? customization.cornersDotColor
                    }
                    onChange={(e) =>
                      handleHexChange(e.target.value, "cornersDotColor")
                    }
                    onBlur={() => handleHexBlur("cornersDotColor")}
                    autoCorrect="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 font-mono text-xs uppercase text-main"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Contrast feedback */}
          <div
            className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs ${
              contrast.level === "poor"
                ? "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                : contrast.level === "warning"
                  ? "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200"
                  : "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
            }`}
          >
            {contrast.level === "poor" || contrast.level === "warning" ? (
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
            )}
            <div>
              {!customization.transparentBg && (
                <>
                  <span className="font-semibold">
                    Relación de contraste {contrast.ratio}:1
                  </span>{" "}
                  —{" "}
                </>
              )}
              {contrast.message}
            </div>
          </div>
        </div>
      </details>

      {/* Shapes & Patterns */}
      <details className="group rounded-2xl border border-border-subtle bg-muted-bg/50">
        <summary className="flex min-h-12 items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-main cursor-pointer select-none">
          <span className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-accent" aria-hidden="true" />
            Forma, patrones, esquinas y corrección
          </span>
          <ChevronDown
            className="h-4 w-4 text-muted-text transition-transform duration-200 group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div className="space-y-5 px-4 pb-4 pt-1">
          {/* QR Shape */}
          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-secondary-text">
              Silueta del código QR
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {QR_SHAPE_OPTIONS.map((opt) => {
                const active = customization.shape === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onUpdateCustomization("shape", opt.value)}
                    className={`rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                      active
                        ? "border-brand bg-brand-tint text-brand"
                        : "border-border-subtle bg-surface text-secondary-text hover:border-border-strong hover:text-main"
                    }`}
                  >
                    <span className="block text-xs font-semibold">
                      {opt.label}
                    </span>
                    <span className="block text-[11px] opacity-80">
                      {opt.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Dots pattern */}
          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-secondary-text">
              Patrón de módulos (puntos internos)
            </legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {DOT_STYLE_OPTIONS.map((opt) => {
                const active = customization.dotsType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onUpdateCustomization("dotsType", opt.value)}
                    className={`min-h-10 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-brand bg-brand-tint text-brand"
                        : "border-border-subtle bg-surface text-secondary-text hover:border-border-strong hover:text-main"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[3fr_2fr]">
            <fieldset className="space-y-2">
              <legend className="text-xs font-medium text-secondary-text">
                Marco de esquinas
              </legend>
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                {CORNER_SQUARE_OPTIONS.map((opt) => {
                  const active = customization.cornersSquareType === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onUpdateCustomization("cornersSquareType", opt.value)
                      }
                      className={`min-h-10 rounded-xl border px-1.5 py-2 text-[11px] font-medium leading-tight transition-colors sm:px-2 sm:text-xs cursor-pointer ${
                        active
                          ? "border-brand bg-brand-tint text-brand"
                          : "border-border-subtle bg-surface text-secondary-text hover:border-border-strong hover:text-main"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="space-y-2">
              <legend className="text-xs font-medium text-secondary-text">
                Centro de esquinas
              </legend>
              <div className="grid grid-cols-2 gap-2">
                {CORNER_DOT_OPTIONS.map((opt) => {
                  const active = customization.cornersDotType === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onUpdateCustomization("cornersDotType", opt.value)
                      }
                      className={`min-h-10 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "border-brand bg-brand-tint text-brand"
                          : "border-border-subtle bg-surface text-secondary-text hover:border-border-strong hover:text-main"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          </div>

          {customization.shape === "square" && !customization.transparentBg && (
            <fieldset className="space-y-2.5">
              <div className="flex items-center justify-between">
                <legend className="text-xs font-medium text-secondary-text">
                  Bordes exteriores del código QR
                </legend>
                <span className="font-mono text-xs text-muted-text">
                  {Math.round(customization.backgroundRound * 100)}%
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {BACKGROUND_ROUND_OPTIONS.map((opt) => {
                  const active =
                    Math.abs(customization.backgroundRound - opt.value) < 0.01;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onUpdateCustomization("backgroundRound", opt.value)
                      }
                      className={`min-h-10 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "border-brand bg-brand-tint text-brand"
                          : "border-border-subtle bg-surface text-secondary-text hover:border-border-strong hover:text-main"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <input
                aria-label="Ajuste fino de redondeo de bordes exteriores"
                type="range"
                min={0}
                max={0.4}
                step={0.02}
                value={customization.backgroundRound}
                onChange={(e) =>
                  onUpdateCustomization(
                    "backgroundRound",
                    Number(e.target.value)
                  )
                }
                className="w-full cursor-pointer"
              />
            </fieldset>
          )}

          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-secondary-text">
              Nivel de corrección de errores
            </legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ERROR_CORRECTION_OPTIONS.map((opt) => {
                const active = customization.errorCorrectionLevel === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onUpdateCustomization("errorCorrectionLevel", opt.value)
                    }
                    className={`rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                      active
                        ? "border-brand bg-brand-tint text-brand"
                        : "border-border-subtle bg-surface text-secondary-text hover:border-border-strong hover:text-main"
                    }`}
                  >
                    <span className="block text-xs font-semibold">
                      {opt.label}
                    </span>
                    <span className="block text-[11px] opacity-80">
                      Recupera {opt.recovery}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-muted-text">
              {
                ERROR_CORRECTION_OPTIONS.find(
                  (o) => o.value === customization.errorCorrectionLevel
                )?.hint
              }
            </p>
          </fieldset>
        </div>
      </details>

      {/* Center Logo */}
      <details className="group rounded-2xl border border-border-subtle bg-muted-bg/50">
        <summary className="flex min-h-12 items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-main cursor-pointer select-none">
          <span className="flex items-center gap-2">
            <ImagePlus className="h-4 w-4 text-accent" aria-hidden="true" />
            Logotipo central (opcional)
            {customization.logoDataUrl ? (
              <span className="rounded-full bg-brand-tint px-2 py-0.5 text-[11px] font-semibold text-brand">
                Activo
              </span>
            ) : null}
          </span>
          <ChevronDown
            className="h-4 w-4 text-muted-text transition-transform duration-200 group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <div className="space-y-4 px-4 pb-4 pt-1">
          <p className="text-xs text-muted-text">
            Subí una imagen PNG, SVG o WebP (máx. 2 MB). Se procesa localmente
            en memoria y nunca se sube a internet.
          </p>

          <input
            ref={fileInputRef}
            id="qr-logo-upload"
            type="file"
            accept="image/png,image/svg+xml,image/jpeg,image/webp"
            onChange={handleFileUpload}
            className="visually-hidden"
          />

          {!customization.logoDataUrl ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-surface px-4 py-3 text-sm font-medium text-secondary-text transition-colors hover:border-brand hover:bg-brand-tint/40 hover:text-brand cursor-pointer"
            >
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              Seleccionar imagen para el centro del QR
            </button>
          ) : (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-3">
                <div className="flex min-w-0 items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={customization.logoDataUrl}
                    alt="Miniatura del logotipo cargado"
                    className="h-10 w-10 shrink-0 rounded-lg border border-border-subtle object-contain bg-white p-1"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-main">
                      {customization.logoName ?? "Logotipo personalizado"}
                    </p>
                    <p className="text-[11px] text-muted-text">
                      Corrección ajustada para facilitar el escaneo
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs font-medium text-secondary-text hover:bg-subtle hover:text-main cursor-pointer"
                  >
                    Cambiar
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetLogo(null, null)}
                    aria-label="Quitar logotipo central"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-500/10 dark:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="qr-logo-scale"
                      className="text-xs font-medium text-secondary-text"
                    >
                      Tamaño del logotipo
                    </label>
                    <span className="font-mono text-xs text-muted-text">
                      {Math.round(customization.logoSize * 100)}%
                    </span>
                  </div>
                  <input
                    id="qr-logo-scale"
                    type="range"
                    min={0.2}
                    max={0.85}
                    step={0.01}
                    value={customization.logoSize}
                    onChange={(e) =>
                      onUpdateCustomization("logoSize", Number(e.target.value))
                    }
                    className="w-full cursor-pointer"
                  />
                  {customization.logoSize > 0.65 && (
                    <p className="text-[11px] text-amber-700 dark:text-amber-300">
                      Logo muy grande: probá escanear el QR antes de imprimirlo
                      (usá corrección Máxima H).
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="qr-logo-margin"
                      className="text-xs font-medium text-secondary-text"
                    >
                      Margen del logotipo
                    </label>
                    <span className="font-mono text-xs text-muted-text">
                      {customization.logoMargin} px
                    </span>
                  </div>
                  <input
                    id="qr-logo-margin"
                    type="range"
                    min={0}
                    max={16}
                    step={1}
                    value={customization.logoMargin}
                    onChange={(e) =>
                      onUpdateCustomization(
                        "logoMargin",
                        Number(e.target.value)
                      )
                    }
                    className="w-full cursor-pointer"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 rounded-xl border border-border-subtle bg-surface px-3 py-2 text-xs font-medium text-secondary-text cursor-pointer">
                <input
                  type="checkbox"
                  checked={customization.logoHideBackgroundDots}
                  onChange={(e) =>
                    onUpdateCustomization(
                      "logoHideBackgroundDots",
                      e.target.checked
                    )
                  }
                  className="h-4 w-4 rounded cursor-pointer"
                />
                <span>Ocultar puntos detrás del logotipo (recomendado)</span>
              </label>
            </div>
          )}
        </div>
      </details>

      {/* Quality, Resolution, Format & Margin */}
      <div className="rounded-2xl border border-border-subtle bg-muted-bg/50 p-4 space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium text-main">
          <Download className="h-4 w-4 text-accent" aria-hidden="true" />
          Calidad y exportación
        </div>

        {/* Format */}
        <fieldset className="space-y-2">
          <legend className="text-xs font-medium text-secondary-text">
            Formato de archivo
          </legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {EXPORT_FORMAT_OPTIONS.map((fmt) => {
              const selected = exportFormat === fmt.value;
              return (
                <button
                  key={fmt.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onChangeExportFormat(fmt.value)}
                  className={`rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                    selected
                      ? "border-[#1B4965] bg-[#1B4965] text-white shadow-xs dark:border-[#2A7B9B] dark:bg-[#2A7B9B]"
                      : "border-border-subtle bg-surface text-secondary-text hover:border-border-strong hover:text-main"
                  }`}
                >
                  <span className="block text-xs font-semibold">
                    {fmt.label}
                  </span>
                  <span
                    className={`block text-[11px] ${
                      selected ? "text-white/80" : "text-muted-text"
                    }`}
                  >
                    {fmt.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Quality / Resolution presets */}
        <fieldset className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <legend className="text-xs font-medium text-secondary-text">
              Calidad / Resolución de descarga
            </legend>
            {exportFormat === "svg" && (
              <span className="rounded-full bg-brand-tint px-2 py-0.5 text-[11px] font-medium text-brand">
                SVG escala sin perder nitidez
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {QUALITY_PRESETS.map((preset) => {
              const active = customization.size === preset.size;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdateCustomization("size", preset.size)}
                  className={`rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                    active
                      ? "border-brand bg-brand-tint text-brand"
                      : "border-border-subtle bg-surface text-secondary-text hover:border-border-strong hover:text-main"
                  }`}
                >
                  <span className="flex items-baseline justify-between gap-1">
                    <span className="text-xs font-semibold">
                      {preset.label}
                    </span>
                    <span className="font-mono text-[10px] opacity-80">
                      {preset.badge}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-tight opacity-80">
                    {preset.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Compression quality for WebP / JPG */}
        {isLossyFormat && (
          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-secondary-text">
              Compresión de imagen ({exportFormat === "jpeg" ? "JPG" : "WebP"})
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {COMPRESSION_QUALITY_OPTIONS.map((opt) => {
                const active =
                  Math.abs(customization.exportQuality - opt.value) < 0.01;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onUpdateCustomization("exportQuality", opt.value)
                    }
                    className={`min-h-10 rounded-xl border px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "border-brand bg-brand-tint text-brand"
                        : "border-border-subtle bg-surface text-secondary-text hover:border-border-strong hover:text-main"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {/* Quiet zone margin */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="qr-margin-range"
              className="text-xs font-medium text-secondary-text"
            >
              Margen exterior (zona tranquila)
            </label>
            <div className="flex items-center gap-1.5">
              <div className="hidden items-center gap-1 sm:flex">
                {MARGIN_PRESETS.map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => onUpdateCustomization("margin", pct)}
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] transition-colors cursor-pointer ${
                      customization.margin === pct
                        ? "bg-brand-tint font-semibold text-brand"
                        : "text-muted-text hover:bg-subtle hover:text-main"
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs text-muted-text">
                {customization.margin}% (
                {Math.round((customization.size * customization.margin) / 100)}{" "}
                px)
              </span>
            </div>
          </div>
          <input
            id="qr-margin-range"
            type="range"
            min={0}
            max={16}
            step={1}
            value={customization.margin}
            onChange={(e) =>
              onUpdateCustomization("margin", Number(e.target.value))
            }
            className="w-full cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
