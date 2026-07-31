import { ContactInquiryForm } from "@/components/portal/contact-inquiry-form";
import { PORTAL_CONTACT } from "@/constants/portal-contact";
import { getPortalUser } from "@/lib/portal-auth";

function ContactIcon({ children }: { children: React.ReactNode }) {
  return <span className="portal-contact-icon" aria-hidden>{children}</span>;
}

export default async function ContactPage() {
  const user = await getPortalUser();

  return (
    <section className="portal-contact-section">
      <div className="portal-contact-inner mx-auto max-w-6xl px-6 py-14 lg:py-20">
        <header className="portal-contact-page-header">
          <h1 className="portal-contact-page-title">Contact Us</h1>
          <p className="portal-contact-page-lead">
            Our engineering and sales team is ready to review your site requirements and deliver
            pricing aligned to your span, wind zone, and solar needs.
          </p>
        </header>

        <div className="portal-contact-layout">
          <div className="portal-contact-info">
            <h2 className="portal-contact-info-title">Global Headquarters</h2>

            <ul className="portal-contact-details">
              <li className="portal-contact-detail">
                <ContactIcon>
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75">
                    <path d="M12 21s7-4.6 7-11a7 7 0 1 0-14 0c0 6.4 7 11 7 11Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                </ContactIcon>
                <div>
                  <p className="portal-contact-detail-title">{PORTAL_CONTACT.officeName}</p>
                  <p className="portal-contact-detail-text">{PORTAL_CONTACT.addressDisplay}</p>
                </div>
              </li>

              <li className="portal-contact-detail">
                <ContactIcon>
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75">
                    <path d="M5.5 4h3l1.5 4-2 1.2a11 11 0 0 0 5.3 5.3L15 12l4 1.5v3A2.5 2.5 0 0 1 16.5 19 15 15 0 0 1 5 7.5 2.5 2.5 0 0 1 5.5 4Z" />
                  </svg>
                </ContactIcon>
                <div>
                  <p className="portal-contact-detail-title">Phone (24/7 Support)</p>
                  <a href={PORTAL_CONTACT.phoneHref} className="portal-contact-detail-link">
                    {PORTAL_CONTACT.phone}
                  </a>
                </div>
              </li>

              <li className="portal-contact-detail">
                <ContactIcon>
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75">
                    <path d="M4 6.5 12 13l8-6.5" />
                    <rect x="4" y="5" width="16" height="14" rx="2" />
                  </svg>
                </ContactIcon>
                <div>
                  <p className="portal-contact-detail-title">Email</p>
                  <a href={`mailto:${PORTAL_CONTACT.email}`} className="portal-contact-detail-link">
                    {PORTAL_CONTACT.email}
                  </a>
                </div>
              </li>

              <li className="portal-contact-detail">
                <ContactIcon>
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                </ContactIcon>
                <div>
                  <p className="portal-contact-detail-title">Hours of Operation</p>
                  <p className="portal-contact-detail-text">{PORTAL_CONTACT.hoursDisplay}</p>
                </div>
              </li>
            </ul>

            <div className="portal-contact-map">
              <iframe
                title={`Map showing ${PORTAL_CONTACT.mapQuery}`}
                src={PORTAL_CONTACT.mapEmbedUrl}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>

          <ContactInquiryForm user={user} />
        </div>
      </div>
    </section>
  );
}
