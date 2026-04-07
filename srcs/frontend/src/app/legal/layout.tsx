import type { ReactNode } from "react";

export default function LegalLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mt-10 h-full w-full overflow-auto pb-12">
      <div className="mx-auto w-full max-w-196 px-4">
        <article className="bg-base-0 ring-base-800/10 p-8 shadow-lg ring-1 max-sm:p-5">
          {children}
        </article>
      </div>
    </main>
  );
}
