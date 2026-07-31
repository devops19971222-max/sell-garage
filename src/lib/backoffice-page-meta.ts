export type BackofficePageMeta = {
  title: string;
  description?: string;
};

const PAGE_META: Record<string, BackofficePageMeta> = {
  "/backoffice": {
    title: "Dashboard",
    description: "Operations overview — portal activity, master data, and quick actions.",
  },
  "/backoffice/master": {
    title: "Dashboard",
    description: "Overview of material data configuration and quick links.",
  },
  "/backoffice/master/material-prices": {
    title: "Material prices",
    description: "Unit prices from the MATERIAL T price table — lookup key for BOM line totals.",
  },
  "/backoffice/master/material-bom": {
    title: "Material BOM",
    description: "Bill of materials lines and quantities per product configuration.",
  },
  "/backoffice/master/material-rules": {
    title: "Material quantity rules",
    description: "Rules that drive calculated material quantities in quotes.",
  },
  "/backoffice/master/labor-roles": {
    title: "Labor rates",
    description: "Role-based labor rates used in quote calculations.",
  },
  "/backoffice/master/labor-time-estimates": {
    title: "Labor time estimates",
    description: "Estimated labor hours by task and product type.",
  },
  "/backoffice/master/labor-settings": {
    title: "Labor constraints",
    description: "Global labor configuration and calculation constraints.",
  },
  "/backoffice/master/footing-prices": {
    title: "Footing prices",
    description: "Unit pricing for footing products and assemblies.",
  },
  "/backoffice/master/footing-bom": {
    title: "Quantity (in Number)",
    description: "Footing BOM quantity definitions.",
  },
  "/backoffice/master/footing-labor": {
    title: "Labor",
    description: "Footing-related labor configuration.",
  },
  "/backoffice/master/footing-equipment": {
    title: "Equipment",
    description: "Footing equipment assignments and rates.",
  },
  "/backoffice/master/footing-length": {
    title: "Variables",
    description: "Footing length and variable inputs.",
  },
  "/backoffice/master/equipment-products": {
    title: "Equipment rates",
    description: "Equipment product rates and catalog entries.",
  },
  "/backoffice/master/equipment-timing-estimates": {
    title: "Equipment time estimates",
    description: "Time estimates for equipment operations.",
  },
  "/backoffice/master/equipment-settings": {
    title: "Equipment constants",
    description: "Equipment calculation constants and settings.",
  },
  "/backoffice/master/settings": {
    title: "Quote settings",
    description: "Global quote and calculation settings.",
  },
  "/backoffice/logic-test/quotes": {
    title: "Test quotes",
    description: "Review and manage logic-test quote scenarios.",
  },
  "/backoffice/logic-test/quotes/new": {
    title: "New test quote",
    description: "Create a new logic-test quote scenario.",
  },
  "/backoffice/portal/users": {
    title: "User management",
    description: "Manage portal users and access.",
  },
  "/backoffice/portal/quotes": {
    title: "Quote management",
    description: "Review and manage customer portal quotes.",
  },
  "/backoffice/portal/payments": {
    title: "Payment review",
    description: "Approve or reject portal wire and ACH deposit transfers.",
  },
  "/backoffice/portal/projects": {
    title: "Project management",
    description: "Manage case-study projects shown on the customer portal.",
  },
  "/backoffice/portal/inquiries": {
    title: "Inquiry management",
    description: "Review contact form inquiries from the customer portal.",
  },
  "/backoffice/history/login": {
    title: "Login Attempts",
    description: "Track and monitor portal sign-in attempts, including failed logins.",
  },
  "/backoffice/history/pay-quote": {
    title: "Pay quote",
    description: "Quote payment activity from portal users. Approve or reject reported transfers.",
  },
  "/backoffice/history/errors": {
    title: "Unexpected errors",
    description: "Unexpected server and API failures.",
  },
};

export function getBackofficePageMeta(pathname: string): BackofficePageMeta | null {
  if (PAGE_META[pathname]) return PAGE_META[pathname];

  if (pathname.startsWith("/backoffice/logic-test/quotes/") && pathname !== "/backoffice/logic-test/quotes/new") {
    return { title: "Test quote" };
  }

  if (pathname.startsWith("/backoffice/portal/quotes/")) {
    return { title: "Quote detail" };
  }

  return null;
}
