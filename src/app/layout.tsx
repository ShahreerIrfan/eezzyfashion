import type { Metadata } from "next";
import localFont from "next/font/local";
import { Libre_Baskerville, Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";

const inter = localFont({
  src: "../../public/eezzyfashion/fonts/Inter.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

const libreBaskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-libre-baskerville",
  display: "swap",
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-bengali",
  display: "swap",
});

export const metadata: Metadata = {
  title: "EezzyFashion — Zakat & Bulk Saree & Lungi Wholesale",
  description:
    "Quality sarees and lungis for Zakat, charity and bulk distribution at wholesale prices.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${libreBaskerville.variable} ${notoSansBengali.variable}`}
    >
      <body className="min-h-screen bg-canvas font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
