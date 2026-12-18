import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import { Toaster } from "sonner";
import "@/styles/globals.css";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { StoreProvider } from "@/context/StoreProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SiteCampaignOverlay } from "@/components/layout/SiteCampaignOverlay";
import { StoreModals } from "@/components/layout/StoreModals";
import { CartDrawer } from "@/components/store/CartDrawer";
import { listProductsServer } from "@/lib/catalog/server-catalog";
import { listActiveSiteCampaignsServer } from "@/lib/campaigns/server-campaigns";

export const dynamic = "force-dynamic";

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

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [initialProducts, initialCampaigns] = await Promise.all([
    listProductsServer().catch(() => []),
    listActiveSiteCampaignsServer().catch(() => []),
  ]);

  return (
    <html
      lang="es-UY"
      className={`${plusJakarta.variable} ${spaceGrotesk.variable}`}
    >
      <body className="flex min-h-dvh flex-col bg-[#FAFAFB] font-sans text-[#0B0D11]">
        <MotionProvider>
          <StoreProvider
            initialProducts={initialProducts}
            initialCampaigns={initialCampaigns}
          >
            <SiteCampaignOverlay initialCampaigns={initialCampaigns} />
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartDrawer />
            <StoreModals />
            <Toaster position="bottom-right" richColors />
          </StoreProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
