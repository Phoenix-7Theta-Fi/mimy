import type { Metadata } from "next";
import { Fraunces, DM_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import ToasterProvider from "../components/ToasterProvider";
import { NotificationListener } from "../components/NotificationListener";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MayIMeetYou?",
  description: "A rom-com worthy dating app.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${fraunces.variable} ${dmSans.variable} antialiased bg-background text-foreground`}
      >
        <AuthProvider>
          <ToasterProvider />
          <NotificationListener />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
