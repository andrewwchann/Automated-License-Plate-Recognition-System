import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { UploadRowResultTable } from "../../src/components/registry/UploadRowResultTable";

describe("registry review summary", () => {
  test("renders before-and-after normalization for changed accepted rows", () => {
    render(
      <UploadRowResultTable
        rows={[
          {
            rowReference: "ROW-1",
            status: "ACCEPTED",
            rawPlate: "ab-c 123",
            normalizedPlate: "ABC123",
            permitType: "staff",
            expiryDate: "2030-01-01",
            zone: "A1",
            notes: "normalized",
            rejectionReason: null,
            normalizationChanged: true,
            normalizedBefore: "ab-c 123",
            normalizedAfter: "ABC123",
          },
        ]}
      />,
    );

    expect(screen.getByText("ab-c 123 -> ABC123")).toBeInTheDocument();
  });

  test("renders rejection reasons for invalid rows", () => {
    render(
      <UploadRowResultTable
        rows={[
          {
            rowReference: "ROW-2",
            status: "REJECTED",
            rawPlate: "XYZ999",
            normalizedPlate: null,
            permitType: "visitor",
            expiryDate: "2030/01/01",
            zone: "B2",
            notes: "invalid expiry",
            rejectionReason: "Expiry date must use YYYY-MM-DD format",
            normalizationChanged: false,
            normalizedBefore: null,
            normalizedAfter: null,
          },
        ]}
      />,
    );

    expect(screen.getByText("Expiry date must use YYYY-MM-DD format")).toBeInTheDocument();
  });
});
