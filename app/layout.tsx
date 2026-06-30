import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SonriCitas",
  description: "Sistema de gestión y reserva de citas odontológicas"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
