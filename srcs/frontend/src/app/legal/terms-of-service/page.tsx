import LegalPageLayout from "../components/LegalPageLayout";

export default function TermsOfServicePage() {
  return (
    <LegalPageLayout
      title="Terms of Service"
      subtitle="The rules governing access to and use of Concord, including messaging, realtime features, analytics, and account-related services."
      lastUpdated="March 27, 2026"
      sections={[
        {
          title: "1. Service Overview",
          content: (
            <p>
              Concord is a communication platform that enables authenticated
              users to access messaging features, channel-based interactions,
              realtime updates, and analytics dashboards related to platform
              usage and activity.
            </p>
          ),
        },
        {
          title: "2. Acceptance of These Terms",
          content: (
            <p>
              By accessing or using Concord, the user agrees to these Terms of
              Service. If the user does not agree with them, the service should
              not be used.
            </p>
          ),
        },
        {
          title: "3. Access to the Service",
          content: (
            <p>
              Access may require authentication and may depend on technical
              availability, maintenance, or service configuration. Concord may
              restrict, suspend, or modify access when necessary for security,
              stability, operational, or maintenance reasons.
            </p>
          ),
        },
        {
          title: "4. User Responsibilities",
          content: (
            <ul>
              <li>provide accurate information where required;</li>
              <li>use the service lawfully and in good faith;</li>
              <li>respect the integrity and security of the platform;</li>
              <li>avoid publishing or transmitting harmful, abusive, or unlawful content;</li>
              <li>avoid interfering with infrastructure, services, or other users.</li>
            </ul>
          ),
        },
        {
          title: "5. Prohibited Conduct",
          content: (
            <ul>
              <li>attempting unauthorized access to systems or data;</li>
              <li>circumventing authentication, access controls, or security measures;</li>
              <li>using the platform to distribute malicious content or perform abusive actions;</li>
              <li>disrupting normal service operation, availability, or integrity;</li>
              <li>misusing analytics, messaging, or realtime features in harmful ways.</li>
            </ul>
          ),
        },
        {
          title: "6. User Content",
          content: (
            <p>
              Users remain responsible for the content they submit, publish, or
              transmit through the platform. Concord may take reasonable action
              to remove, restrict, or review content that appears unlawful,
              abusive, dangerous, or incompatible with the intended use of the
              service.
            </p>
          ),
        },
        {
          title: "7. Availability",
          content: (
            <p>
              The service is provided on an availability basis and may be
              interrupted, limited, or modified at any time due to maintenance,
              updates, technical incidents, or infrastructure constraints.
            </p>
          ),
        },
        {
          title: "8. Intellectual Property",
          content: (
            <p>
              Except for user-provided content, the application’s interface,
              technical structure, visual elements, and related materials remain
              protected by applicable intellectual property rules. Unauthorized
              reproduction or misuse is not permitted.
            </p>
          ),
        },
        {
          title: "9. Limitation of Liability",
          content: (
            <p>
              To the extent permitted by applicable law, Concord and its
              maintainers are not liable for indirect damages, service
              interruptions, loss of data, loss of opportunity, or other
              consequences resulting from the use of, or inability to use, the
              platform.
            </p>
          ),
        },
        {
          title: "10. Changes to These Terms",
          content: (
            <p>
              These Terms of Service may be updated when the project evolves, when
              features change, or when legal or operational requirements make
              updates necessary. The latest published version is the applicable one.
            </p>
          ),
        },
        {
          title: "11. Contact",
          content: (
            <p>
              Questions regarding these Terms of Service may be submitted through
              the official support, project, or repository contact channels used
              for Concord.
            </p>
          ),
        },
      ]}
    />
  );
}
