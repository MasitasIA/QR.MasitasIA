import type {
  EmailFormData,
  PhoneFormData,
  QRContentType,
  QRFormState,
  TextFormData,
  UrlFormData,
  WifiFormData,
  WhatsappFormData,
} from "@/types/qr";

/**
 * Escapes special characters in Wi-Fi QR fields according to ZXing Wi-Fi Network config spec:
 * \, ;, ,, ", and : must be escaped with a backslash.
 */
export function escapeWifiField(value: string): string {
  return value.replace(/([\\;,":])/g, "\\$1");
}

export function normalizeUrlInput(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function sanitizePhoneDigits(phone: string, keepPlus = false): string {
  const trimmed = phone.trim();
  if (!trimmed) return "";
  if (keepPlus) {
    const hasLeadingPlus = trimmed.startsWith("+");
    const digits = trimmed.replace(/\D/g, "");
    return digits ? (hasLeadingPlus ? `+${digits}` : digits) : "";
  }
  return trimmed.replace(/\D/g, "");
}

export function buildUrlPayload(data: UrlFormData): string {
  return normalizeUrlInput(data.url);
}

export function buildTextPayload(data: TextFormData): string {
  return data.text;
}

export function buildWifiPayload(data: WifiFormData): string {
  const ssid = data.ssid.trim();
  if (!ssid) return "";

  const escapedSsid = escapeWifiField(ssid);
  const encryption = data.encryption;
  const parts = [`WIFI:T:${encryption};`, `S:${escapedSsid};`];

  if (encryption !== "nopass" && data.password) {
    parts.push(`P:${escapeWifiField(data.password)};`);
  }

  if (data.hidden) {
    parts.push("H:true;");
  }

  parts.push(";");
  return parts.join("");
}

export function buildEmailPayload(data: EmailFormData): string {
  const email = data.email.trim();
  if (!email) return "";

  const queryParts: string[] = [];
  if (data.subject.trim()) {
    queryParts.push(`subject=${encodeURIComponent(data.subject.trim())}`);
  }
  if (data.body.trim()) {
    queryParts.push(`body=${encodeURIComponent(data.body.trim())}`);
  }

  const query = queryParts.length > 0 ? `?${queryParts.join("&")}` : "";
  return `mailto:${email}${query}`;
}

export function buildPhonePayload(data: PhoneFormData): string {
  const clean = sanitizePhoneDigits(data.phone, true);
  if (!clean) return "";
  return `tel:${clean}`;
}

export function buildWhatsappPayload(data: WhatsappFormData): string {
  const digits = sanitizePhoneDigits(data.phone, false);
  if (!digits) return "";

  const message = data.message.trim();
  if (!message) {
    return `https://wa.me/${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildQRPayload(
  type: QRContentType,
  formState: QRFormState
): string {
  switch (type) {
    case "url":
      return buildUrlPayload(formState.url);
    case "text":
      return buildTextPayload(formState.text);
    case "wifi":
      return buildWifiPayload(formState.wifi);
    case "email":
      return buildEmailPayload(formState.email);
    case "phone":
      return buildPhonePayload(formState.phone);
    case "whatsapp":
      return buildWhatsappPayload(formState.whatsapp);
  }
}
