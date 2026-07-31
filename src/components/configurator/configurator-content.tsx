import Link from "next/link";
import { CarportViewer } from "@/components/configurator/carport-viewer-lazy";
import { LOGIC_TEST_PREFIX } from "@/lib/backoffice-sections";

export function ConfiguratorContent() {
  return (
    <div className="grid gap-6">
      <div>
        <span className="status-badge is-accent">Phase 2</span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-paper">Configurator</h1>
        <p className="mt-1 max-w-2xl text-sm text-paper-dk">
          The Three.js parametric preview and SolidWorks design-table export land here. The quoting
          API and parameter model are already wired for this screen.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="glass-card relative overflow-hidden p-2 lg:col-span-2">
          <CarportViewer />
        </section>

        <aside className="grid content-start gap-4">
          <div className="glass-card accent-top-line p-5">
            <h2 className="text-sm font-semibold text-paper">Parameters</h2>
            <p className="mt-1 text-xs text-muted">Bound to the live quoting model.</p>

            <div className="mt-4 grid gap-4">
              {[
                ["Bay span", "62%"],
                ["Column pitch", "40%"],
                ["Tilt angle", "28%"],
              ].map(([label, width]) => (
                <div key={label} className="grid gap-1.5">
                  <span className="flex justify-between text-xs text-paper-dk">{label}</span>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-hover">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-accent-lt to-accent-dk"
                      style={{ width }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-5">
            <p className="text-sm text-paper-dk">
              Reference prototype:{" "}
              <code className="rounded-lg border border-line bg-surface-raised px-2 py-1 text-xs text-accent-lt">
                doc/pergola-configurator (1).html
              </code>
            </p>
            <Link
              href={`${LOGIC_TEST_PREFIX}/quotes/new`}
              className="btn-glow mt-4 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold uppercase tracking-wide"
            >
              Create a quote with sliders
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
