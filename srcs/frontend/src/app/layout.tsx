import "@/app/globals.css";
import ClientProviders from "@/components/client-providers";
import { AuthProvider } from "@/lib/auth-context";
import { SocketInit } from "@/lib/socket-init";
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
        className={`${rubik.variable} bg-base-200 mx-auto w-full antialiased text-base-800`}
      >
        <ClientProviders>
          <AuthProvider>
            <NextIntlClientProvider>
              <SocketInit />
              <div className="flex h-screen overflow-hidden">{children}</div>
            </NextIntlClientProvider>
          </AuthProvider>
        </ClientProviders>
      </body>
    </html>
  );
}
