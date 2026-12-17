import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { Toaster } from "sonner";
import "@/styles/globals.css";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { StoreProvider } from "@/context/StoreProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/store/CartDrawer";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "GOLTEX.uy — Tienda de Camisetas de Fútbol en Uruguay",
    template: "%s | GOLTEX.uy",
  },
  description:
    "Camisetas de fútbol en Uruguay: Fútbol Uruguayo, Selecciones, Clubes Europeos y Retro y Colección. Fotos y video reales antes de transferir, precios en $U y envíos a los 19 departamentos.",
  icons: {
    icon: "/logos/circular_celeste_blanco.webp",
    apple: "/logos/circular_celeste_blanco.webp",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es-UY"
      className={`${plusJakarta.variable} ${spaceGrotesk.variable}`}
    >
      <body className="flex min-h-dvh flex-col bg-[#FAFAFB] font-sans text-[#0B0D11]">
        <MotionProvider>
          <StoreProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartDrawer />
            <Toaster position="bottom-right" richColors />
          </StoreProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
