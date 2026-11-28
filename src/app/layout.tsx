import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LBA Academia de Xadrez | Luanda",
  description: "Aulas particulares de xadrez ao domicílio em Luanda. Mais do que jogar. Aprender a pensar.",
  applicationName: "LBA Academia de Xadrez"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-PT"><body>{children}</body></html>;
}