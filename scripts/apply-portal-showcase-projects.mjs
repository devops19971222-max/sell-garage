import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import pg from "pg";
import { ensureMigrationsTable } from "./ensure-migrations-table.mjs";
import { loadEnv, projectRoot } from "./load-env.mjs";

loadEnv();

const migrationName = "20260718120000_portal_showcase_projects";
const migrationFile = path.join(
  projectRoot,
  "prisma",
  "migrations",
  migrationName,
  "migration.sql",
);

const seedProjects = [
  {
    id: "psp_austin_medical_campus",
    slug: "austin-medical-campus",
    title: "Austin Medical Campus",
    location: "Austin, TX",
    productLine: "Vetro",
    structureType: "Full cantilever",
    description:
      "A 240-space solar canopy over staff and visitor parking — engineered for high wind exposure and seamless EPC integration.",
    imageUrl: "/images/portal/portal-product-vetro.png",
    stats: [
      { label: "Parking spaces", value: "240" },
      { label: "Solar ready", value: "Yes" },
    ],
    featured: true,
    published: true,
    sortOrder: 0,
  },
  {
    id: "psp_phoenix_distribution_hub",
    slug: "phoenix-distribution-hub",
    title: "Phoenix Distribution Hub",
    location: "Phoenix, AZ",
    productLine: "Carson",
    structureType: "T-span",
    description:
      "Symmetric T-span structures across a fleet yard, maximizing coverage per footing for a cost-driven industrial rollout.",
    imageUrl: "/images/portal/portal-product-carson.png",
    stats: [
      { label: "Parking spaces", value: "180" },
      { label: "Span", value: "Double" },
    ],
    featured: true,
    published: true,
    sortOrder: 1,
  },
  {
    id: "psp_miami_hospitality_resort",
    slug: "miami-hospitality-resort",
    title: "Miami Hospitality Resort",
    location: "Miami, FL",
    productLine: "Luise",
    structureType: "Semi cantilever",
    description:
      "Architectural semi-cantilever canopies at a signature guest arrival court — premium aesthetics with hurricane-zone engineering.",
    imageUrl: "/images/portal/portal-product-luise.png",
    stats: [
      { label: "Parking spaces", value: "96" },
      { label: "Finish", value: "Custom" },
    ],
    featured: true,
    published: true,
    sortOrder: 2,
  },
  {
    id: "psp_denver_corporate_campus",
    slug: "denver-corporate-campus",
    title: "Denver Corporate Campus",
    location: "Denver, CO",
    productLine: "Vetro",
    structureType: "Full cantilever",
    description:
      "EV-ready employee parking with a clean cantilever profile that preserves campus sightlines and snow-load compliance.",
    imageUrl: "/images/portal/portal-hero.png",
    stats: [
      { label: "Parking spaces", value: "320" },
      { label: "EV ready", value: "Yes" },
    ],
    featured: false,
    published: true,
    sortOrder: 3,
  },
  {
    id: "psp_dallas_retail_center",
    slug: "dallas-retail-center",
    title: "Dallas Retail Center",
    location: "Dallas, TX",
    productLine: "Carson",
    structureType: "T-span",
    description:
      "Front-of-house customer parking with integrated solar arrays — delivered on an accelerated schedule for a national retailer.",
    imageUrl: "/images/portal/portal-installation.png",
    stats: [
      { label: "Parking spaces", value: "144" },
      { label: "Timeline", value: "12 weeks" },
    ],
    featured: false,
    published: true,
    sortOrder: 4,
  },
  {
    id: "psp_san_diego_biotech_park",
    slug: "san-diego-biotech-park",
    title: "San Diego Biotech Park",
    location: "San Diego, CA",
    productLine: "Luise",
    structureType: "Semi cantilever",
    description:
      "Research campus parking with coastal wind ratings and a refined canopy line that matches the park's architectural standards.",
    imageUrl: "/images/portal/portal-product-luise.png",
    stats: [
      { label: "Parking spaces", value: "210" },
      { label: "Wind zone", value: "Coastal" },
    ],
    featured: false,
    published: true,
    sortOrder: 5,
  },
];

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const client = new pg.Client({ connectionString });
await client.connect();

try {
  const existing = await client.query(
    `SELECT 1 FROM "_prisma_migrations" WHERE "migration_name" = $1 AND "finished_at" IS NOT NULL LIMIT 1`,
    [migrationName],
  );
  if (existing.rowCount > 0) {
    console.log(`Migration ${migrationName} already applied.`);
  } else {
    const tableCheck = await client.query(`
      SELECT 1
      FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = 'PortalShowcaseProject'
      LIMIT 1
    `);

    if (tableCheck.rowCount === 0) {
      await client.query(readFileSync(migrationFile, "utf8"));
      console.log("Created PortalShowcaseProject table");
    } else {
      console.log('Table "PortalShowcaseProject" already exists.');
    }

    await ensureMigrationsTable(client);
    const checksum = createHash("sha256").update(readFileSync(migrationFile)).digest("hex");
    await client.query(
      `INSERT INTO "_prisma_migrations" ("id", "checksum", "finished_at", "migration_name", "applied_steps_count")
       VALUES ($3, $1, NOW(), $2, 1)
       ON CONFLICT DO NOTHING`,
      [checksum, migrationName, randomUUID()],
    );
    console.log(`Recorded migration ${migrationName}.`);
  }

  const countResult = await client.query(`SELECT COUNT(*)::int AS count FROM "PortalShowcaseProject"`);
  const count = countResult.rows[0]?.count ?? 0;

  if (count === 0) {
    for (const project of seedProjects) {
      await client.query(
        `INSERT INTO "PortalShowcaseProject"
          ("id", "slug", "title", "location", "productLine", "structureType", "description",
           "imageUrl", "stats", "featured", "published", "sortOrder", "createdAt", "updatedAt")
         VALUES
          ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10, $11, $12, NOW(), NOW())
         ON CONFLICT ("slug") DO NOTHING`,
        [
          project.id,
          project.slug,
          project.title,
          project.location,
          project.productLine,
          project.structureType,
          project.description,
          project.imageUrl,
          JSON.stringify(project.stats),
          project.featured,
          project.published,
          project.sortOrder,
        ],
      );
    }
    console.log(`Seeded ${seedProjects.length} showcase projects.`);
  } else {
    console.log(`Showcase projects already present (${count}); skipped seed.`);
  }
} finally {
  await client.end();
}
