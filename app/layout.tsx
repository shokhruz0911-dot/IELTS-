import { Providers } from "./providers"; // Boya yaratgan faylimizni chaqiramiz
import "./globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {/* Hamma sahifani Providers bilan o'rab chiqamiz */}
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}