import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import { getSiteSettings } from "@/lib/services/settings";
import { SiteBrandProvider } from "@/components/providers/SiteBrandProvider";

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const serifFont = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  weight: ["500", "600", "700", "800"],
});

export const viewport: Viewport = {
  themeColor: "#0B2149",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  title: {
    default: "Haire Trading PLC | Food Ingredients & Commercial Leavening Agents",
    template: "%s | Haire Trading PLC",
  },
  description: "Ethiopian manufacturer and packer of SUM Mandazy Baking Powder, Sum Bicarbonate Baking Soda, Sun-Instant Baker's Dry Yeast, SUNMIX Bread Improver, and 100% Pure SUM Corn Starch.",
  keywords: [
    "Haire Trading PLC",
    "SUM Mandazy Baking Powder",
    "Sum Bicarbonate Baking Soda",
    "Sun-Instant Baker's Dry Yeast",
    "SUNMIX Bread Improver",
    "SUM Corn Starch Ethiopia",
    "Bakery Ingredients Addis Ababa"
  ],
  authors: [{ name: "Haire Trading PLC" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Haire Trading PLC",
    title: "Haire Trading PLC — Food Ingredients & Baking Products in Ethiopia",
    description: "Manufactured and packed in Addis Ababa, Ethiopia: Baking Powder, Baking Soda, Instant Dry Yeast, Bread Improver, and 100% Pure Corn Starch.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();
  const logoSlot = settings.sectionMedia.company_logo;

  return (
    <html lang="en" className={`${sansFont.variable} ${serifFont.variable} scroll-smooth`}>
      <body className="min-h-screen flex flex-col font-sans bg-[#F8FAFC] text-[#0F172A] selection:bg-[#FDE68A] selection:text-[#0B2149] overflow-x-clip">
        <SiteBrandProvider logoUrl={logoSlot.imageUrl} logoAlt={logoSlot.alt}>
          {children}
        </SiteBrandProvider>
      </body>
    </html>
  );
}
