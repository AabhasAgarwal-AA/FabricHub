import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "next-themes";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FabricHub - B2B Fabric Marketplace",
  description:
    "Discover premium fabrics from trusted suppliers. AI-powered B2B marketplace for buyers and suppliers.",
  keywords: [
    "FabricHub",
    "fabrics",
    "B2B marketplace",
    "textiles",
    "wholesale",
    "cotton",
    "silk",
    "linen",
  ],
  authors: [{ name: "FabricHub" }],
  icons: {},
  openGraph: {
    title: "FabricHub - B2B Fabric Marketplace",
    description: "Discover premium fabrics from trusted suppliers",
    siteName: "FabricHub",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FabricHub - B2B Fabric Marketplace",
    description: "Discover premium fabrics from trusted suppliers",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
