import { CountUpValue } from "@/components/portal/count-up-value";
import { RevealOnScroll } from "@/components/portal/reveal-on-scroll";

const STATS = [
  { value: "3", label: "Engineered product lines" },
  { value: "100%", label: "Solar-ready structures" },
  { value: "US Wide", label: "Installation coverage" },
  { value: "Turnkey", label: "Quote to final install" },
] as const;

export function TrustStrip() {
  return (
    <section id="portal-trust" className="portal-trust-strip" aria-label="NextSpan highlights">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-12 md:grid-cols-4 md:gap-10 md:py-14">
        {STATS.map((stat, index) => (
          <RevealOnScroll key={stat.label} delayClassName={`reveal-${(index % 3) + 1}`}>
            <div className="portal-stat">
              <CountUpValue value={stat.value} className="portal-stat-value" />
              <p className="portal-stat-label">{stat.label}</p>
            </div>
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}
