import {
  ArrowDown,
  Download,
  Palette,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { QRGeneratorWorkspace } from "@/components/generator/QRGeneratorWorkspace";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { InfoSections } from "@/components/layout/InfoSections";
import { StructuredData } from "@/components/seo/StructuredData";

const HIGHLIGHTS = [
  {
    icon: Zap,
    label: "Instantáneo y sin cuenta",
  },
  {
    icon: Palette,
    label: "Colores, formas y logo propio",
  },
  {
    icon: Download,
    label: "Descarga PNG 4K, SVG, WebP y JPG",
  },
  {
    icon: ShieldCheck,
    label: "100% privado en tu navegador",
  },
];

export default function HomePage() {
  return (
    <div id="inicio" className="flex min-h-screen flex-col">
      <StructuredData />
      <Header />

      <main
        id="contenido-principal"
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 pb-6 sm:px-6 sm:pt-14"
      >
        {/* Compact Hero */}
        <section className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-surface px-3.5 py-1 text-xs font-medium text-secondary-text shadow-2xs">
            <span
              className="h-2 w-2 rounded-full bg-accent"
              aria-hidden="true"
            />
            <span>Sin suscripciones · Sin vencimientos · Sin marcas de agua</span>
          </div>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-main sm:text-5xl">
            Generador de códigos QR gratis y sin vencimiento
          </h1>

          <p className="mx-auto mt-3.5 max-w-2xl text-base leading-relaxed text-secondary-text sm:text-lg">
            Creá, personalizá con colores o logo y descargá códigos QR estáticos
            sin registro para enlaces, Wi-Fi, WhatsApp, correos y más. Gratis,
            en PNG 4K o SVG vectorial, y 100% privado en tu navegador.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#generador"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#1B4965] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#13364B] dark:bg-[#2A7B9B] dark:hover:bg-[#3591B5]"
            >
              <span>Ir al generador</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="#qr-estaticos"
              className="inline-flex min-h-11 items-center rounded-xl border border-border-subtle bg-surface px-4 py-2.5 text-sm font-semibold text-main transition-colors hover:border-border-strong hover:bg-subtle"
            >
              ¿Por qué QR estáticos?
            </a>
          </div>

          <ul
            role="list"
            className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2.5 text-xs font-medium text-muted-text sm:text-sm"
          >
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.label} className="inline-flex items-center gap-1.5">
                  <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>{item.label}</span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Generator Workspace */}
        <section id="generador" className="mt-10 scroll-mt-24 sm:mt-12">
          <h2 id="generator-heading" className="visually-hidden">
            Generador y personalizador de códigos QR
          </h2>
          <QRGeneratorWorkspace />
        </section>

        {/* Educational, FAQ & Privacy sections */}
        <InfoSections />
      </main>

      <Footer />
    </div>
  );
}
