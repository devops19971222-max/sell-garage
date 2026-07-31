export type StoredProjectContext = {
  parkingSpaces?: number;
  productCode?: string;
  structureType?: string;
  footingType?: string;
  spreadFootingDepth?: number;
  state?: string;
  prevailingWage?: boolean;
  perDiem?: boolean;
};

const STORAGE_KEY = "carport-project-context";

export function readProjectContext(): StoredProjectContext {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as StoredProjectContext;
  } catch {
    return {};
  }
}

export function writeProjectContext(partial: StoredProjectContext) {
  if (typeof window === "undefined") {
    return;
  }

  const next = { ...readProjectContext(), ...partial };
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function mergeProjectDefaults<T extends StoredProjectContext>(defaults: T): T {
  return { ...defaults, ...readProjectContext() };
}
