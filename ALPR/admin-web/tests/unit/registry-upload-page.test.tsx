import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { AppRoutes } from "../../src/routes";
import { mapAcceptedRowsToCloudPayload } from "../../src/pages/RegistryUploadReviewPage";
import type { RegistryUploadRowResult } from "../../src/services/apiClient";

const jurisdictionsPayload = {
  items: [
    {
      id: "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
      code: "NORTH",
      name: "North Campus Parking Authority",
      status: "ACTIVE",
    },
  ],
};

const reviewPayload = {
  id: "upload-123",
  jurisdictionId: "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
  mode: "MERGE",
  status: "REVIEW_READY",
  totalRows: 2,
  acceptedRows: 1,
  rejectedRows: 1,
  duplicateResolution: "In-memory dedupe",
  rowResults: [
    {
      rowReference: "ROW-1",
      status: "ACCEPTED",
      rawPlate: "ABC 123",
      normalizedPlate: "ABC123",
      permitType: "staff",
      expiryDate: "2030-01-01",
      zone: "A1",
      notes: "night shift",
      rejectionReason: null,
      normalizationChanged: true,
      normalizedBefore: "ABC 123",
      normalizedAfter: "ABC123",
    },
    {
      rowReference: "ROW-2",
      status: "REJECTED",
      rawPlate: "",
      normalizedPlate: null,
      permitType: "visitor",
      expiryDate: "2030-01-02",
      zone: "A2",
      notes: "missing plate",
      rejectionReason: "Plate value is required",
      normalizationChanged: false,
      normalizedBefore: null,
      normalizedAfter: null,
    },
  ],
};

const unsortedReviewPayload = {
  ...reviewPayload,
  rowResults: [
    { ...reviewPayload.rowResults[0], rowReference: "ROW-10", rawPlate: "TEN100" },
    { ...reviewPayload.rowResults[1], rowReference: "ROW-2", rawPlate: "TWO200" },
    { ...reviewPayload.rowResults[0], rowReference: "ROW-1", rawPlate: "ONE300" },
  ],
};

