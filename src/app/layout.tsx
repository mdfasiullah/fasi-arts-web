import type { Metadata } from "next";
import { Montserrat, League_Spartan } from "next/font/google";
import "./globals.css";
import { GalleryProvider } from "@/components/GalleryProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BagDrawer } from "@/components/BagDrawer";
import { publicConfig } from "@/lib/env";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-montserrat",
  display: "swap",
});

const spartan = League_Spartan({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-spartan",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${publicConfig.siteName} — Original Art & Museum Prints`,
  description:
    "Bold original paintings and archival museum-quality prints. Build your bag, buy in INR or USD, and confirm instantly on WhatsApp.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${montserrat.variable} ${spartan.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#131313] text-[#D2CDBC]">
        <GalleryProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <BagDrawer />
        </GalleryProvider>
      </body>
    </html>
  );
}
