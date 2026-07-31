export type BackofficeLoadingCopy = {
  title: string;
  detail: string;
};

/**
 * Loading overlay copy for backoffice route `loading.tsx` files
 * and calculator page loaders.
 */
export const BACKOFFICE_LOADING = {
  app: {
    title: "Loading…",
    detail: "Preparing the NextSpan Carport Quoter.",
  },
  master: {
    title: "Loading admin…",
    detail: "Fetching pricing tables, BOM data, and portal settings.",
  },
  portalQuotes: {
    title: "Loading quotes…",
    detail: "Fetching quotes submitted by portal users.",
  },
  portalQuoteDetail: {
    title: "Loading quote…",
    detail: "Fetching portal quote details and pricing breakdowns.",
  },
  portalUsers: {
    title: "Loading users…",
    detail: "Fetching portal accounts and registration details.",
  },
  portalProjects: {
    title: "Loading projects…",
    detail: "Loading showcase project management.",
  },
  portalInquiries: {
    title: "Loading inquiries…",
    detail: "Fetching contact form submissions.",
  },
  portalPayments: {
    title: "Loading payments…",
    detail: "Fetching portal quote deposits awaiting review.",
  },
  historyLogin: {
    title: "Loading login history…",
    detail: "Fetching portal sign-in attempts.",
  },
  historyPayQuote: {
    title: "Loading payment history…",
    detail: "Fetching quote payment activity.",
  },
  historyErrors: {
    title: "Loading unexpected errors…",
    detail: "Fetching recorded server and API failures.",
  },
  quotesList: {
    title: "Loading quotes…",
    detail: "Fetching saved quote reports from the database.",
  },
  quoteDetail: {
    title: "Loading quote…",
    detail: "Calculating material, labor, footings, and equipment breakdowns.",
  },
  quotePreview: {
    title: "Loading preview…",
    detail: "Preparing the proposal preview.",
  },
  calculator: {
    labor: {
      title: "Loading labor…",
      detail: "Preparing labor roles, time estimates, and calculator settings.",
    },
    material: {
      title: "Loading material…",
      detail: "Preparing BOM lines, prices, and material calculator settings.",
    },
    footings: {
      title: "Loading footings…",
      detail: "Preparing footing prices, BOM data, and calculator settings.",
    },
    equipment: {
      title: "Loading equipment…",
      detail: "Preparing fleet settings, timing estimates, and calculator data.",
    },
    configurator: {
      title: "Loading configurator…",
      detail: "Preparing the 3D carport preview and project settings.",
    },
  },
} as const;
