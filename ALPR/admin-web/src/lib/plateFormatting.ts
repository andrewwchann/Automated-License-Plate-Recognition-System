import type { RegistryUploadRowResult } from "../services/apiClient";

export function formatNormalizationChange(row: RegistryUploadRowResult): string {
  if (!row.normalizationChanged) {
    return "-";
  }
  if (row.normalizedBefore && row.normalizedAfter) {
    return `${row.normalizedBefore} -> ${row.normalizedAfter}`;
  }
  return row.normalizedPlate ?? "-";
}
