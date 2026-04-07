import { Body, Label, Title } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import type { MDXComponents } from "mdx/types";
import type { ReactNode } from "react";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: ({ children, className }) => (
      <Title.Lg
        as="h1"
        className={cn(
          "text-base-900 mt-0 mb-3 font-bold tracking-tight",
          className,
        )}
      >
        {children}
      </Title.Lg>
    ),
    h2: ({ children, className }) => (
      <Title.Md
        as="h2"
        className={cn(
          "text-base-800 mt-8 mb-3 font-semibold first:mt-0",
          className,
        )}
      >
        {children}
      </Title.Md>
    ),
    h3: ({ children, className }) => (
      <Title.Sm
        as="h3"
        className={cn("text-base-800 mt-6 mb-2 font-semibold", className)}
      >
        {children}
      </Title.Sm>
    ),
    p: ({ children, className }) => (
      <Body.Sm className={cn("text-base-700 mb-4 leading-7", className)}>
        {children}
      </Body.Sm>
    ),
    ul: ({ children, className }) => (
      <ul className={cn("mb-4 list-disc space-y-1.5 pl-5", className)}>
        {children}
      </ul>
    ),
    ol: ({ children, className }) => (
      <ol className={cn("mb-4 list-decimal space-y-1.5 pl-5", className)}>
        {children}
      </ol>
    ),
    li: ({ children, className }) => (
      <li className={cn("text-14 text-base-700 leading-7", className)}>
        {children}
      </li>
    ),
    a: ({ children, href, className }) => (
      <a
        href={href}
        className={cn(
          "text-base-700 hover:text-base-900 underline underline-offset-4 transition-colors",
          className,
        )}
      >
        {children}
      </a>
    ),
    strong: ({ children }) => (
      <strong className="text-base-900 font-semibold">{children}</strong>
    ),
    em: ({ children }) => <em className="italic">{children}</em>,
    hr: () => <hr className="border-base-200 my-8" />,
    blockquote: ({ children, className }) => (
      <blockquote
        className={cn(
          "border-base-200 text-base-500 my-4 border-l-4 pl-4 italic",
          className,
        )}
      >
        {children}
      </blockquote>
    ),
    // Custom components available in all MDX files without importing
    LastUpdated: ({ children }: { children: ReactNode }) => (
      <div className="mt-1 mb-6">
        <Label.Sm className="text-base-500">Last updated: {children}</Label.Sm>
      </div>
    ),
    // Renders as div to avoid <p> nesting when MDX wraps block content in <p>
    Subtitle: ({ children }: { children: ReactNode }) => (
      <div className="text-16 text-base-500 mt-1 mb-4 leading-relaxed">
        {children}
      </div>
    ),
    ...components,
  };
}
