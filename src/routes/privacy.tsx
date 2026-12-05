import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/trust/Trust";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — FutureTalent AI" },
      {
        name: "description",
        content:
          "How FutureTalent AI protects designers' resumes and NDA work: no sharing, no AI training, deletable data.",
      },
      { property: "og:title", content: "Privacy Policy — FutureTalent AI" },
      {
        property: "og:description",
        content:
          "How FutureTalent AI protects designers' resumes and NDA work: no sharing, no AI training, deletable data.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://ats.businessdesignplaybook.com/privacy" }],
  }),
  component: Page,
});

function Page() {
  return (
    <LegalPage title="Privacy Policy" updated="23 November 2026">
      <h2>Our pledge to designers</h2>
      <p>
        Your resume may contain confidential client or NDA work. Upload only content you are
        authorised to use. We do not sell it or use it to train models; the configured AI provider
        processes it only to produce your check.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>Your resume text, which your browser reads from the file you choose.</li>
        <li>Your email and name if you create an account (email or Google sign-in).</li>
        <li>Scores, saved versions and bookmarks you choose to save.</li>
        <li>
          Payment records from Razorpay: amount, date and status. We never see or store card or UPI
          details.
        </li>
      </ul>
      <h2>How your resume is used</h2>
      <p>
        To check it, the text is sent through our AI gateway. The AI returns verbatim resume quotes
        and evidence-depth labels; fixed rules calculate the final score.{" "}
      </p>
      <p>
        The gateway request is configured not to store a chat history or use your text for model
        training. The text still has to be processed by the configured AI provider to produce the
        result, so do not upload material you are not authorised to share.
      </p>
      <p>
        If you check a resume without an account, the report stays in that browser tab and expires.
        If you are signed in, the check is saved in your private resume history; saved resume
        versions are separate copies you choose to create. You can delete saved checks and versions.
      </p>
      <h2>Visitor analytics</h2>
      <p>
        We use Lovable's built-in visitor analytics. It uses no cookies, stores nothing on your
        device, doesn't keep IP addresses and doesn't identify you. It records pages visited, where
        visitors came from, country, browser, operating system and device type, time on site, page
        speed, errors, clicks and in-app actions such as running a scan. Detailed data is kept for
        90 days and daily summaries for a year. Lovable collects this data for us.{" "}
        <a className="underline" href="https://lovable.dev/privacy">
          Lovable's privacy policy
        </a>{" "}
        explains how it handles it.
      </p>
      <p>
        Signing in stores a login session in your browser. Razorpay loads its checkout only when you
        choose to pay.
      </p>
      <h2>Deleting your data</h2>
      <p>
        You can delete saved resume versions any time from My resumes. You can also delete any past
        check, or your whole account and all its data in one click, from your Check my resume page.
      </p>
      <h2>Contact</h2>
      <p>
        Questions: write to us at{" "}
        <a className="underline" href="mailto:design.shots.conference@gmail.com">
          design.shots.conference@gmail.com
        </a>
        .
      </p>
    </LegalPage>
  );
}
