import { normalizeUrlInput, sanitizePhoneDigits } from "@/lib/qr/payload";
import type {
  EmailFormData,
  PhoneFormData,
  QRContentType,
  QRFormState,
  TextFormData,
  UrlFormData,
  ValidationResult,
  WhatsappFormData,
  WifiFormData,
} from "@/types/qr";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateUrlData(data: UrlFormData): ValidationResult {
  const raw = data.url.trim();
  if (!raw) {
    return {
      isValid: false,
      isEmpty: true,
      fieldErrors: { url: "Ingresá una dirección web para generar el QR." },
      warnings: [],
    };
  }

  const normalized = normalizeUrlInput(raw);
  try {
    const parsed = new URL(normalized);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      return {
        isValid: false,
        isEmpty: false,
        fieldErrors: {
          url: "Usá un enlace web válido con protocolo http:// o https://.",
        },
        warnings: [],
      };
    }
    if (!parsed.hostname || !parsed.hostname.includes(".")) {
      return {
        isValid: false,
        isEmpty: false,
        fieldErrors: {
          url: "Ingresá un dominio completo (por ejemplo: masitasia.com.ar).",
        },
        warnings: [],
      };
    }

    const warnings: string[] = [];
    if (parsed.protocol === "http:") {
      warnings.push(
        "Este enlace usa HTTP sin cifrar. Si el sitio soporta HTTPS, es preferible usarlo."
      );
    }

    return {
      isValid: true,
      isEmpty: false,
      fieldErrors: {},
      warnings,
    };
  } catch {
    return {
      isValid: false,
      isEmpty: false,
      fieldErrors: {
        url: "El formato de la dirección web no es válido.",
      },
      warnings: [],
    };
  }
}

export function validateTextData(data: TextFormData): ValidationResult {
  if (!data.text.trim()) {
    return {
      isValid: false,
      isEmpty: true,
      fieldErrors: { text: "Escribí el texto que querés codificar en el QR." },
      warnings: [],
    };
  }

  const length = new TextEncoder().encode(data.text).length;
  if (length > 2200) {
    return {
      isValid: false,
      isEmpty: false,
      fieldErrors: {
        text: "El texto supera el límite recomendado (máximo ~2200 bytes) para que el QR sea escaneable.",
      },
      warnings: [],
    };
  }

  const warnings: string[] = [];
  if (length > 600) {
    warnings.push(
      "El texto es extenso; el código tendrá puntos muy densos. Usá un tamaño grande y corrección de errores Baja o Media."
    );
  }

  return {
    isValid: true,
    isEmpty: false,
    fieldErrors: {},
    warnings,
  };
}

export function validateWifiData(data: WifiFormData): ValidationResult {
  const ssid = data.ssid.trim();
  const fieldErrors: Record<string, string> = {};
  const warnings: string[] = [];

  if (!ssid) {
    return {
      isValid: false,
      isEmpty: true,
      fieldErrors: { ssid: "Ingresá el nombre de la red Wi-Fi (SSID)." },
      warnings: [],
    };
  }

  if (ssid.length > 64) {
    fieldErrors.ssid = "El nombre de la red (SSID) no debe superar 64 caracteres.";
  }

  if (data.encryption !== "nopass") {
    if (!data.password) {
      fieldErrors.password =
        "Ingresá la contraseña de la red o cambiá la seguridad a «Sin contraseña».";
    } else if (data.encryption === "WPA" && data.password.length < 8) {
      fieldErrors.password =
        "Las redes WPA/WPA2/WPA3 requieren al menos 8 caracteres de contraseña.";
    } else if (data.encryption === "WPA" && data.password.length > 63) {
      fieldErrors.password =
        "La contraseña WPA no debe superar los 63 caracteres.";
    }
  }

  if (data.encryption === "WEP") {
    warnings.push(
      "WEP es un protocolo antiguo. Verificá que coincida con la configuración exacta de tu router."
    );
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    isEmpty: false,
    fieldErrors,
    warnings,
  };
}

export function validateEmailData(data: EmailFormData): ValidationResult {
  const email = data.email.trim();
  if (!email) {
    return {
      isValid: false,
      isEmpty: true,
      fieldErrors: {
        email: "Ingresá la dirección de correo electrónico de destino.",
      },
      warnings: [],
    };
  }

  const fieldErrors: Record<string, string> = {};
  if (!EMAIL_REGEX.test(email)) {
    fieldErrors.email =
      "Ingresá un correo electrónico válido (ej: hola@masitasia.com.ar).";
  }

  if (data.body.length > 1200) {
    fieldErrors.body =
      "El mensaje es demasiado largo para un QR escaneable (máximo 1200 caracteres).";
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    isEmpty: false,
    fieldErrors,
    warnings: [],
  };
}

export function validatePhoneData(data: PhoneFormData): ValidationResult {
  const raw = data.phone.trim();
  if (!raw) {
    return {
      isValid: false,
      isEmpty: true,
      fieldErrors: { phone: "Ingresá un número telefónico." },
      warnings: [],
    };
  }

  const digits = sanitizePhoneDigits(raw, false);
  if (digits.length < 6 || digits.length > 16) {
    return {
      isValid: false,
      isEmpty: false,
      fieldErrors: {
        phone:
          "Ingresá un número válido (entre 6 y 16 dígitos, preferiblemente con código de país como +54).",
      },
      warnings: [],
    };
  }

  const warnings: string[] = [];
  if (!raw.startsWith("+")) {
    warnings.push(
      "Sugerencia: incluir el prefijo internacional (ej. +54) mejora la compatibilidad desde cualquier país."
    );
  }

  return {
    isValid: true,
    isEmpty: false,
    fieldErrors: {},
    warnings,
  };
}

export function validateWhatsappData(data: WhatsappFormData): ValidationResult {
  const raw = data.phone.trim();
  if (!raw) {
    return {
      isValid: false,
      isEmpty: true,
      fieldErrors: {
        phone:
          "Ingresá el número internacional de WhatsApp (ej: +54 9 11 1234 5678).",
      },
      warnings: [],
    };
  }

  const fieldErrors: Record<string, string> = {};
  const digits = sanitizePhoneDigits(raw, false);

  if (digits.length < 8 || digits.length > 15) {
    fieldErrors.phone =
      "El número internacional para WhatsApp debe tener entre 8 y 15 dígitos incluyendo el código de país.";
  }

  if (data.message.length > 1000) {
    fieldErrors.message =
      "El mensaje predefinido no debe superar los 1000 caracteres.";
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    isEmpty: false,
    fieldErrors,
    warnings: [],
  };
}

export function validateQRForm(
  type: QRContentType,
  formState: QRFormState
): ValidationResult {
  switch (type) {
    case "url":
      return validateUrlData(formState.url);
    case "text":
      return validateTextData(formState.text);
    case "wifi":
      return validateWifiData(formState.wifi);
    case "email":
      return validateEmailData(formState.email);
    case "phone":
      return validatePhoneData(formState.phone);
    case "whatsapp":
      return validateWhatsappData(formState.whatsapp);
  }
}
