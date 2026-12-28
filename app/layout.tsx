import type { Metadata, Viewport } from "next";
import "@/app/globals.css";
import { ServiceWorkerRegister } from "@/components/pwa/service-worker-register";

/* ── Metadata ───────────────────────────────────────────────────────────── */
export const metadata: Metadata = {
  title: {
    default: "Civic Verify",
    template: "%s | Civic Verify",
  },
  description:
    "A proposed municipal water-loss pilot for Matjhabeng. Explore simulated pressure alerts, field evidence and response economics.",
  keywords: [
    "water",
    "IoT",
    "Matjhabeng",
    "South Africa",
    "infrastructure",
    "monitoring",
    "Sankofa",
  ],
  authors: [{ name: "Sankofa Digital" }],
  creator: "Sankofa Digital",
  publisher: "Sankofa Digital",

  // PWA / icon metadata
  
  icons: {
    icon: [
      { url: "/icons/icon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icons/icon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },

  // Open Graph
  openGraph: {
    type: "website",
    locale: "en_ZA",
    url: process.env["NEXT_PUBLIC_APP_URL"] ?? "https://sankofa-water-pwa-omega.vercel.app",
    siteName: "Civic Verify",
    title: "Civic Verify — Matjhabeng Infrastructure Monitoring",
    description:
      "Explore a simulated water network incident and the proposed Matjhabeng pilot.",
    images: [
      {
        url: "/screenshots/desktop-dashboard.png",
        alt: "Civic Verify Dashboard",
      },
    ],
  },

  // Twitter
  twitter: {
    card: "summary_large_image",
    title: "Civic Verify",
    description:
      "Explore a simulated water network incident and the proposed Matjhabeng pilot.",
    images: ["/screenshots/desktop-dashboard.png"],
  },

  // Robots
  robots: {
    index: false, // Internal ops tool — do not index
    follow: false,
  },
};

/* ── Viewport ───────────────────────────────────────────────────────────── */
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
    { media: "(prefers-color-scheme: light)", color: "#020617" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover", // Respect notch / home indicator on iOS
};

/* ── Root Layout ────────────────────────────────────────────────────────── */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-ZA"
      className={"dark"}
      suppressHydrationWarning
    >
      <head>
        <link rel="manifest" href="/manifest.json" crossOrigin="use-credentials" />
        {/* Apple-specific PWA meta */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Civic Verify" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="format-detection" content="telephone=no" />
      </head>
      <body className="min-h-dvh bg-slate-950 font-sans text-slate-100 antialiased">
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
