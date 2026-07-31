import { US_STATE_NAMES, type UsStateCode } from "@/constants/us-states";

function getUsStateDisplayName(stateCode: string): string {
  return stateCode in US_STATE_NAMES
    ? US_STATE_NAMES[stateCode as UsStateCode]
    : stateCode;
}

export function getUsCitySelectPlaceholder(stateCode: string, cityCount: number): string {
  if (!stateCode) return "Select a state first";
  if (cityCount === 0) return "No cities available";
  return "Select a city";
}

export function getUsCitySelectHint(stateCode: string, cityCount: number): string {
  if (cityCount > 0) {
    const stateName = getUsStateDisplayName(stateCode);
    return `${cityCount} cities in ${stateName} (${stateCode})`;
  }
  return "Choose a US state to see its cities";
}

export function toUsCitySelectOptions(cities: string[]) {
  return cities.map((city) => ({ value: city, label: city }));
}
