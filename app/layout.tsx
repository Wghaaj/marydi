import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "./header/page";
import Footer from "./footer/page";
import { CartProvider } from "./context/cartContext";
import "intl-tel-input/styles";

export const metadata = {
  title: 'MaRyDi Candles - Handmade Candle-Bouquets',
  description: 'MaryDi Candles creates stunning handmade natural wax candle bouquets...',
  keywords: [
    'MaryDi Candles',
    'handmade candles',
    'natural wax candles',
    'candle bouquets',
    'floral candles',
    'candle gifts',
    'wedding candles',
    'event candles',
    'eco-friendly candles',
    'custom candles UK',
    'decorative candles',
    'scented candles',
    'unique candle bouquets',
  ],
  icons: '/favicon.ico',
};



export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`min-h-screen min-h-dvh flex flex-col antialiased`}
      >
        <CartProvider>
          <Header />
          <main className="grow m-0!">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
