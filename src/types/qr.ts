export type QRContentType =
  | "url"
  | "text"
  | "wifi"
  | "email"
  | "phone"
  | "whatsapp";

export type WifiEncryption = "WPA" | "WEP" | "nopass";

export type DotStyleType =
  | "square"
  | "solid-rounded"
  | "rounded"
  | "dots"
  | "classy"
  | "classy-rounded"
  | "extra-rounded";

export type CornerSquareStyleType = "square" | "extra-rounded" | "dot";

export type CornerDotStyleType = "square" | "dot";

export type ErrorCorrectionLevelType = "L" | "M" | "Q" | "H";

export type ExportFormat = "png" | "svg" | "webp" | "jpeg";

export type QRShapeType = "square" | "circle";

export type QRColorMode = "solid" | "gradient";

export type QRGradientType = "linear" | "radial";

export type QualityPresetId = "web" | "standard" | "high" | "ultra";

export interface UrlFormData {
  url: string;
}

export interface TextFormData {
  text: string;
}

export interface WifiFormData {
  ssid: string;
  password: string;
  encryption: WifiEncryption;
  hidden: boolean;
}

export interface EmailFormData {
  email: string;
  subject: string;
  body: string;
}

export interface PhoneFormData {
  phone: string;
}

export interface WhatsappFormData {
  phone: string;
  message: string;
}

export interface QRFormState {
  url: UrlFormData;
  text: TextFormData;
  wifi: WifiFormData;
  email: EmailFormData;
  phone: PhoneFormData;
  whatsapp: WhatsappFormData;
}

export interface QRCustomization {
  fgColor: string;
  fgColorMode: QRColorMode;
  fgColorEnd: string;
  fgGradientType: QRGradientType;
  fgGradientRotation: number;
  bgColor: string;
  transparentBg: boolean;
  backgroundRound: number;
  shape: QRShapeType;
  dotsType: DotStyleType;
  cornersSquareType: CornerSquareStyleType;
  cornersDotType: CornerDotStyleType;
  customCornerColors: boolean;
  cornersSquareColor: string;
  cornersDotColor: string;
  size: number;
  exportQuality: number;
  margin: number;
  errorCorrectionLevel: ErrorCorrectionLevelType;
  logoDataUrl: string | null;
  logoName: string | null;
  logoSize: number;
  logoMargin: number;
  logoHideBackgroundDots: boolean;
}

export interface QRStylePreset {
  id: string;
  name: string;
  description: string;
  fgColor: string;
  fgColorMode?: QRColorMode;
  fgColorEnd?: string;
  fgGradientType?: QRGradientType;
  fgGradientRotation?: number;
  bgColor: string;
  transparentBg?: boolean;
  backgroundRound: number;
  shape?: QRShapeType;
  dotsType: DotStyleType;
  cornersSquareType: CornerSquareStyleType;
  cornersDotType: CornerDotStyleType;
  customCornerColors?: boolean;
  cornersSquareColor?: string;
  cornersDotColor?: string;
}

export interface ValidationResult {
  isValid: boolean;
  isEmpty: boolean;
  fieldErrors: Record<string, string>;
  warnings: string[];
}

export interface ContrastCheckResult {
  ratio: number;
  level: "excellent" | "good" | "warning" | "poor";
  isReadable: boolean;
  isInverted: boolean;
  message: string;
}
