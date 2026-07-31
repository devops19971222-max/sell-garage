import { AdminCard } from "@/components/admin/admin-card";
import {
  IconAnchor,
  IconPackage,
  IconSettings,
  IconTruck,
  IconUsers,
} from "@/components/admin/admin-icons";
import { getMasterCatalogStats } from "@/server/admin/master-stats.repository";
import Link from "next/link";
import type { ComponentType } from "react";

type CatalogLink = {
  label: string;
  href: string;
  hint: string;
  count: number | null;
};

type CatalogSection = {
  title: string;
  description: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  links: CatalogLink[];
};

export default async function AdminOverviewPage() {
  const {
    materialPriceCount,
    materialBomCount,
    materialRuleCount,
    laborRoleCount,
    laborTimeEstimateCount,
    footingPriceCount,
    footingBomCount,
    footingLengthCount,
    footingLaborCount,
    footingEquipmentCount,
    equipmentProductCount,
    equipmentTimingCount,
    equipmentFleetCount,
    quoteConfig: config,
  } = await getMasterCatalogStats();

  const summaryCards: Array<{
    label: string;
    count: number;
    href: string;
    hint: string;
    icon: ComponentType<{ className?: string }>;
  }> = [
    {
      label: "Material",
      count: materialPriceCount + materialBomCount + materialRuleCount,
      href: "/backoffice/master/material-prices",
      hint: "Prices, BOM, and quantity rules",
      icon: IconPackage,
    },
    {
      label: "Labor",
      count: laborRoleCount + laborTimeEstimateCount,
      href: "/backoffice/master/labor-roles",
      hint: "Rates, time estimates, and constraints",
      icon: IconUsers,
    },
    {
      label: "Footings",
      count:
        footingPriceCount +
        footingBomCount +
        footingLengthCount +
        footingLaborCount +
        footingEquipmentCount,
      href: "/backoffice/master/footing-prices",
      hint: "Prices, quantities, variables, labor, equipment",
      icon: IconAnchor,
    },
    {
      label: "Equipment",
      count: equipmentProductCount + equipmentTimingCount + equipmentFleetCount,
      href: "/backoffice/master/equipment-products",
      hint: "Rates, timing estimates, and constants",
      icon: IconTruck,
    },
  ];

  const catalogSections: CatalogSection[] = [
    {
      title: "Material",
      description: "Product pricing, bill of materials, and quantity rules.",
      href: "/backoffice/master/material-prices",
      icon: IconPackage,
      links: [
        {
          label: "Prices",
          href: "/backoffice/master/material-prices",
          hint: "Product codes, structures, LF pricing",
          count: materialPriceCount,
        },
        {
          label: "BOM",
          href: "/backoffice/master/material-bom",
          hint: "Component quantities by product and structure",
          count: materialBomCount,
        },
        {
          label: "Rules",
          href: "/backoffice/master/material-rules",
          hint: "Quantity and fabrication rule overrides",
          count: materialRuleCount,
        },
      ],
    },
    {
      title: "Labor",
      description: "Role rates, hour estimates, and crew constraints.",
      href: "/backoffice/master/labor-roles",
      icon: IconUsers,
      links: [
        {
          label: "Rates",
          href: "/backoffice/master/labor-roles",
          hint: "Rates per sq ft and role definitions",
          count: laborRoleCount,
        },
        {
          label: "Time estimates",
          href: "/backoffice/master/labor-time-estimates",
          hint: "Hours per unit by item and structure",
          count: laborTimeEstimateCount,
        },
        {
          label: "Constraints",
          href: "/backoffice/master/labor-settings",
          hint: "Worker limits, hours/day, supervisor add-ons",
          count: null,
        },
      ],
    },
    {
      title: "Footings",
      description: "Footing pricing, quantities, variables, labor, and equipment.",
      href: "/backoffice/master/footing-prices",
      icon: IconAnchor,
      links: [
        {
          label: "Prices",
          href: "/backoffice/master/footing-prices",
          hint: "Unit prices for footing materials",
          count: footingPriceCount,
        },
        {
          label: "Quantity (in Number)",
          href: "/backoffice/master/footing-bom",
          hint: "BOM quantities by footing type",
          count: footingBomCount,
        },
        {
          label: "Variables",
          href: "/backoffice/master/footing-length",
          hint: "Length and size variables",
          count: footingLengthCount,
        },
        {
          label: "Labor",
          href: "/backoffice/master/footing-labor",
          hint: "Hours and rates for footing install",
          count: footingLaborCount,
        },
        {
          label: "Equipment",
          href: "/backoffice/master/footing-equipment",
          hint: "Equipment assigned to footing work",
          count: footingEquipmentCount,
        },
      ],
    },
    {
      title: "Equipment",
      description: "Rental rates, timing estimates, and fleet constants.",
      href: "/backoffice/master/equipment-products",
      icon: IconTruck,
      links: [
        {
          label: "Rates",
          href: "/backoffice/master/equipment-products",
          hint: "Rental costs by day or hour",
          count: equipmentProductCount,
        },
        {
          label: "Time estimates",
          href: "/backoffice/master/equipment-timing-estimates",
          hint: "Hours per unit by equipment driver",
          count: equipmentTimingCount,
        },
        {
          label: "Constants",
          href: "/backoffice/master/equipment-settings",
          hint: "Fleet size and job constants",
          count: equipmentFleetCount,
        },
      ],
    },
  ];

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;

          return (
            <Link key={card.href} href={card.href} className="group block h-full">
              <AdminCard className="admin-stat-card h-full">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface-raised text-accent-lt transition group-hover:border-accent/30 group-hover:text-accent">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-md bg-surface-raised px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted">
                    Open
                  </span>
                </div>
                <p className="mt-4 text-xs font-medium uppercase tracking-wider text-muted">
                  {card.label}
                </p>
                <p className="mt-1 text-3xl font-semibold tracking-tight text-paper">{card.count}</p>
                <p className="mt-2 text-xs leading-relaxed text-muted group-hover:text-paper-dk">
                  {card.hint}
                </p>
              </AdminCard>
            </Link>
          );
        })}
      </div>

      <AdminCard padding="none" className="admin-catalog-panel">
        <div className="admin-catalog-header">
          <div className="admin-catalog-header-copy">
            <h2>Catalog sections</h2>
            <p>
              Jump into every master-data table used by Material, Labor, Footings, and Equipment.
            </p>
          </div>
          <div className="admin-catalog-header-actions">
            <span className="rounded-full border border-line bg-surface-raised px-2.5 py-0.5 text-xs font-medium text-muted">
              {config?.currency ?? "USD"} · {((config?.marginPercent ?? 0) * 100).toFixed(0)}% margin
            </span>
            <Link
              href="/backoffice/master/settings"
              className="inline-flex items-center gap-2 rounded-lg border border-line-strong bg-surface-raised px-3 py-2 text-sm font-medium text-paper-dk transition hover:border-accent/40 hover:text-paper"
            >
              <IconSettings className="h-4 w-4 text-accent-lt" />
              Quote settings
            </Link>
          </div>
        </div>

        <div className="admin-catalog-grid">
          {catalogSections.map((section) => {
            const Icon = section.icon;

            return (
              <div key={section.title} className="admin-catalog-column">
                <div className="admin-catalog-column-head">
                  <div className="admin-catalog-column-title">
                    <div className="admin-catalog-column-icon" aria-hidden>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h3>{section.title}</h3>
                      <p>{section.description}</p>
                    </div>
                  </div>
                  <Link href={section.href} className="admin-catalog-browse">
                    Open
                    <span aria-hidden>→</span>
                  </Link>
                </div>

                <ul className="admin-catalog-links">
                  {section.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="admin-catalog-link">
                        <div className="admin-catalog-link-copy">
                          <strong>{link.label}</strong>
                          <span>{link.hint}</span>
                        </div>
                        <span className="admin-catalog-count">
                          {link.count == null ? "—" : link.count}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </AdminCard>
    </div>
  );
}
