"use client";

import {
  FileText,
  Globe,
  Mail,
  MessageCircle,
  Phone,
  Wifi,
} from "lucide-react";
import { QR_TYPES_META } from "@/constants/qr";
import type { QRContentType } from "@/types/qr";

interface QRTypeSelectorProps {
  activeType: QRContentType;
  onSelect: (type: QRContentType) => void;
}

const TYPE_ICONS: Record<QRContentType, typeof Globe> = {
  url: Globe,
  text: FileText,
  wifi: Wifi,
  whatsapp: MessageCircle,
  email: Mail,
  phone: Phone,
};

export function QRTypeSelector({ activeType, onSelect }: QRTypeSelectorProps) {
  const activeMeta = QR_TYPES_META.find((t) => t.id === activeType);

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold tracking-tight text-main">
        1. Elegí el tipo de contenido
      </legend>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {QR_TYPES_META.map((item) => {
          const Icon = TYPE_ICONS[item.id];
          const isSelected = activeType === item.id;

          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(item.id)}
              className={`group flex min-h-12 items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-all cursor-pointer ${
                isSelected
                  ? "border-brand bg-brand-tint text-brand shadow-xs"
                  : "border-border-subtle bg-surface text-secondary-text hover:border-border-strong hover:bg-muted-bg hover:text-main"
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  isSelected
                    ? "bg-[#1B4965] text-white dark:bg-[#2A7B9B]"
                    : "bg-subtle text-secondary-text group-hover:text-main"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="truncate">{item.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {activeMeta ? (
        <p className="text-xs text-muted-text">{activeMeta.description}</p>
      ) : null}
    </fieldset>
  );
}
