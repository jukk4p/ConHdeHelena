import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Catálogo de Regalos y Detalles Personalizados | ConhdeHelena",
  description: "Descubre nuestra colección artesanal: joyeros de viaje, packs de nacimiento, espejos para eventos y adornos personalizados con nombre. ¡Elige el tuyo!",
  alternates: { canonical: "/productos" },
  openGraph: {
    title: "Catálogo de Regalos y Detalles Personalizados | ConhdeHelena",
    description: "Descubre nuestra colección artesanal: joyeros de viaje, packs de nacimiento, espejos para eventos y adornos personalizados con nombre. ¡Elige el tuyo!",
    url: "/productos",
    siteName: "ConhdeHelena",
    locale: "es_ES",
    type: "website",
  },
};

export default function ProductosLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
