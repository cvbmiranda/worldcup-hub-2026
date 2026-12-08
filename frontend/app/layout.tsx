import type { Metadata } from "next";
import { Inter, Archivo_Black } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import { AuthProvider } from "../contexts/AuthContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-archivo-black",
});

export const metadata: Metadata = {
  title: "WorldCup Hub 2026",
  description: "Simulador interativo e Hub de Inteligência da Copa do Mundo 2026",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${archivoBlack.variable}`}
      suppressHydrationWarning
    >
      <body
        className="font-sans bg-[#06113C] text-slate-100 min-h-screen custom-scrollbar selection:bg-[#9CE600] selection:text-[#06113C]"
        suppressHydrationWarning
      >
        <AuthProvider>
          <Navbar />
          <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
