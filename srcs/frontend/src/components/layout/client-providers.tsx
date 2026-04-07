"use client";

import "@/app/globals.css";
import { AccentProvider } from "@/components/layout/accent-provider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";

export default function ClientProviders({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 30,
        refetchOnWindowFocus: true,
        retry: 2,
      },
    },
  });

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      disableTransitionOnChange
    >
      <AccentProvider>
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      </AccentProvider>
    </ThemeProvider>
  );
}
