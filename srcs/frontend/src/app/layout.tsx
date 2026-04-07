import "@/app/globals.css";
import ClientProviders from "@/components/layout/client-providers";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/auth-context";
import { SocketInit } from "@/lib/socket-init";
import { VoiceProvider } from "@/lib/voice-context";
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
              <SocketInit />
              <VoiceProvider>
                <div className="flex h-screen overflow-hidden">{children}</div>
              </VoiceProvider>
              <Toaster position="bottom-center" />
            </NextIntlClientProvider>
          </AuthProvider>
        </ClientProviders>
      </body>
    </html>
  );
}
