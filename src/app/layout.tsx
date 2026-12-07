import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Polices hébergées avec le site (paquets npm) : pas de dépendance à Google Fonts.
const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});
const grotesk = localFont({
  src: "../../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-grotesk",
  weight: "300 700",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "DigiT'ech Business – Électroménager livré au Sénégal",
    template: "%s – DigiT'ech Business",
  },
  description:
    "Télévisions, cuisinières, micro-ondes, air fryers et petit électroménager. Paiement à la livraison partout au Sénégal.",
};

export const viewport: Viewport = {
  themeColor: "#1f5f3f",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${inter.variable} ${grotesk.variable}`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
