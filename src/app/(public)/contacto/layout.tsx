import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contacto y Pedidos a Medida | ConhdeHelena Sevilla",
  description: "¿Tienes un evento o buscas un regalo especial? Escríbenos por formulario o WhatsApp y te respondemos en menos de 24 horas. Atención personalizada.",
  alternates: { canonical: "/contacto" },
  openGraph: {
    title: "Contacto y Pedidos a Medida | ConhdeHelena Sevilla",
    description: "¿Tienes un evento o buscas un regalo especial? Escríbenos por formulario o WhatsApp y te respondemos en menos de 24 horas. Atención personalizada.",
    url: "/contacto",
    siteName: "ConhdeHelena",
    locale: "es_ES",
    type: "website",
  },
};

export default function ContactoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
