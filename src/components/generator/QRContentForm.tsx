"use client";

import { useState } from "react";
import { AlertCircle, Eye, EyeOff, Info, ShieldCheck } from "lucide-react";
import type {
  QRContentType,
  QRFormState,
  ValidationResult,
  WifiEncryption,
} from "@/types/qr";

interface QRContentFormProps {
  activeType: QRContentType;
  formState: QRFormState;
  validation: ValidationResult;
  touchedFields: Record<string, boolean>;
  onUpdateField: <T extends QRContentType, K extends keyof QRFormState[T]>(
    type: T,
    field: K,
    value: QRFormState[T][K]
  ) => void;
  onBlurField: (fieldKey: string) => void;
}

const inputBaseClass =
  "w-full min-h-12 rounded-xl border bg-surface px-3.5 py-2.5 text-base text-main placeholder:text-muted-text/85 transition-colors hover:border-border-strong";

function getFieldClass(hasError: boolean) {
  return `${inputBaseClass} ${
    hasError
      ? "border-rose-500 bg-rose-500/5"
      : "border-border-subtle"
  }`;
}

export function QRContentForm({
  activeType,
  formState,
  validation,
  touchedFields,
  onUpdateField,
  onBlurField,
}: QRContentFormProps) {
  const [showWifiPassword, setShowWifiPassword] = useState(false);

  const getFieldError = (fieldName: string): string | undefined => {
    const key = `${activeType}.${fieldName}`;
    if (!touchedFields[key]) return undefined;
    return validation.fieldErrors[fieldName];
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold tracking-tight text-main">
          2. Completá los datos
        </h3>
        <span className="inline-flex items-center gap-1 text-xs text-muted-text">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          100% local en tu navegador
        </span>
      </div>

      {activeType === "url" && (
        <div className="space-y-1.5">
          <label
            htmlFor="qr-url-input"
            className="block text-sm font-medium text-main"
          >
            Dirección web (URL) <span aria-hidden="true" className="text-rose-500">*</span>
          </label>
          <p id="qr-url-hint" className="text-xs text-muted-text">
            Ingresá la URL completa. Si omitís <code>https://</code>, se agregará automáticamente.
          </p>
          <input
            id="qr-url-input"
            name="url"
            type="url"
            required
            value={formState.url.url}
            onChange={(e) => onUpdateField("url", "url", e.target.value)}
            onBlur={() => onBlurField("url.url")}
            placeholder="https://masitasia.com.ar"
            autoComplete="url"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="done"
            aria-invalid={Boolean(getFieldError("url"))}
            aria-describedby={
              getFieldError("url") ? "qr-url-hint qr-url-error" : "qr-url-hint"
            }
            className={getFieldClass(Boolean(getFieldError("url")))}
          />
          {getFieldError("url") ? (
            <p
              id="qr-url-error"
              className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{getFieldError("url")}</span>
            </p>
          ) : null}
        </div>
      )}

      {activeType === "text" && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="qr-text-input"
              className="block text-sm font-medium text-main"
            >
              Texto libre <span aria-hidden="true" className="text-rose-500">*</span>
            </label>
            <span className="text-xs text-muted-text">
              {formState.text.text.length} / 2000 caracteres
            </span>
          </div>
          <p id="qr-text-hint" className="text-xs text-muted-text">
            Soporta acentos, eñes, emojis y saltos de línea sin necesidad de internet al escanear.
          </p>
          <textarea
            id="qr-text-input"
            name="text"
            rows={4}
            required
            maxLength={2200}
            value={formState.text.text}
            onChange={(e) => onUpdateField("text", "text", e.target.value)}
            onBlur={() => onBlurField("text.text")}
            placeholder="Escribí una nota, código de serie, frase o mensaje..."
            aria-invalid={Boolean(getFieldError("text"))}
            aria-describedby={
              getFieldError("text")
                ? "qr-text-hint qr-text-error"
                : "qr-text-hint"
            }
            className={`${getFieldClass(Boolean(getFieldError("text")))} resize-y py-3`}
          />
          {getFieldError("text") ? (
            <p
              id="qr-text-error"
              className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{getFieldError("text")}</span>
            </p>
          ) : null}
        </div>
      )}

      {activeType === "wifi" && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="qr-wifi-ssid"
              className="block text-sm font-medium text-main"
            >
              Nombre de la red (SSID) <span aria-hidden="true" className="text-rose-500">*</span>
            </label>
            <input
              id="qr-wifi-ssid"
              name="ssid"
              type="text"
              required
              maxLength={64}
              value={formState.wifi.ssid}
              onChange={(e) => onUpdateField("wifi", "ssid", e.target.value)}
              onBlur={() => onBlurField("wifi.ssid")}
              placeholder="Ej: MiCasa_WiFi_5G"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={Boolean(getFieldError("ssid"))}
              aria-describedby={
                getFieldError("ssid") ? "qr-wifi-ssid-error" : undefined
              }
              className={getFieldClass(Boolean(getFieldError("ssid")))}
            />
            {getFieldError("ssid") ? (
              <p
                id="qr-wifi-ssid-error"
                className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{getFieldError("ssid")}</span>
              </p>
            ) : null}
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-main">
              Tipo de seguridad
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: "WPA", label: "WPA / WPA2 / WPA3" },
                  { value: "WEP", label: "WEP" },
                  { value: "nopass", label: "Abierta" },
                ] as Array<{ value: WifiEncryption; label: string }>
              ).map((option) => {
                const checked = formState.wifi.encryption === option.value;
                return (
                  <label
                    key={option.value}
                    className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-center text-xs font-medium transition-colors cursor-pointer sm:text-sm ${
                      checked
                        ? "border-brand bg-brand-tint text-brand"
                        : "border-border-subtle bg-surface text-secondary-text hover:border-border-strong"
                    }`}
                  >
                    <input
                      type="radio"
                      name="wifi-encryption"
                      value={option.value}
                      checked={checked}
                      onChange={() =>
                        onUpdateField("wifi", "encryption", option.value)
                      }
                      className="visually-hidden"
                    />
                    <span>{option.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {formState.wifi.encryption !== "nopass" && (
            <div className="space-y-1.5">
              <label
                htmlFor="qr-wifi-password"
                className="block text-sm font-medium text-main"
              >
                Contraseña Wi-Fi <span aria-hidden="true" className="text-rose-500">*</span>
              </label>
              <p id="qr-wifi-pwd-hint" className="text-xs text-muted-text">
                Tu clave jamás sale de tu dispositivo; se codifica únicamente en la imagen del QR.
              </p>
              <div className="relative">
                <input
                  id="qr-wifi-password"
                  name="wifi-password"
                  type={showWifiPassword ? "text" : "password"}
                  required
                  value={formState.wifi.password}
                  onChange={(e) =>
                    onUpdateField("wifi", "password", e.target.value)
                  }
                  onBlur={() => onBlurField("wifi.password")}
                  placeholder="Contraseña de la red"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={Boolean(getFieldError("password"))}
                  aria-describedby={
                    getFieldError("password")
                      ? "qr-wifi-pwd-hint qr-wifi-pwd-error"
                      : "qr-wifi-pwd-hint"
                  }
                  className={`${getFieldClass(Boolean(getFieldError("password")))} pr-12`}
                />
                <button
                  type="button"
                  aria-pressed={showWifiPassword}
                  aria-label={
                    showWifiPassword
                      ? "Ocultar contraseña"
                      : "Mostrar contraseña"
                  }
                  onClick={() => setShowWifiPassword((prev) => !prev)}
                  className="absolute inset-y-1.5 right-1.5 inline-flex w-9 items-center justify-center rounded-lg text-muted-text transition-colors hover:bg-subtle hover:text-main cursor-pointer"
                >
                  {showWifiPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {getFieldError("password") ? (
                <p
                  id="qr-wifi-pwd-error"
                  className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{getFieldError("password")}</span>
                </p>
              ) : null}
            </div>
          )}

          <div className="flex items-center gap-2.5 pt-1">
            <input
              id="qr-wifi-hidden"
              name="wifi-hidden"
              type="checkbox"
              checked={formState.wifi.hidden}
              onChange={(e) =>
                onUpdateField("wifi", "hidden", e.target.checked)
              }
              className="h-4 w-4 rounded border-border-strong cursor-pointer"
            />
            <label
              htmlFor="qr-wifi-hidden"
              className="text-sm text-secondary-text cursor-pointer"
            >
              Esta es una red oculta (SSID no visible públicamente)
            </label>
          </div>
        </div>
      )}

      {activeType === "whatsapp" && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="qr-wa-phone"
              className="block text-sm font-medium text-main"
            >
              Número internacional de WhatsApp{" "}
              <span aria-hidden="true" className="text-rose-500">*</span>
            </label>
            <p id="qr-wa-phone-hint" className="text-xs text-muted-text">
              Incluí el código de país (ej: <code>+54 9 11 2345 6789</code> para Argentina).
            </p>
            <input
              id="qr-wa-phone"
              name="whatsapp-phone"
              type="tel"
              inputMode="tel"
              required
              value={formState.whatsapp.phone}
              onChange={(e) =>
                onUpdateField("whatsapp", "phone", e.target.value)
              }
              onBlur={() => onBlurField("whatsapp.phone")}
              placeholder="+54 9 11 2345 6789"
              autoComplete="tel"
              aria-invalid={Boolean(getFieldError("phone"))}
              aria-describedby={
                getFieldError("phone")
                  ? "qr-wa-phone-hint qr-wa-phone-error"
                  : "qr-wa-phone-hint"
              }
              className={getFieldClass(Boolean(getFieldError("phone")))}
            />
            {getFieldError("phone") ? (
              <p
                id="qr-wa-phone-error"
                className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{getFieldError("phone")}</span>
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="qr-wa-message"
              className="block text-sm font-medium text-main"
            >
              Mensaje predefinido <span className="text-xs font-normal text-muted-text">(opcional)</span>
            </label>
            <textarea
              id="qr-wa-message"
              name="whatsapp-message"
              rows={3}
              maxLength={1000}
              value={formState.whatsapp.message}
              onChange={(e) =>
                onUpdateField("whatsapp", "message", e.target.value)
              }
              onBlur={() => onBlurField("whatsapp.message")}
              placeholder="¡Hola! Escaneé tu código QR y quería hacerte una consulta..."
              aria-invalid={Boolean(getFieldError("message"))}
              aria-describedby={
                getFieldError("message") ? "qr-wa-msg-error" : undefined
              }
              className={`${getFieldClass(Boolean(getFieldError("message")))} resize-y py-3`}
            />
            {getFieldError("message") ? (
              <p
                id="qr-wa-msg-error"
                className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{getFieldError("message")}</span>
              </p>
            ) : null}
          </div>
        </div>
      )}

      {activeType === "email" && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="qr-email-to"
              className="block text-sm font-medium text-main"
            >
              Dirección de correo <span aria-hidden="true" className="text-rose-500">*</span>
            </label>
            <input
              id="qr-email-to"
              name="email"
              type="email"
              inputMode="email"
              required
              value={formState.email.email}
              onChange={(e) => onUpdateField("email", "email", e.target.value)}
              onBlur={() => onBlurField("email.email")}
              placeholder="contacto@masitasia.com.ar"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={Boolean(getFieldError("email"))}
              aria-describedby={
                getFieldError("email") ? "qr-email-error" : undefined
              }
              className={getFieldClass(Boolean(getFieldError("email")))}
            />
            {getFieldError("email") ? (
              <p
                id="qr-email-error"
                className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{getFieldError("email")}</span>
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="qr-email-subject"
              className="block text-sm font-medium text-main"
            >
              Asunto <span className="text-xs font-normal text-muted-text">(opcional)</span>
            </label>
            <input
              id="qr-email-subject"
              name="subject"
              type="text"
              maxLength={160}
              value={formState.email.subject}
              onChange={(e) =>
                onUpdateField("email", "subject", e.target.value)
              }
              placeholder="Consulta desde código QR"
              className={getFieldClass(false)}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="qr-email-body"
              className="block text-sm font-medium text-main"
            >
              Mensaje <span className="text-xs font-normal text-muted-text">(opcional)</span>
            </label>
            <textarea
              id="qr-email-body"
              name="body"
              rows={3}
              maxLength={1200}
              value={formState.email.body}
              onChange={(e) => onUpdateField("email", "body", e.target.value)}
              onBlur={() => onBlurField("email.body")}
              placeholder="Escribí el cuerpo inicial del correo..."
              aria-invalid={Boolean(getFieldError("body"))}
              aria-describedby={
                getFieldError("body") ? "qr-email-body-error" : undefined
              }
              className={`${getFieldClass(Boolean(getFieldError("body")))} resize-y py-3`}
            />
            {getFieldError("body") ? (
              <p
                id="qr-email-body-error"
                className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{getFieldError("body")}</span>
              </p>
            ) : null}
          </div>
        </div>
      )}

      {activeType === "phone" && (
        <div className="space-y-1.5">
          <label
            htmlFor="qr-phone-input"
            className="block text-sm font-medium text-main"
          >
            Número telefónico <span aria-hidden="true" className="text-rose-500">*</span>
          </label>
          <p id="qr-phone-hint" className="text-xs text-muted-text">
            Al escanearlo abrirá el marcador del teléfono listo para llamar.
          </p>
          <input
            id="qr-phone-input"
            name="phone"
            type="tel"
            inputMode="tel"
            required
            value={formState.phone.phone}
            onChange={(e) => onUpdateField("phone", "phone", e.target.value)}
            onBlur={() => onBlurField("phone.phone")}
            placeholder="+54 11 4321 9876"
            autoComplete="tel"
            aria-invalid={Boolean(getFieldError("phone"))}
            aria-describedby={
              getFieldError("phone")
                ? "qr-phone-hint qr-phone-error"
                : "qr-phone-hint"
            }
            className={getFieldClass(Boolean(getFieldError("phone")))}
          />
          {getFieldError("phone") ? (
            <p
              id="qr-phone-error"
              className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{getFieldError("phone")}</span>
            </p>
          ) : null}
        </div>
      )}

      {validation.warnings.length > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          {validation.warnings.map((warn) => (
            <p key={warn} className="flex items-start gap-2">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{warn}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
