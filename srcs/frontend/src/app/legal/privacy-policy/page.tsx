import LegalPageLayout from "../components/LegalPageLayout";

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      title="Privacy Policy"
      subtitle="How Concord collects, uses, stores, and protects personal data across messaging, authentication, realtime features, and analytics."
      lastUpdated="March 27, 2026"
      sections={[
        {
          title: "1. Purpose",
          content: (
            <p>
              This Privacy Policy explains how Concord processes personal data
              when users access the platform, authenticate, exchange messages,
              interact in realtime, and consult analytics-related features. It
              describes what data may be collected, why it is used, and how it
              is protected.
            </p>
          ),
        },
        {
          title: "2. Data We May Collect",
          content: (
            <>
              <p>Depending on how the platform is used, Concord may process:</p>
              <ul>
                <li>account identifiers such as username and email address;</li>
                <li>profile information such as avatar or biography;</li>
                <li>message and communication metadata necessary for service operation;</li>
                <li>technical data such as logs, error traces, and connection events;</li>
                <li>aggregated usage and activity data used for analytics dashboards.</li>
              </ul>
            </>
          ),
        },
        {
          title: "3. Why We Use This Data",
          content: (
            <ul>
              <li>to provide access to the application and authenticate users;</li>
              <li>to support messaging, channels, and realtime communication;</li>
              <li>to maintain platform stability, integrity, and security;</li>
              <li>to generate analytics and service-level activity reporting;</li>
              <li>to improve performance, monitoring, and product quality.</li>
            </ul>
          ),
        },
        {
          title: "4. Legal Basis",
          content: (
            <p>
              Data is processed as needed to operate the service, secure the
              platform, and support legitimate technical and administrative
              needs. Where applicable, processing may also rely on user consent
              or other valid legal grounds recognized by applicable law.
            </p>
          ),
        },
        {
          title: "5. Data Sharing",
          content: (
            <p>
              Concord does not sell personal data. Information may be processed
              by infrastructure and technical components required for the
              platform to function, including authentication services,
              databases, reverse proxies, logging systems, and hosting
              components. Access is limited to what is necessary for platform
              operation and maintenance.
            </p>
          ),
        },
        {
          title: "6. Data Retention",
          content: (
            <p>
              Data is retained only for as long as necessary to operate the
              platform, maintain security, troubleshoot issues, or support
              reasonable administrative and technical needs. Retention periods
              may vary depending on the type of data involved.
            </p>
          ),
        },
        {
          title: "7. Security Measures",
          content: (
            <p>
              Concord uses reasonable technical and organizational measures to
              reduce the risk of unauthorized access, disclosure, alteration, or
              loss of data. These measures may include controlled access to
              services, segmented infrastructure, audit logs, and secure
              transport where appropriate.
            </p>
          ),
        },
        {
          title: "8. User Rights",
          content: (
            <>
              <p>Depending on the applicable rules, users may request:</p>
              <ul>
                <li>access to their personal data;</li>
                <li>correction of inaccurate information;</li>
                <li>deletion of certain data where appropriate;</li>
                <li>restriction of processing in specific situations.</li>
              </ul>
            </>
          ),
        },
        {
          title: "9. Cookies and Similar Technologies",
          content: (
            <p>
              The platform may use technical cookies or equivalent mechanisms
              required for authentication, session handling, security, and
              normal application behavior. These technologies are used to ensure
              the service operates correctly.
            </p>
          ),
        },
        {
          title: "10. Contact",
          content: (
            <p>
              For privacy-related questions, users may contact the project team
              through the official support or contact channels associated with
              the Concord application or repository.
            </p>
          ),
        },
      ]}
    />
  );
}
