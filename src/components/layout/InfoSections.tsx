import {
  ChevronDown,
  Cpu,
  EyeOff,
  Infinity as InfinityIcon,
  Lock,
  ShieldCheck,
  Zap,
} from "lucide-react";

const STATIC_BENEFITS = [
  {
    icon: InfinityIcon,
    title: "No caducan nunca",
    description:
      "La información queda grabada directamente en la geometría de los puntos. Mientras el destino exista, tu código funcionará toda la vida.",
  },
  {
    icon: Zap,
    title: "Escaneo directo sin redirecciones",
    description:
      "Al escanearlo no pasa por acortadores ni servidores intermedios comerciales, logrando una apertura inmediata e independiente.",
  },
  {
    icon: Cpu,
    title: "Funciona incluso sin internet",
    description:
      "Los códigos de Texto libre, Wi-Fi o Teléfono son interpretados al instante por la cámara del celular sin requerir conexión de datos.",
  },
];

const FAQ_ITEMS = [
  {
    question: "¿MasitasQR es realmente gratis o los códigos vencen con el tiempo?",
    answer:
      "Es 100% gratuito y sin trampas. Muchos generadores crean «QR dinámicos» que dejan de funcionar tras unos días de prueba si no pagás una suscripción. MasitasQR genera códigos QR estáticos puros: no dependen de nosotros para funcionar y jamás vencen.",
  },
  {
    question: "¿Es seguro poner la contraseña de mi red Wi-Fi acá?",
    answer:
      "Sí. Toda la generación ocurre localmente dentro de la memoria de tu propio navegador mediante JavaScript. No enviamos el nombre de tu red, tu contraseña ni ningún otro dato a servidores externos.",
  },
  {
    question: "¿Qué diferencia hay entre descargar en PNG o en SVG?",
    answer:
      "PNG es una imagen de mapa de bits lista para compartir por WhatsApp, redes sociales, documentos o presentaciones. SVG es un archivo vectorial escalable infinitamente sin perder nitidez, ideal para diseño gráfico, cartelería, folletos o imprenta profesional.",
  },
  {
    question: "¿Puedo cambiar el enlace de un código QR después de imprimirlo?",
    answer:
      "No. Al ser un código QR estático, el contenido está codificado directamente en el dibujo del código. Si necesitás cambiar el enlace o la contraseña en el futuro, simplemente tenés que generar y descargar un nuevo código QR.",
  },
  {
    question: "¿Qué nivel de corrección de errores me conviene elegir?",
    answer:
      "Para la mayoría de los usos digitales o impresos estándar, el nivel Medio (M - 15%) ofrece el equilibrio ideal. Si agregás un logotipo en el centro o el código estará expuesto a roces en exteriores, usá Alto (Q - 25%) o Máximo (H - 30%).",
  },
  {
    question: "¿Por qué es importante el contraste de colores en un código QR?",
    answer:
      "Las cámaras leen la diferencia de luminosidad entre los módulos oscuros y el fondo claro. Si ambos colores son muy parecidos o si invertís los tonos (puntos claros sobre fondo oscuro), algunos lectores pueden tardar o fallar. Nuestro indicador de contraste te avisa en tiempo real.",
  },
];

export function InfoSections() {
  return (
    <div className="mt-20 space-y-20">
      {/* Static QR Explanation */}
      <section id="qr-estaticos" aria-labelledby="static-qr-heading" className="scroll-mt-24">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-accent">
            Transparencia técnica
          </span>
          <h2
            id="static-qr-heading"
            className="mt-1.5 text-2xl font-bold tracking-tight text-main sm:text-3xl"
          >
            ¿Qué son los códigos QR estáticos?
          </h2>
          <p className="mt-3 text-base text-secondary-text">
            Un código QR estático almacena los datos de forma directa y
            permanente dentro del patrón visual. A diferencia de las plataformas
            comerciales que envuelven tus enlaces para cobrarte por mantenerlos
            activos, tus códigos son verdaderamente tuyos.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {STATIC_BENEFITS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="card-surface rounded-2xl p-6 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-tint text-brand">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-main">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-text">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQ Section */}
      <section
        id="preguntas-frecuentes"
        aria-labelledby="faq-heading"
        className="scroll-mt-24"
      >
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-wider text-accent">
            Ayuda rápida
          </span>
          <h2
            id="faq-heading"
            className="mt-1.5 text-2xl font-bold tracking-tight text-main sm:text-3xl"
          >
            Preguntas frecuentes
          </h2>
          <p className="mt-2 text-base text-secondary-text">
            Todo lo que necesitás saber para diseñar, imprimir y compartir tus
            códigos QR con total confianza.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3">
          {FAQ_ITEMS.map((faq) => (
            <details
              key={faq.question}
              className="group card-surface rounded-2xl transition-colors"
            >
              <summary className="flex min-h-14 items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-main cursor-pointer sm:text-base">
                <span>{faq.question}</span>
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-muted-text transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="border-t border-border-subtle px-5 py-4 text-sm leading-relaxed text-secondary-text">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Privacy Notice */}
      <section
        id="privacidad"
        aria-labelledby="privacy-heading"
        className="scroll-mt-24"
      >
        <div className="card-surface relative overflow-hidden rounded-3xl p-6 sm:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Privacidad por diseño
              </div>
              <h2
                id="privacy-heading"
                className="text-2xl font-bold tracking-tight text-main sm:text-3xl"
              >
                Tus datos nunca abandonan tu dispositivo
              </h2>
              <p className="text-sm leading-relaxed text-secondary-text sm:text-base">
                MasitasQR fue diseñado bajo un principio estricto de cero
                recolección de datos. No existe base de datos, backend de
                procesamiento ni rastreadores de terceros. Todo lo que escribís
                vive temporalmente en la memoria de tu pestaña actual y
                desaparece en cuanto la cerrás.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-5">
              <div className="rounded-2xl border border-border-subtle bg-muted-bg/70 p-4">
                <Lock className="h-5 w-5 text-brand" aria-hidden="true" />
                <h3 className="mt-2.5 text-sm font-semibold text-main">
                  Sin guardar claves Wi-Fi
                </h3>
                <p className="mt-1 text-xs text-muted-text">
                  Las credenciales y teléfonos se transforman en imagen dentro de tu navegador.
                </p>
              </div>

              <div className="rounded-2xl border border-border-subtle bg-muted-bg/70 p-4">
                <EyeOff className="h-5 w-5 text-brand" aria-hidden="true" />
                <h3 className="mt-2.5 text-sm font-semibold text-main">
                  Sin analíticas ni cookies
                </h3>
                <p className="mt-1 text-xs text-muted-text">
                  No usamos trackers publicitarios ni perfilado de usuarios. Solo guardamos tu preferencia de tema si la cambiás.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
