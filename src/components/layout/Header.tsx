import Image from "next/image";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { SITE_CONFIG } from "@/constants/qr";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/80 backdrop-blur-md">
      <a
        href="#contenido-principal"
        className="visually-hidden focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Saltar al contenido principal
      </a>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <a
            href="#inicio"
            className="group inline-flex items-center gap-2.5 rounded-xl py-1"
          >
            <Image
              src="/icon.svg"
              alt=""
              width={36}
              height={36}
              priority
              aria-hidden="true"
              className="h-9 w-9 rounded-xl shadow-xs transition-transform group-hover:scale-105"
            />
            <span className="text-lg font-bold tracking-tight text-main">
              Masitas<span className="text-accent">QR</span>
            </span>
          </a>

          <span className="hidden items-center gap-1 rounded-full border border-border-subtle bg-brand-tint px-2.5 py-0.5 text-xs font-semibold text-brand sm:inline-flex">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            100% Gratuito
          </span>
        </div>

        <nav
          aria-label="Principal"
          className="hidden items-center gap-6 text-sm font-medium text-secondary-text md:flex"
        >
          <a
            href="#generador"
            className="transition-colors hover:text-main"
          >
            Generador
          </a>
          <a
            href="#qr-estaticos"
            className="transition-colors hover:text-main"
          >
            ¿Qué es un QR estático?
          </a>
          <a
            href="#preguntas-frecuentes"
            className="transition-colors hover:text-main"
          >
            Preguntas frecuentes
          </a>
          <a
            href="#privacidad"
            className="transition-colors hover:text-main"
          >
            Privacidad
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          <a
            href={SITE_CONFIG.brandUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-border-subtle bg-surface px-3.5 py-2 text-xs font-semibold text-main transition-colors hover:border-border-strong hover:bg-subtle sm:text-sm"
          >
            <span>{SITE_CONFIG.brandName}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-muted-text" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
