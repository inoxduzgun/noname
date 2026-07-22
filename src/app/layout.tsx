import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { siteConfig } from "../../site.config";
import TopBar from "@/components/layout/TopBar";
import Header from "@/components/layout/Header";
import MegaMenu from "@/components/layout/MegaMenu";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import { navCategories } from "@/lib/nav-data";
import { getCategoryTree } from "@/lib/catalog";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: {
    default: siteConfig.seo.defaultTitle,
    template: siteConfig.seo.titleTemplate,
  },
  description: siteConfig.seo.defaultDescription,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Kategori ağacı DB'den; katalog henüz yüklenmediyse statik listeye düş
  let categories = navCategories;
  try {
    const tree = await getCategoryTree();
    if (tree.length >= 5) categories = tree;
  } catch {
    // DB hazır değilse statik menü ile devam et
  }

  return (
    <html lang="tr" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <TopBar />
          <Header />
          <MegaMenu categories={categories} />
          <main className="flex-1">{children}</main>
          <Footer />
          <WhatsAppButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
