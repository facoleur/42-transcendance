import "./legal-pages.css";
import type { ReactNode } from "react";

type LegalSection = {
  title: string;
  content: ReactNode;
};

type LegalPageLayoutProps = {
  title: string;
  subtitle: string;
  lastUpdated: string;
  sections: LegalSection[];
};

export default function LegalPageLayout({
  title,
  subtitle,
  lastUpdated,
  sections,
}: LegalPageLayoutProps) {
  return (
    <div className="legal-page">
      <header className="legal-page__hero">
        <div className="legal-page__hero-overlay" />
        <div className="legal-page__container legal-page__hero-content">
          <div className="legal-page__brand">
            <div className="legal-page__brand-mark">C</div>
            <div className="legal-page__brand-text">
              <span className="legal-page__brand-name">Concord</span>
              <span className="legal-page__brand-tagline">
                Communication platform
              </span>
            </div>
          </div>

          <div className="legal-page__hero-copy">
            <p className="legal-page__eyebrow">Legal information</p>
            <h1>{title}</h1>
            <p className="legal-page__subtitle">{subtitle}</p>
          </div>
        </div>
      </header>

      <main className="legal-page__main">
        <div className="legal-page__container">
          <article className="legal-page__card">
            <p className="legal-page__updated">Last updated: {lastUpdated}</p>

            {sections.map((section) => (
              <section key={section.title} className="legal-page__section">
                <h2>{section.title}</h2>
                <div className="legal-page__section-content">{section.content}</div>
              </section>
            ))}
          </article>
        </div>
      </main>
    </div>
  );
}
