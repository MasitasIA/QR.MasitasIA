import { FAQ_ITEMS, SITE_CONFIG } from "@/constants/qr";

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_CONFIG.brandUrl}/#organization`,
      name: SITE_CONFIG.brandName,
      url: SITE_CONFIG.brandUrl,
      sameAs: [SITE_CONFIG.githubUrl],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_CONFIG.url}/#website`,
      url: SITE_CONFIG.url,
      name: SITE_CONFIG.name,
      description: SITE_CONFIG.description,
      inLanguage: "es-AR",
      publisher: {
        "@id": `${SITE_CONFIG.brandUrl}/#organization`,
      },
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_CONFIG.url}/#webapp`,
      name: SITE_CONFIG.name,
      url: SITE_CONFIG.url,
      description: SITE_CONFIG.description,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      inLanguage: "es-AR",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "ARS",
      },
      featureList: [
        "Generación de códigos QR estáticos sin vencimiento ni registro",
        "Soporte para URL, texto libre, Wi-Fi, WhatsApp, correo electrónico y teléfono",
        "Personalización de colores, degradados, esquinas, silueta y logotipo central",
        "Exportación en PNG hasta 4K, SVG vectorial, WebP y JPG",
        "Procesamiento 100% local en el navegador sin enviar datos a servidores",
      ],
      author: {
        "@id": `${SITE_CONFIG.brandUrl}/#organization`,
      },
      publisher: {
        "@id": `${SITE_CONFIG.brandUrl}/#organization`,
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${SITE_CONFIG.url}/#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Inicio",
          item: SITE_CONFIG.url,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Generador de códigos QR gratis",
          item: `${SITE_CONFIG.url}/#generador`,
        },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_CONFIG.url}/#faq`,
      mainEntity: FAQ_ITEMS.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ],
};

export function StructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(STRUCTURED_DATA).replace(/</g, "\\u003c"),
      }}
    />
  );
}
