export type BomDerivedQuantities = {
  parkingSpaces: number;
  productCode: string;
  structureType: string;
  totalColumns: number;
  totalBeams: number;
  totalPurlins: number;
  totalSPurlins: number;
  totalBoltingPlates: number;
  totalSupportTubes: number;
};

/** Purlins span between columns — roundup(columns − 1) bays. */
export function derivePurlinBayCount(totalColumns: number) {
  return Math.ceil(Math.max(0, totalColumns - 1));
}
