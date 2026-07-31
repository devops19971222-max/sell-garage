export type EquipmentFleetSettingRecord = {
  id: string;
  product: string;
  minUnits: number;
  maxUnits: number;
  workingHoursPerDay: number;
  hoursPerHolePerColumn: number | null;
};
