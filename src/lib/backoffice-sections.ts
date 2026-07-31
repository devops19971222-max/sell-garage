export const MATERIAL_DATA_PREFIX = "/backoffice/master" as const;
export const LOGIC_TEST_PREFIX = "/backoffice/logic-test" as const;
export const PORTAL_MGMT_PREFIX = "/backoffice/portal" as const;
export const HISTORY_PREFIX = "/backoffice/history" as const;

export type BackofficeSectionId = "material-data" | "logic-test" | "portal" | "history";

export type BackofficeSection = {
  id: BackofficeSectionId;
  label: string;
  shortLabel: string;
  basePath: string;
  defaultPath: string;
};

export const BACKOFFICE_SECTIONS: BackofficeSection[] = [
  {
    id: "material-data",
    label: "Material Data",
    shortLabel: "Material",
    basePath: MATERIAL_DATA_PREFIX,
    defaultPath: MATERIAL_DATA_PREFIX,
  },
  {
    id: "logic-test",
    label: "Logic Test",
    shortLabel: "Logic Test",
    basePath: LOGIC_TEST_PREFIX,
    defaultPath: `${LOGIC_TEST_PREFIX}/quotes`,
  },
  {
    id: "portal",
    label: "User Portal Management",
    shortLabel: "Portal",
    basePath: PORTAL_MGMT_PREFIX,
    defaultPath: `${PORTAL_MGMT_PREFIX}/quotes`,
  },
  {
    id: "history",
    label: "History",
    shortLabel: "History",
    basePath: HISTORY_PREFIX,
    defaultPath: `${HISTORY_PREFIX}/login`,
  },
];

export function getBackofficeSection(pathname: string): BackofficeSectionId {
  if (pathname === "/backoffice" || pathname === "/backoffice/") {
    return "logic-test";
  }
  if (pathname.startsWith(HISTORY_PREFIX)) return "history";
  if (pathname.startsWith(PORTAL_MGMT_PREFIX)) return "portal";
  if (pathname.startsWith(LOGIC_TEST_PREFIX)) return "logic-test";
  if (pathname.startsWith(MATERIAL_DATA_PREFIX) || pathname.startsWith("/backoffice/material-data")) {
    return "material-data";
  }
  return "logic-test";
}

export function logicTestPath(segment = "") {
  return segment ? `${LOGIC_TEST_PREFIX}/${segment.replace(/^\//, "")}` : LOGIC_TEST_PREFIX;
}

export function portalMgmtPath(segment = "") {
  return segment ? `${PORTAL_MGMT_PREFIX}/${segment.replace(/^\//, "")}` : PORTAL_MGMT_PREFIX;
}

export function historyPath(segment = "") {
  return segment ? `${HISTORY_PREFIX}/${segment.replace(/^\//, "")}` : HISTORY_PREFIX;
}
