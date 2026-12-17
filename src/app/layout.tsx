import type { Metadata, Viewport } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";

export const metadata: Metadata = {
  title: "Re-Kick | Sistem Operasional & Tracking Khusus Usaha Cuci Sepatu",
  description:
    "Nota digital via WhatsApp, link tracking status pengerjaan real-time untuk pelanggan, dan rekap kas otomatis khusus bisnis shoe care.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon-32x32.png?v=2", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png?v=2", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    title: "Re-Kick | Sistem Operasional & Tracking Khusus Usaha Cuci Sepatu",
    description:
      "Nota digital via WhatsApp, link tracking status pengerjaan real-time, dan rekap kas otomatis khusus bisnis shoe care.",
    images: [{ url: "/og-image.png?v=2", width: 1200, height: 630, alt: "Logo Re-Kick" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Re-Kick | Operasional & Tracking Cuci Sepatu",
    images: ["/og-image.png?v=2"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
