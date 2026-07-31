export type ProposalBomContext = {
  lengths: Record<string, number>;
};

export function proposalBomKey(productCode: string, structureType: string, component: string) {
  return `${productCode}|${structureType}|${component}`;
}

export function buildProposalBomContext(
  bomLines: Array<{ productCode: string; structureType: string; component: string; lengthLf: number }>,
): ProposalBomContext {
  const lengths: Record<string, number> = {};

  for (const line of bomLines) {
    lengths[proposalBomKey(line.productCode, line.structureType, line.component)] = line.lengthLf;
  }

  return { lengths };
}

export function requireBomLength(
  context: ProposalBomContext,
  productCode: string,
  structureType: string,
  component: string,
): number {
  const length = context.lengths[proposalBomKey(productCode, structureType, component)];

  if (length === undefined) {
    throw new Error(
      `Missing material BOM length for ${productCode} ${structureType} (${component}).`,
    );
  }

  return length;
}

export function beamLengthForBuilding(
  productCode: string,
  structureType: string,
  context: ProposalBomContext,
): number {
  return requireBomLength(context, productCode, structureType, "Beam");
}
