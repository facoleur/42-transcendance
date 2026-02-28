import "@/app/globals.css";
import ClientProviders from "@/components/client-providers";
import { SocketProvider } from "@/lib/socket-context";
import { NextIntlClientProvider } from "next-intl";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <ClientProviders>
        <NextIntlClientProvider>
          <SocketProvider>
            <body className={`${inter.variable} mx-auto w-full antialiased`}>
              <div className="flex h-screen overflow-hidden">{children}</div>
            </body>
          </SocketProvider>
        </NextIntlClientProvider>
      </ClientProviders>
    </html>
  );
}
