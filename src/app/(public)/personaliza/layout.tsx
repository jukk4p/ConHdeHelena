import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Diseña tu Regalo Personalizado a Medida | ConhdeHelena",
  description: "Cuéntanos tu idea y la hacemos realidad en nuestro taller de Sevilla. Diseño digital previo y acabado artesanal en madera y metacrilato.",
  alternates: { canonical: "/personaliza" },
  openGraph: {
    title: "Diseña tu Regalo Personalizado a Medida | ConhdeHelena",
    description: "Cuéntanos tu idea y la hacemos realidad en nuestro taller de Sevilla. Diseño digital previo y acabado artesanal en madera y metacrilato.",
    url: "/personaliza",
    siteName: "ConhdeHelena",
    locale: "es_ES",
    type: "website",
  },
};

export default function PersonalizaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