function renderAt(path: string) {
  const queryClient = new QueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("registry upload pages", () => {
  beforeEach(() => {
    localStorage.setItem(
      "alpr_admin_auth",
      JSON.stringify({ role: "ADMIN", sessionStatus: "ACTIVE", redirectTo: "/admin" }),
    );
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  test("upload form submits and navigates to review page", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify(jurisdictionsPayload), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(reviewPayload), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(reviewPayload), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );

    renderAt("/registry/uploads");

    await waitFor(() => {
      expect(screen.getByLabelText(/jurisdiction/i)).toBeInTheDocument();
    });

    const fileInput = screen.getByLabelText(/registry file/i) as HTMLInputElement;
    const file = new File(["plate\nABC123\n"], "plates.csv", { type: "text/csv" });
    Object.defineProperty(fileInput, "files", { value: [file] });
    fireEvent.change(fileInput);

    fireEvent.click(screen.getByRole("button", { name: /upload for review/i }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /review upload/i })).toBeInTheDocument();
    });

    expect(screen.getByText("night shift")).toBeInTheDocument();
    expect(screen.getByText("2030-01-01")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalled();
    expect(screen.queryByLabelText(/update mode/i)).not.toBeInTheDocument();
  });

  test("review page shows unknown-status messaging on failed commit", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify(reviewPayload), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            decision: "COMMIT_ACCEPTED_ROWS",
            status: "UNKNOWN",
            registryVersionId: null,
            message: "Upload is in UNKNOWN status and requires manual recovery",
          }),
          {
            status: 409,
            headers: { "Content-Type": "application/json" },
          },
        ),
      );

    renderAt("/registry/uploads/upload-123/review");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /review upload/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /commit accepted rows/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/unknown status/i);
    });
  });

  test("single add blocks duplicate plate from current registry snapshot", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify(jurisdictionsPayload), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              plate_string: "DUP123",
              permit_type: "Staff",
              expiry_date: "2030-01-01T00:00:00.000Z",
              lot_zone: "Lot A",
              list_version: 1,
            },
          ]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );

    renderAt("/registry/uploads");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /add plates to registry/i })).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/plate string/i), { target: { value: "DUP123" } });
    fireEvent.change(screen.getByLabelText(/permit type/i), { target: { value: "Staff" } });
    fireEvent.change(screen.getByLabelText(/expiry date/i), { target: { value: "2030-01-01" } });
    fireEvent.change(screen.getByLabelText(/lot zone/i), { target: { value: "Lot A" } });
    fireEvent.click(screen.getByRole("button", { name: /add plate/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/already exists/i);
    });

    const updateCalls = fetchMock.mock.calls.filter((call) => {
      const target = call[0];
      const targetUrl = typeof target === "string" ? target : target instanceof URL ? target.toString() : target.url;
      return targetUrl.endsWith("/update") && call[1]?.method === "POST";
    });
    expect(updateCalls).toHaveLength(0);
  });

  test("commit skips cloud duplicates from currently stored registry", async () => {
    const cloudAwareReviewPayload = {
      ...reviewPayload,
      acceptedRows: 2,
      totalRows: 2,
      rejectedRows: 0,
      rowResults: [
        reviewPayload.rowResults[0],
        {
          ...reviewPayload.rowResults[0],
          rowReference: "ROW-3",
          rawPlate: "DEF456",
          normalizedPlate: "DEF456",
        },
      ],
    };

    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/registry/uploads/upload-123") && !url.includes("/commit")) {
        return new Response(JSON.stringify(cloudAwareReviewPayload), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.includes("/registry/uploads/upload-123/commit")) {
        return new Response(JSON.stringify({ message: "Commit completed" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.includes("/sync?version=0")) {
        return new Response(
          JSON.stringify([
            {
              plate_string: "ABC123",
              permit_type: "Staff",
              expiry_date: "2030-01-01T00:00:00.000Z",
              lot_zone: "Lot A",
              list_version: 1,
            },
          ]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.endsWith("/update") && init?.method === "POST") {
        return new Response(JSON.stringify({ message: "Plates added successfully", version: 4 }), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.includes("/registry/records?")) {
        return new Response(
          JSON.stringify({
            items: [],
            page: 1,
            pageSize: 25,
            total: 0,
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        );
      }
      if (url.includes("/registry/records/filter-options")) {
        return new Response(JSON.stringify({ permitTypes: [], zones: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ detail: "not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    });

    renderAt("/registry/uploads/upload-123/review");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /review upload/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /commit accepted rows/i }));

    await waitFor(() => {
      const updateCall = fetchMock.mock.calls.find((call) => {
        const target = call[0];
        const targetUrl = typeof target === "string" ? target : target instanceof URL ? target.toString() : target.url;
        return targetUrl.endsWith("/update") && call[1]?.method === "POST";
      });
      expect(updateCall).toBeDefined();
      const body = JSON.parse(String(updateCall?.[1]?.body));
      expect(body).toHaveLength(1);
      expect(body[0].plate_string).toBe("DEF456");
    });
  });

  test("review rows are sorted by numeric row reference", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify(unsortedReviewPayload), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    renderAt("/registry/uploads/upload-123/review");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /review upload/i })).toBeInTheDocument();
    });

    const rowCells = screen.getAllByRole("cell", { name: /ROW-/i });
    expect(rowCells.map((cell) => cell.textContent)).toEqual(["ROW-1", "ROW-2", "ROW-10"]);
  });

  test("cloud payload mapping collapses duplicate accepted plates", () => {
    const rows: RegistryUploadRowResult[] = [
      {
        rowReference: "ROW-1",
        status: "ACCEPTED",
        rawPlate: "abc 123",
        normalizedPlate: "ABC123",
        permitType: "Staff",
        expiryDate: "2027-01-01",
        zone: "Lot A",
        notes: null,
        rejectionReason: null,
        normalizationChanged: true,
        normalizedBefore: "abc 123",
        normalizedAfter: "ABC123",
      },
      {
        rowReference: "ROW-2",
        status: "ACCEPTED",
        rawPlate: "abc123",
        normalizedPlate: "ABC123",
        permitType: "Visitor",
        expiryDate: "2027-02-01",
        zone: "Lot B",
        notes: null,
        rejectionReason: null,
        normalizationChanged: false,
        normalizedBefore: null,
        normalizedAfter: null,
      },
      {
        rowReference: "ROW-3",
        status: "ACCEPTED",
        rawPlate: "missing zone",
        normalizedPlate: "MISS001",
        permitType: "Staff",
        expiryDate: "2027-03-01",
        zone: null,
        notes: null,
        rejectionReason: null,
        normalizationChanged: false,
        normalizedBefore: null,
        normalizedAfter: null,
      },
      {
        rowReference: "ROW-4",
        status: "REJECTED",
        rawPlate: "reject",
        normalizedPlate: null,
        permitType: null,
        expiryDate: null,
        zone: null,
        notes: null,
        rejectionReason: "invalid",
        normalizationChanged: false,
        normalizedBefore: null,
        normalizedAfter: null,
      },
    ];

    const mapped = mapAcceptedRowsToCloudPayload(rows);

    expect(mapped.payload).toEqual([
      {
        plate_string: "ABC123",
        permit_type: "Visitor",
        expiry_date: "2027-02-01",
        lot_zone: "Lot B",
      },
    ]);
    expect(mapped.duplicateCount).toBe(1);
    expect(mapped.skippedCount).toBe(1);
  });
});
