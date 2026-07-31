import {
  DEFAULT_BUILDING_CLEAR_HEIGHT_FT,
  DEFAULT_BUILDING_FINISH,
  DEFAULT_BUILDING_TRIM,
} from "@/constants/building-appearance-fields";
import { DEFAULT_QUOTE_FOOTING_TYPE } from "@/constants/footing-price-fields";

export type BuildingFormState = {
  productCode: string;
  structureType: string;
  parkingSpaces: number;
  solarOrNonSolar: string;
  solarPanelSelected: string;
  solarPanelWidthIn: number;
  solarPanelLengthIn: number;
  prevailingWage: boolean;
  footingType: string;
  spreadFootingDepth: number;
  finish: string;
  color: string | null;
  trim: string;
  angleDegrees: number | null;
  clearHeightFt: number;
};

export function createDefaultBuilding(
  overrides?: Partial<BuildingFormState>,
): BuildingFormState {
  return {
    productCode: "Carson",
    structureType: "T-span",
    parkingSpaces: 25,
    solarOrNonSolar: "Solar",
    solarPanelSelected: "Yes",
    solarPanelWidthIn: 52,
    solarPanelLengthIn: 36,
    prevailingWage: false,
    footingType: DEFAULT_QUOTE_FOOTING_TYPE,
    spreadFootingDepth: 5,
    finish: DEFAULT_BUILDING_FINISH,
    color: null,
    trim: DEFAULT_BUILDING_TRIM,
    angleDegrees: null,
    clearHeightFt: DEFAULT_BUILDING_CLEAR_HEIGHT_FT,
    ...overrides,
  };
}
