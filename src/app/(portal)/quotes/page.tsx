import { PortalImage } from "@/components/portal/portal-image";
import { PortalQuotesWorkspace } from "@/components/portal/portal-quotes-workspace";
import { RevealOnScroll } from "@/components/portal/reveal-on-scroll";
import { PORTAL_IMAGES } from "@/constants/portal-images";
import { isProposalQuoteStatus } from "@/domain/quote-status";
import { requirePortalAuth } from "@/lib/portal-auth";
import { serializePortalProjectListItems } from "@/lib/serialize-portal-project";
import { listPortalQuotesForUser } from "@/server/portal/quotes";

export default async function QuotesPage() {
  const user = await requirePortalAuth("/quotes");

  const quotes = await listPortalQuotesForUser(user);
  const serializedQuotes = serializePortalProjectListItems(quotes);

  const firstName = user.name.split(" ")[0];
  const proposalCount = serializedQuotes.filter((quote) =>
    isProposalQuoteStatus(quote.status),
  ).length;
  const declinedCount = serializedQuotes.filter((quote) => quote.status === "REJECTED").length;
  const signedCount = serializedQuotes.filter(
    (quote) => quote.status === "SIGNED" && quote.depositState !== "checking",
  ).length;
  const awaitingCount = serializedQuotes.filter(
    (quote) => quote.status === "SIGNED" && quote.depositState === "checking",
  ).length;
  const acceptedCount = serializedQuotes.filter((quote) => quote.status === "ACCEPTED").length;

  return (
    <>
      <section className="portal-page-hero portal-page-hero-short portal-quotes-hero">
        <div className="portal-page-hero-media">
          <PortalImage
            src={PORTAL_IMAGES.installation}
            alt="NextSpan carport installation at a commercial site"
            fill
            priority
            sizes="100vw"
            className="absolute inset-0"
          />
          <div className="portal-page-hero-overlay portal-quotes-hero-overlay" aria-hidden />
        </div>
        <div className="portal-page-hero-content mx-auto max-w-6xl px-6">
          <RevealOnScroll>
            <span className="portal-eyebrow portal-eyebrow-light">Your workspace</span>
            <h1 className="portal-page-hero-title">Quotes</h1>
            <p className="portal-page-hero-lead">
              Welcome back, {firstName}. Track carport quotes and orders in one place.
            </p>
          </RevealOnScroll>
        </div>
      </section>

      <PortalQuotesWorkspace
        quotes={serializedQuotes}
        proposalCount={proposalCount}
        declinedCount={declinedCount}
        signedCount={signedCount}
        awaitingCount={awaitingCount}
        acceptedCount={acceptedCount}
      />
    </>
  );
}
