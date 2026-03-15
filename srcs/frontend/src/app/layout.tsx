import "@/app/globals.css";
import ClientProviders from "@/components/client-providers";
import { AuthProvider } from "@/lib/auth-context";
import { SocketProvider } from "@/lib/socket-context";
import { NextIntlClientProvider } from "next-intl";
import { Inter, Rubik } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const rubik = Rubik({ subsets: ["latin"], variable: "--font-sans" });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={rubik.variable} suppressHydrationWarning>
      <body
        className={`${rubik.variable} bg-base-200 text-base-800 mx-auto w-full antialiased`}
      >
        <ClientProviders>
          <AuthProvider>
            <NextIntlClientProvider>
              <SocketProvider>
                <div className="flex h-screen overflow-hidden">{children}</div>
              </SocketProvider>
            </NextIntlClientProvider>
          </AuthProvider>
        </ClientProviders>
      </body>
    </html>
  );
}
