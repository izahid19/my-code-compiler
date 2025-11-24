
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Frontend Code Compiler",
  description: "A frontend-only online code compiler",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script 
          src="https://cdn.jsdelivr.net/pyodide/v0.23.4/full/pyodide.js" 
          strategy="beforeInteractive"
        />
      </head>
      <body className={inter.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          storageKey="code-compiler-theme"
          enableSystem
          disableTransitionOnChange
          themes={["light", "dark", "ocean", "rose", "lavender", "midnight", "forest", "sunset"]}
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
