import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { AppRoutes } from "../../src/routes";
import { RegistryUploadReviewPage, mapAcceptedRowsToCloudPayload } from "../../src/pages/RegistryUploadReviewPage";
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

    expect(screen.getByText("ABC123")).toBeInTheDocument();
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

  test("shows validation and backend errors for legacy upload form", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify(jurisdictionsPayload), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "bad upload" }), {
          status: 422,
          headers: { "Content-Type": "application/json" },
        }),
      );

    renderAt("/registry/uploads");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /add plates to registry/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /upload for review/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/please choose a csv or xlsx file/i);
    });

    const fileInput = screen.getByLabelText(/registry file/i) as HTMLInputElement;
    const file = new File(["plate\nXYZ123\n"], "plates.csv", { type: "text/csv" });
    Object.defineProperty(fileInput, "files", { value: [file] });
    fireEvent.change(fileInput);
    fireEvent.click(screen.getByRole("button", { name: /upload for review/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/bad upload/i);
    });
  });

  test("handles failed jurisdiction preload and single-plate add validation/failure", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "failed" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "Record not found" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "add failed" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }),
      );

    renderAt("/registry/uploads");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /add plates to registry/i })).toBeInTheDocument();
    });

    expect(screen.getByLabelText(/jurisdiction/i)).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: /add plate/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/all single-plate fields are required/i);
    });

    fireEvent.change(screen.getByLabelText(/plate string/i), { target: { value: "NEW777" } });
    fireEvent.change(screen.getByLabelText(/permit type/i), { target: { value: "Staff" } });
    fireEvent.change(screen.getByLabelText(/expiry date/i), { target: { value: "2030-01-01" } });
    fireEvent.change(screen.getByLabelText(/lot zone/i), { target: { value: "Lot A" } });
    fireEvent.click(screen.getByRole("button", { name: /add plate/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/add failed/i);
    });
  });

  test("requires an active jurisdiction for legacy upload when none are available", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          items: [
            {
              id: "inactive-1",
              code: "OLD",
              name: "Old Jurisdiction",
              status: "INACTIVE",
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    renderAt("/registry/uploads");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /add plates to registry/i })).toBeInTheDocument();
    });

    const fileInput = screen.getByLabelText(/registry file/i) as HTMLInputElement;
    fireEvent.change(fileInput, { target: { files: undefined } });
    const file = new File(["plate\nXYZ123\n"], "plates.csv", { type: "text/csv" });
    Object.defineProperty(fileInput, "files", { value: [file] });
    fireEvent.change(fileInput);
    fireEvent.click(screen.getByRole("button", { name: /upload for review/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/select a jurisdiction before uploading/i);
    });
  });

  test("single add success resets form fields and shows notice", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/jurisdictions")) {
        return new Response(JSON.stringify(jurisdictionsPayload), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.includes("/registry/records/new777") && init?.method === "GET") {
        return new Response(JSON.stringify({ detail: "Record not found" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/update") && init?.method === "POST") {
        return new Response(JSON.stringify({ message: "Plates added successfully", version: 3 }), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ detail: "not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    });

    renderAt("/registry/uploads");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /add plates to registry/i })).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/plate string/i), { target: { value: "new777" } });
    fireEvent.change(screen.getByLabelText(/permit type/i), { target: { value: "Staff" } });
    fireEvent.change(screen.getByLabelText(/expiry date/i), { target: { value: "2030-01-01" } });
    fireEvent.change(screen.getByLabelText(/lot zone/i), { target: { value: "Lot A" } });
    fireEvent.click(screen.getByRole("button", { name: /add plate/i }));

    await waitFor(() => {
      expect(screen.getByText(/plates added successfully/i)).toBeInTheDocument();
    });
    expect(screen.getByLabelText(/plate string/i)).toHaveValue("");
    expect(screen.getByLabelText(/permit type/i)).toHaveValue("");
    expect(screen.getByLabelText(/lot zone/i)).toHaveValue("");

    const updateCall = fetchMock.mock.calls.find((call) => {
      const target = call[0];
      const targetUrl = typeof target === "string" ? target : target instanceof URL ? target.toString() : target.url;
      return targetUrl.endsWith("/update") && call[1]?.method === "POST";
    });
    expect(updateCall).toBeDefined();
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

  test("review rows fallback-sort non-numeric row references", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ...reviewPayload,
          rowResults: [
            { ...reviewPayload.rowResults[0], rowReference: "ROW-Z" },
            { ...reviewPayload.rowResults[0], rowReference: "ROW-A" },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    renderAt("/registry/uploads/upload-123/review");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /review upload/i })).toBeInTheDocument();
    });

    const rowCells = screen.getAllByRole("cell", { name: /ROW-/i });
    expect(rowCells.map((cell) => cell.textContent)).toEqual(["ROW-A", "ROW-Z"]);
  });

  test("review page shows load error when upload cannot be loaded", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: "missing" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      }),
    );

    renderAt("/registry/uploads/upload-404/review");

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/could not load upload review state/i);
    });
  });

  test("cancel upload failure is shown inline", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify(reviewPayload), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "cancel failed" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }),
      );

    renderAt("/registry/uploads/upload-123/review");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /review upload/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /cancel upload/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/cancel failed/i);
    });
  });

  test("cancel upload success navigates back with notice", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify(reviewPayload), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ message: "Upload cancelled" }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(jurisdictionsPayload), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );

    renderAt("/registry/uploads/upload-123/review");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /review upload/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /cancel upload/i }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /add plates to registry/i })).toBeInTheDocument();
      expect(screen.getByText(/upload cancelled/i)).toBeInTheDocument();
    });
  });

  test("commit continues with network error and shows fallback cloud notice", async () => {
    const replaceReviewPayload = {
      ...reviewPayload,
      mode: "REPLACE" as const,
      rowResults: [
        reviewPayload.rowResults[0],
        {
          ...reviewPayload.rowResults[0],
          rowReference: "ROW-3",
          normalizedPlate: "DEF456",
          rawPlate: "DEF456",
          permitType: null,
        },
      ],
    };

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/registry/uploads/upload-123") && !url.includes("/commit")) {
        return new Response(JSON.stringify(replaceReviewPayload), {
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
        return new Response(JSON.stringify([]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/update")) {
        throw new Error("network down");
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
      expect(screen.getByRole("heading", { name: /registry records/i })).toBeInTheDocument();
      expect(screen.getByText(/local commit succeeded, but cloud update failed due to a network error/i)).toBeInTheDocument();
      expect(screen.getByText(/accepted row\(s\) were skipped/i)).toBeInTheDocument();
      expect(screen.getByText(/replace mode was applied locally/i)).toBeInTheDocument();
    });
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

  test("commit uses generic failure message for non-unknown failure status", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify(reviewPayload), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "commit failed" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }),
      );

    renderAt("/registry/uploads/upload-123/review");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /review upload/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /commit accepted rows/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/commit failed/i);
    });
  });

  test("commit falls back to generic success message when backend omits message", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/registry/uploads/upload-123") && !url.includes("/commit")) {
        return new Response(JSON.stringify(reviewPayload), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.includes("/registry/uploads/upload-123/commit")) {
        return new Response(JSON.stringify({}), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.includes("/sync?version=0")) {
        return new Response(JSON.stringify([]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/update") && init?.method === "POST") {
        return new Response(JSON.stringify({ message: "Plates added successfully", version: 5 }), {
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
          { status: 200, headers: { "Content-Type": "application/json" } },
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
      expect(screen.getByRole("heading", { name: /registry records/i })).toBeInTheDocument();
      expect(screen.getByText(/commit completed/i)).toBeInTheDocument();
    });
  });

  test("commit reports no-cloud-rows and duplicate-collapsed notices", async () => {
    const duplicateOnlyReview = {
      ...reviewPayload,
      rowResults: [
        { ...reviewPayload.rowResults[0], rowReference: "ROW-1", normalizedPlate: "ABC123", permitType: "staff" },
        { ...reviewPayload.rowResults[0], rowReference: "ROW-2", normalizedPlate: "ABC123", permitType: "staff" },
      ],
    };

    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/registry/uploads/upload-123") && !url.includes("/commit")) {
        return new Response(JSON.stringify(duplicateOnlyReview), {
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
      if (url.includes("/registry/records?")) {
        return new Response(
          JSON.stringify({
            items: [],
            page: 1,
            pageSize: 25,
            total: 0,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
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
      expect(screen.getByRole("heading", { name: /registry records/i })).toBeInTheDocument();
      expect(screen.getByText(/no new cloud rows were sent/i)).toBeInTheDocument();
      expect(screen.getByText(/duplicate accepted row\(s\) were collapsed/i)).toBeInTheDocument();
      expect(screen.getByText(/already existed and were not re-added/i)).toBeInTheDocument();
    });
  });

  test("commit handles cloud add failure and uses default success message", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/registry/uploads/upload-123") && !url.includes("/commit")) {
        return new Response(JSON.stringify(reviewPayload), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.includes("/registry/uploads/upload-123/commit")) {
        return new Response(JSON.stringify({}), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.includes("/sync?version=0")) {
        return new Response(JSON.stringify([]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/update") && init?.method === "POST") {
        return new Response(JSON.stringify({ detail: "cloud add failed" }), {
          status: 500,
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
          { status: 200, headers: { "Content-Type": "application/json" } },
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
      expect(screen.getByRole("heading", { name: /registry records/i })).toBeInTheDocument();
      expect(screen.getByText(/commit completed/i)).toBeInTheDocument();
      expect(screen.getByText(/local commit succeeded, but cloud update failed: cloud add failed/i)).toBeInTheDocument();
    });
  });

  test("cancel success uses default message when backend omits one", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify(reviewPayload), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({}), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(jurisdictionsPayload), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );

    renderAt("/registry/uploads/upload-123/review");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /review upload/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /cancel upload/i }));
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /add plates to registry/i })).toBeInTheDocument();
      expect(screen.getByText(/upload cancelled/i)).toBeInTheDocument();
    });
  });

  test("review page shows missing upload id message when rendered without route param", async () => {
    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <RegistryUploadReviewPage />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/upload id is missing/i);
    });
  });
});
