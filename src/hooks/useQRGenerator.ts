"use client";

import { useCallback, useMemo, useState } from "react";
import {
  DEFAULT_CUSTOMIZATION,
  INITIAL_FORM_STATE,
  STYLE_PRESETS,
} from "@/constants/qr";
import { buildQRPayload } from "@/lib/qr/payload";
import { evaluateQRContrast } from "@/lib/utils/contrast";
import { validateQRForm } from "@/lib/validators/qr";
import type {
  ExportFormat,
  QRContentType,
  QRCustomization,
  QRFormState,
  QRStylePreset,
} from "@/types/qr";

export function useQRGenerator() {
  const [activeType, setActiveType] = useState<QRContentType>("url");
  const [formState, setFormState] = useState<QRFormState>(INITIAL_FORM_STATE);
  const [customization, setCustomization] = useState<QRCustomization>(
    DEFAULT_CUSTOMIZATION
  );
  const [exportFormat, setExportFormat] = useState<ExportFormat>("png");
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>(
    {}
  );

  const handleTypeChange = useCallback((nextType: QRContentType) => {
    setActiveType(nextType);
    setTouchedFields({});
  }, []);

  const updateFormField = useCallback(
    <T extends QRContentType, K extends keyof QRFormState[T]>(
      type: T,
      field: K,
      value: QRFormState[T][K]
    ) => {
      setFormState((prev) => ({
        ...prev,
        [type]: {
          ...prev[type],
          [field]: value,
        },
      }));
    },
    []
  );

  const markFieldTouched = useCallback((fieldKey: string) => {
    setTouchedFields((prev) =>
      prev[fieldKey] ? prev : { ...prev, [fieldKey]: true }
    );
  }, []);

  const markAllCurrentFieldsTouched = useCallback(() => {
    const currentObj = formState[activeType];
    const nextTouched: Record<string, boolean> = {};
    for (const key of Object.keys(currentObj)) {
      nextTouched[`${activeType}.${key}`] = true;
    }
    setTouchedFields((prev) => ({ ...prev, ...nextTouched }));
  }, [activeType, formState]);

  const updateCustomization = useCallback(
    <K extends keyof QRCustomization>(key: K, value: QRCustomization[K]) => {
      setCustomization((prev) => ({
        ...prev,
        [key]: value,
      }));
    },
    []
  );

  const applyPreset = useCallback((preset: QRStylePreset) => {
    setCustomization((prev) => ({
      ...prev,
      fgColor: preset.fgColor,
      fgColorMode: preset.fgColorMode ?? "solid",
      fgColorEnd: preset.fgColorEnd ?? prev.fgColorEnd,
      fgGradientType: preset.fgGradientType ?? "linear",
      fgGradientRotation: preset.fgGradientRotation ?? 45,
      bgColor: preset.bgColor,
      transparentBg: preset.transparentBg ?? false,
      backgroundRound: preset.backgroundRound,
      shape: preset.shape ?? "square",
      dotsType: preset.dotsType,
      cornersSquareType: preset.cornersSquareType,
      cornersDotType: preset.cornersDotType,
      customCornerColors: preset.customCornerColors ?? false,
      cornersSquareColor: preset.cornersSquareColor ?? preset.fgColor,
      cornersDotColor: preset.cornersDotColor ?? preset.fgColor,
    }));
  }, []);

  const setLogo = useCallback(
    (dataUrl: string | null, fileName: string | null) => {
      setCustomization((prev) => ({
        ...prev,
        logoDataUrl: dataUrl,
        logoName: fileName,
        errorCorrectionLevel: dataUrl ? "H" : prev.errorCorrectionLevel,
      }));
    },
    []
  );

  const resetCustomization = useCallback(() => {
    setCustomization(DEFAULT_CUSTOMIZATION);
  }, []);

  const swapColors = useCallback(() => {
    setCustomization((prev) => {
      if (prev.fgColorMode === "gradient") {
        return {
          ...prev,
          fgColor: prev.fgColorEnd,
          fgColorEnd: prev.fgColor,
        };
      }
      return {
        ...prev,
        fgColor: prev.bgColor,
        bgColor: prev.fgColor,
      };
    });
  }, []);

  const payload = useMemo(
    () => buildQRPayload(activeType, formState),
    [activeType, formState]
  );

  const validation = useMemo(
    () => validateQRForm(activeType, formState),
    [activeType, formState]
  );

  const contrast = useMemo(
    () =>
      evaluateQRContrast(customization.fgColor, customization.bgColor, {
        fgHexEnd:
          customization.fgColorMode === "gradient"
            ? customization.fgColorEnd
            : undefined,
        transparentBg: customization.transparentBg,
      }),
    [
      customization.fgColor,
      customization.fgColorMode,
      customization.fgColorEnd,
      customization.bgColor,
      customization.transparentBg,
    ]
  );

  const activePresetId = useMemo(() => {
    const match = STYLE_PRESETS.find((p) => {
      const presetMode = p.fgColorMode ?? "solid";
      const presetShape = p.shape ?? "square";
      const presetTransparent = p.transparentBg ?? false;
      const presetCustomCorners = p.customCornerColors ?? false;

      if (
        p.fgColor.toUpperCase() !== customization.fgColor.toUpperCase() ||
        presetMode !== customization.fgColorMode ||
        p.bgColor.toUpperCase() !== customization.bgColor.toUpperCase() ||
        presetTransparent !== customization.transparentBg ||
        p.backgroundRound !== customization.backgroundRound ||
        presetShape !== customization.shape ||
        p.dotsType !== customization.dotsType ||
        p.cornersSquareType !== customization.cornersSquareType ||
        p.cornersDotType !== customization.cornersDotType ||
        presetCustomCorners !== customization.customCornerColors
      ) {
        return false;
      }

      if (
        presetMode === "gradient" &&
        p.fgColorEnd &&
        p.fgColorEnd.toUpperCase() !== customization.fgColorEnd.toUpperCase()
      ) {
        return false;
      }

      return true;
    });
    return match?.id ?? null;
  }, [customization]);

  return {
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
  };
}
