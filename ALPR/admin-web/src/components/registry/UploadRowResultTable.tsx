import { formatNormalizationChange } from "../../lib/plateFormatting";
import type { RegistryUploadRowResult } from "../../services/apiClient";

interface UploadRowResultTableProps {
  rows: RegistryUploadRowResult[];
}

export function UploadRowResultTable({ rows }: UploadRowResultTableProps) {
  return (
    <table className="registry-table">
      <thead>
        <tr>
          <th>Row</th>
          <th>Status</th>
          <th>Raw Plate</th>
          <th>Stored Plate</th>
          <th>Normalization</th>
          <th>Permit</th>
          <th>Expiry</th>
          <th>Zone</th>
          <th>Notes</th>
          <th>Reason</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.rowReference}>
            <td>{row.rowReference}</td>
            <td>{row.status}</td>
            <td>{row.rawPlate || "-"}</td>
            <td>{row.normalizedPlate ?? "-"}</td>
            <td>{formatNormalizationChange(row)}</td>
            <td>{row.permitType ?? "-"}</td>
            <td>{row.expiryDate ?? "-"}</td>
            <td>{row.zone ?? "-"}</td>
            <td>{row.notes ?? "-"}</td>
            <td>{row.rejectionReason ?? "-"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
