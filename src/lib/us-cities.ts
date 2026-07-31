import usCitiesByState from "@/data/us-cities-by-state.json";
import type { UsStateCode } from "@/constants/us-states";

export function getUsCitiesForState(stateCode: string): string[] {
  return usCitiesByState[stateCode as UsStateCode] ?? [];
}

export function isUsCityInState(stateCode: string, city: string) {
  return getUsCitiesForState(stateCode).includes(city);
}

export function normalizeCityForState(stateCode: string, city: string) {
  return isUsCityInState(stateCode, city) ? city : "";
}
