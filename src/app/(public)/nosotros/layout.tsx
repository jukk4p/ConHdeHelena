import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sobre Nosotros: Taller Artesanal en Sevilla | ConhdeHelena",
  description: "Conoce la historia detrás de ConhdeHelena. Unimos diseño de precisión y trabajo manual en Sevilla para convertir tus recuerdos en regalos eternos.",
  alternates: { canonical: "/nosotros" },
  openGraph: {
    title: "Sobre Nosotros: Taller Artesanal en Sevilla | ConhdeHelena",
    description: "Conoce la historia detrás de ConhdeHelena. Unimos diseño de precisión y trabajo manual en Sevilla para convertir tus recuerdos en regalos eternos.",
    url: "/nosotros",
    siteName: "ConhdeHelena",
    locale: "es_ES",
    type: "website",
  },
};

export default function NosotrosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
