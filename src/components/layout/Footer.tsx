import Image from "next/image";
import { ArrowUpRight, Heart } from "lucide-react";
import { SITE_CONFIG } from "@/constants/qr";

function GitHubIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
    </svg>
  );
}

export function Footer() {
  const currentYear = 2026;

  return (
    <footer className="mt-20 border-t border-border-subtle bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="space-y-2.5 max-w-md">
            <div className="flex items-center gap-2.5">
              <Image
                src="/icon.svg"
                alt=""
                width={32}
                height={32}
                aria-hidden="true"
                className="h-8 w-8 rounded-lg shadow-xs"
              />
              <span className="text-base font-bold tracking-tight text-main">
                Masitas<span className="text-accent">QR</span>
              </span>
            </div>
            <p className="text-sm text-muted-text">
              Herramienta libre y abierta para crear códigos QR estáticos sin
              publicidad, sin intermediarios ni vencimientos. Procesado
              íntegramente en tu navegador.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={SITE_CONFIG.brandUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border-subtle bg-muted-bg px-4 py-2 text-sm font-medium text-main transition-colors hover:border-border-strong hover:bg-subtle"
            >
              <span>Portafolio: {SITE_CONFIG.brandName}</span>
              <ArrowUpRight
                className="h-4 w-4 text-muted-text"
                aria-hidden="true"
              />
            </a>

            <a
              href={SITE_CONFIG.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border-subtle bg-muted-bg px-4 py-2 text-sm font-medium text-main transition-colors hover:border-border-strong hover:bg-subtle"
            >
              <GitHubIcon />
              <span>GitHub</span>
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-border-subtle pt-6 text-xs text-muted-text sm:flex-row sm:items-center">
          <p className="flex items-center gap-1.5">
            <span>© {currentYear}</span>
            <a
              href={SITE_CONFIG.brandUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-secondary-text underline-offset-4 hover:underline"
            >
              {SITE_CONFIG.brandName}
            </a>
            <span>— Proyecto personal sin fines comerciales.</span>
          </p>

          <p className="flex items-center gap-1">
            <span>Hecho con</span>
            <Heart className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>respetando tu privacidad.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
