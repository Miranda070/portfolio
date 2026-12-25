import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/chakra-petch/500.css";
import "@fontsource/chakra-petch/700.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/dela-gothic-one/400.css";
import "@fontsource/press-start-2p/400.css";
import "./globals.css";
import { perfil } from "@/data/portfolio";

export const metadata: Metadata = {
  title: `${perfil.nome} </> ${perfil.cargo}`,
  description: `Portfólio de ${perfil.nome}, ${perfil.cargo.toLowerCase()}.`,
};

export const viewport: Viewport = { themeColor: "#0a0312" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
