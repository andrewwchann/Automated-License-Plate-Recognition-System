import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { AppRoutes } from "../../src/routes";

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

const enforcementList = {
  items: [
    {
      id: "enf-1",
      recordType: "POTENTIAL_VIOLATION",
      recognizedPlate: "ZZZ999",
      normalizedPlate: "ZZZ999",
      status: "REVIEW_PENDING",
      capturedAt: "2026-03-18T00:00:00Z",
      confidence: 0.91,
      location: "Lot B",
      evidenceMetadata: { camera: "east" },
      redactionApplied: false,
    },
  ],
  page: 1,
  pageSize: 25,
  total: 1,
};

describe("record review pages", () => {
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

  test("registry list supports filters and detail panel", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/sync?version=0")) {
        return new Response(
          JSON.stringify([
            {
              plate_string: "AAA111",
              permit_type: "staff",
              expiry_date: "2030-01-01T00:00:00.000Z",
              lot_zone: "A1",
              list_version: 1,
            },
          ]),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        );
      }
      if (url.endsWith("/registry") && init?.method === "PUT") {
        return new Response(JSON.stringify({ message: "Plate updated successfully", version: 5 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/update") && init?.method === "POST") {
        return new Response(JSON.stringify({ message: "Plates added successfully", version: 6 }), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/registry") && init?.method === "DELETE") {
        return new Response(JSON.stringify({ message: "Plate successfully deactivated", version: 7 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ detail: "not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    });

    renderAt("/registry/records");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /registry records/i })).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText("2030-01-01")).toBeInTheDocument();
    });

    const callsBeforeLocalChanges = fetchMock.mock.calls.length;
    fireEvent.change(screen.getByLabelText(/plate/i), { target: { value: "AAA" } });
    fireEvent.change(screen.getByLabelText(/permit/i), { target: { value: "staff" } });
    fireEvent.change(screen.getByLabelText(/zone/i), { target: { value: "A1" } });
    fireEvent.change(screen.getByLabelText(/page size/i), { target: { value: "100" } });
    fireEvent.change(screen.getByLabelText(/sort by/i), { target: { value: "expiryDate" } });

    expect(fetchMock.mock.calls.length).toBe(callsBeforeLocalChanges);

    const callsBeforeRefresh = fetchMock.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: /refresh data/i }));
    await waitFor(() => {
      expect(fetchMock.mock.calls.length).toBeGreaterThan(callsBeforeRefresh);
    });

    fireEvent.click(screen.getByRole("button", { name: /remove filters/i }));
    fireEvent.click(screen.getByRole("button", { name: /view details/i }));

    await waitFor(() => {
      expect(screen.getByText(/record details/i)).toBeInTheDocument();
      expect(screen.getAllByText(/aaa111/i).length).toBeGreaterThan(0);
    });

    fireEvent.click(screen.getByRole("button", { name: /edit plate/i }));
    fireEvent.change(screen.getByLabelText(/plate string/i), { target: { value: "BBB222" } });
    fireEvent.change(screen.getByLabelText(/new permit type/i), { target: { value: "visitor" } });
    fireEvent.change(screen.getByLabelText(/new lot zone/i), { target: { value: "B2" } });
    fireEvent.click(screen.getByRole("button", { name: /update plate/i }));

    await waitFor(() => {
      expect(screen.getByText(/plate updated from aaa111 to bbb222/i)).toBeInTheDocument();
    });

    const putCall = fetchMock.mock.calls.find((call) => {
      const target = call[0];
      const targetUrl = typeof target === "string" ? target : target instanceof URL ? target.toString() : target.url;
      return targetUrl.endsWith("/registry") && call[1]?.method === "PUT";
    });
    expect(putCall).toBeUndefined();

    const addCall = fetchMock.mock.calls.find((call) => {
      const target = call[0];
      const targetUrl = typeof target === "string" ? target : target instanceof URL ? target.toString() : target.url;
      return targetUrl.endsWith("/update") && call[1]?.method === "POST";
    });
    expect(addCall).toBeDefined();
    const addBody = JSON.parse(String(addCall?.[1]?.body));
    expect(addBody[0].plate_string).toBe("BBB222");

    const deleteCall = fetchMock.mock.calls.find((call) => {
      const target = call[0];
      const targetUrl = typeof target === "string" ? target : target instanceof URL ? target.toString() : target.url;
      return targetUrl.endsWith("/registry") && call[1]?.method === "DELETE";
    });
    expect(deleteCall).toBeDefined();
    const deleteBody = JSON.parse(String(deleteCall?.[1]?.body));
    expect(deleteBody.plate_string).toBe("AAA111");

    expect(fetchMock).toHaveBeenCalled();
  });

  test("enforcement list shows retry state and inline evidence panel", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "boom" }), { status: 500, headers: { "Content-Type": "application/json" } }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify([
          {
            violation_id: "enf-1",
            raw_ocr_text: "ZZZ999",
            confidence_score: 0.91,
            timestamp: "2026-03-18T00:00:00Z",
            s3_evidence_uri: "https://example.com/wide.jpg",
            s3_plate_uri: "https://example.com/plate.jpg",
            operator_id: "Device_Alpha",
          },
        ]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify([
          {
            violation_id: "enf-1",
            raw_ocr_text: "ZZZ999",
            confidence_score: 0.91,
            timestamp: "2026-03-18T00:00:00Z",
            s3_evidence_uri: "https://example.com/wide.jpg",
            s3_plate_uri: "https://example.com/plate.jpg",
            operator_id: "Device_Alpha",
          },
        ]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );

    renderAt("/enforcement/records");

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /retry loading evidence/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /retry loading evidence/i }));

    await waitFor(() => {
      expect(screen.getByText(/zzz999/i)).toBeInTheDocument();
    });

    const callsBeforeLocalChanges = fetchMock.mock.calls.length;
    fireEvent.change(screen.getByLabelText(/search plate or violation id/i), { target: { value: "ZZZ" } });
    fireEvent.change(screen.getByLabelText(/sort by/i), { target: { value: "plate" } });
    fireEvent.change(screen.getByLabelText(/direction/i), { target: { value: "ASC" } });
    expect(fetchMock.mock.calls.length).toBe(callsBeforeLocalChanges);

    const callsBeforeRefresh = fetchMock.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: /refresh data/i }));
    await waitFor(() => {
      expect(fetchMock.mock.calls.length).toBeGreaterThan(callsBeforeRefresh);
    });

    fireEvent.click(screen.getByRole("button", { name: /view evidence/i }));
    await waitFor(() => {
      expect(screen.getByText("enf-1")).toBeInTheDocument();
      expect(screen.getByRole("img", { name: /plate crop for zzz999/i })).toBeInTheDocument();
      expect(screen.getByRole("img", { name: /full evidence for zzz999/i })).toBeInTheDocument();
    });
  });

  test("registry list shows detail and delete failures plus in-place update validation", async () => {
    vi.spyOn(window, "confirm")
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(true);

    let syncCalls = 0;
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/sync?version=0")) {
        syncCalls += 1;
        if (syncCalls === 2) {
          return new Response(JSON.stringify({ detail: "detail load failed" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
        return new Response(
          JSON.stringify([
            {
              plate_string: "AAA111",
              permit_type: "staff",
              expiry_date: "2030-01-01T00:00:00.000Z",
              lot_zone: "A1",
              list_version: 1,
            },
          ]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.includes("/registry/records/AAA111") && init?.method === "GET") {
        return new Response(JSON.stringify({ detail: "not found" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/registry") && init?.method === "PUT") {
        return new Response(JSON.stringify({ message: "Plate updated successfully", version: 2 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/registry") && init?.method === "DELETE") {
        return new Response(JSON.stringify({ detail: "delete failed" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ detail: "not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    });

    renderAt("/registry/records");

    await waitFor(() => {
      expect(screen.getByText("AAA111")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /view details/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/failed to load registry records/i);
    });

    fireEvent.click(screen.getByRole("button", { name: /edit plate/i }));
    fireEvent.change(screen.getByLabelText(/new permit type/i), { target: { value: " " } });
    fireEvent.click(screen.getByRole("button", { name: /update plate/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/required/i);
    });

    fireEvent.change(screen.getByLabelText(/new permit type/i), { target: { value: "visitor" } });
    fireEvent.change(screen.getByLabelText(/new expiry date/i), { target: { value: "2030-02-01" } });
    fireEvent.change(screen.getByLabelText(/new lot zone/i), { target: { value: "B2" } });
    fireEvent.click(screen.getByRole("button", { name: /update plate/i }));
    await waitFor(() => {
      expect(screen.getByText(/plate updated successfully/i)).toBeInTheDocument();
    });

    const putCall = fetchMock.mock.calls.find((call) => {
      const target = call[0];
      const targetUrl = typeof target === "string" ? target : target instanceof URL ? target.toString() : target.url;
      return targetUrl.endsWith("/registry") && call[1]?.method === "PUT";
    });
    expect(putCall).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: /delete/i }));
    const deleteCallsBeforeConfirm = fetchMock.mock.calls.filter((call) => {
      const target = call[0];
      const targetUrl = typeof target === "string" ? target : target instanceof URL ? target.toString() : target.url;
      return targetUrl.endsWith("/registry") && call[1]?.method === "DELETE";
    }).length;
    expect(deleteCallsBeforeConfirm).toBe(0);

    fireEvent.click(screen.getByRole("button", { name: /delete/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/delete failed/i);
    });
  });

  test("enforcement list handles empty-state filters and alternate sort branches", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify([
          {
            violation_id: "enf-1",
            raw_ocr_text: "ZZZ999",
            confidence_score: 0.91,
            timestamp: "2026-03-18T00:00:00Z",
            s3_evidence_uri: "https://example.com/wide.jpg",
            s3_plate_uri: "https://example.com/plate.jpg",
            operator_id: "Device_Alpha",
          },
          {
            violation_id: "enf-2",
            raw_ocr_text: "AAA111",
            confidence_score: 0.65,
            timestamp: "2026-03-19T00:00:00Z",
            s3_evidence_uri: "https://example.com/wide2.jpg",
            s3_plate_uri: "https://example.com/plate2.jpg",
            operator_id: "Device_Beta",
          },
        ]),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    renderAt("/enforcement/records");

    await waitFor(() => {
      expect(screen.getByText(/zzz999/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/sort by/i), { target: { value: "confidence" } });
    fireEvent.change(screen.getByLabelText(/direction/i), { target: { value: "ASC" } });
    fireEvent.change(screen.getByLabelText(/sort by/i), { target: { value: "operator" } });
    fireEvent.change(screen.getByLabelText(/min confidence/i), { target: { value: "not-a-number" } });
    fireEvent.change(screen.getByLabelText(/search plate or violation id/i), { target: { value: "NO-MATCH" } });

    await waitFor(() => {
      expect(screen.getByText(/no evidence records match the current filters/i)).toBeInTheDocument();
    });
  });

  test("enforcement list covers null metadata fallbacks and operator/min-confidence filters", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify([
          {
            violation_id: "enf-1",
            raw_ocr_text: "ZZZ999",
            confidence_score: 0.91,
            timestamp: "2026-03-18T00:00:00Z",
            s3_evidence_uri: "https://example.com/wide.jpg",
            s3_plate_uri: "https://example.com/plate.jpg",
            operator_id: "Device_Alpha",
          },
          {
            violation_id: "enf-2",
            raw_ocr_text: "AAA111",
            confidence_score: 0.42,
            timestamp: "2026-03-17T00:00:00Z",
            s3_evidence_uri: null,
            s3_plate_uri: null,
            operator_id: null,
          },
        ]),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    renderAt("/enforcement/records");
    await waitFor(() => {
      expect(screen.getByText(/zzz999/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/operator/i), { target: { value: "Device_Alpha" } });
    fireEvent.change(screen.getByLabelText(/min confidence/i), { target: { value: "0.5" } });
    fireEvent.change(screen.getByLabelText(/sort by/i), { target: { value: "plate" } });
    fireEvent.change(screen.getByLabelText(/direction/i), { target: { value: "ASC" } });

    await waitFor(() => {
      expect(screen.queryByText("AAA111")).toBeNull();
      expect(screen.getByText("ZZZ999")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /remove filters/i }));
    fireEvent.click(screen.getAllByRole("button", { name: /view evidence/i })[1]);
    await waitFor(() => {
      expect(screen.getAllByText("-").length).toBeGreaterThan(0);
      expect(screen.getByRole("img", { name: /plate crop for aaa111/i })).toHaveAttribute("src", "");
      expect(screen.getByRole("img", { name: /full evidence for aaa111/i })).toHaveAttribute("src", "");
    });
  });

  test("registry list supports detail/edit toggles and refresh failure state", async () => {
    let syncCalls = 0;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/sync?version=0")) {
        syncCalls += 1;
        if (syncCalls >= 3) {
          return new Response(JSON.stringify({ detail: "sync failed" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
        return new Response(
          JSON.stringify([
            {
              plate_string: "AAA111",
              permit_type: "staff",
              expiry_date: "2030-01-01T00:00:00.000Z",
              lot_zone: "A1",
              list_version: 1,
            },
          ]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ detail: "not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    });

    renderAt("/registry/records");
    await waitFor(() => {
      expect(screen.getByText("AAA111")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /view details/i }));
    await waitFor(() => {
      expect(screen.getByText(/record details/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /hide details/i }));
    await waitFor(() => {
      expect(screen.queryByText(/record details/i)).toBeNull();
    });

    fireEvent.click(screen.getByRole("button", { name: /edit plate/i }));
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /update plate/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /hide edit/i }));
    await waitFor(() => {
      expect(screen.queryByRole("button", { name: /update plate/i })).toBeNull();
    });

    fireEvent.click(screen.getByRole("button", { name: /refresh data/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/failed to load registry records/i);
    });
  });

  test("registry update handles duplicate, add failure, deactivate failure, and put failure branches", async () => {
    let addCalls = 0;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/sync?version=0")) {
        return new Response(
          JSON.stringify([
            {
              plate_string: "AAA111",
              permit_type: "staff",
              expiry_date: "2030-01-01T00:00:00.000Z",
              lot_zone: "A1",
              list_version: 1,
            },
            {
              plate_string: "BBB222",
              permit_type: "staff",
              expiry_date: "2030-01-01T00:00:00.000Z",
              lot_zone: "A1",
              list_version: 1,
            },
          ]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.endsWith("/update") && init?.method === "POST") {
        addCalls += 1;
        if (addCalls === 1) {
          return new Response(JSON.stringify({ detail: "add failed" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
        return new Response(JSON.stringify({ message: "Plates added successfully", version: 4 }), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/registry") && init?.method === "DELETE") {
        return new Response(JSON.stringify({ detail: "delete old failed" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.endsWith("/registry") && init?.method === "PUT") {
        return new Response(JSON.stringify({ detail: "put failed" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ detail: "not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    });

    renderAt("/registry/records");
    await waitFor(() => {
      expect(screen.getByText("AAA111")).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByRole("button", { name: /edit plate/i })[0]);
    fireEvent.change(screen.getByLabelText(/plate string/i), { target: { value: "BBB222" } });
    fireEvent.change(screen.getByLabelText(/new permit type/i), { target: { value: "visitor" } });
    fireEvent.change(screen.getByLabelText(/new expiry date/i), { target: { value: "2030-02-01" } });
    fireEvent.change(screen.getByLabelText(/new lot zone/i), { target: { value: "B2" } });
    fireEvent.click(screen.getByRole("button", { name: /update plate/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/already exists/i);
    });

    fireEvent.change(screen.getByLabelText(/plate string/i), { target: { value: "CCC333" } });
    fireEvent.click(screen.getByRole("button", { name: /update plate/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/failed to add new plate string/i);
    });

    fireEvent.click(screen.getByRole("button", { name: /update plate/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/failed to delete old plate/i);
    });

    fireEvent.change(screen.getByLabelText(/plate string/i), { target: { value: "AAA111" } });
    fireEvent.click(screen.getByRole("button", { name: /update plate/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/put failed/i);
    });
  });

  test("registry list covers null value fallbacks, sort/filter branches, and delete clearing edit state", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/sync?version=0")) {
        return new Response(
          JSON.stringify([
            {
              plate_string: "ZZZ999",
              permit_type: null,
              expiry_date: null,
              lot_zone: null,
              list_version: 1,
            },
            {
              plate_string: "AAA111",
              permit_type: "staff",
              expiry_date: "2030-01-01T00:00:00.000Z",
              lot_zone: "A1",
              list_version: 1,
            },
          ]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.endsWith("/registry") && init?.method === "DELETE") {
        return new Response(JSON.stringify({ message: "Plate successfully deactivated", version: 7 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ detail: "not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    });

    renderAt("/registry/records");
    await waitFor(() => {
      expect(screen.getByText("ZZZ999")).toBeInTheDocument();
      expect(screen.getByText("AAA111")).toBeInTheDocument();
    });

    expect(screen.getAllByText("-").length).toBeGreaterThan(0);

    fireEvent.change(screen.getByLabelText(/permit/i), { target: { value: "staff" } });
    fireEvent.change(screen.getByLabelText(/zone/i), { target: { value: "A1" } });
    fireEvent.change(screen.getByLabelText(/sort by/i), { target: { value: "normalizedPlate" } });
    fireEvent.change(screen.getByLabelText(/direction/i), { target: { value: "DESC" } });

    await waitFor(() => {
      const rows = screen.getAllByRole("row");
      expect(rows.length).toBeGreaterThan(1);
    });

    fireEvent.click(screen.getByRole("button", { name: /remove filters/i }));
    fireEvent.click(screen.getAllByRole("button", { name: /edit plate/i })[0]);
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /update plate/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByRole("button", { name: /delete/i })[0]);
    await waitFor(() => {
      expect(screen.getByText(/plate zzz999 deleted/i)).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /update plate/i })).toBeNull();
    });
  });

  test("enforcement list covers operator sort path and hide-evidence toggle", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify([
          {
            violation_id: "enf-1",
            raw_ocr_text: "ZZZ999",
            confidence_score: 0.91,
            timestamp: "2026-03-18T00:00:00Z",
            s3_evidence_uri: "https://example.com/wide.jpg",
            s3_plate_uri: "https://example.com/plate.jpg",
            operator_id: "Device_Alpha",
          },
          {
            violation_id: "enf-2",
            raw_ocr_text: "AAA111",
            confidence_score: 0.40,
            timestamp: "2026-03-18T01:00:00Z",
            s3_evidence_uri: "https://example.com/wide2.jpg",
            s3_plate_uri: "https://example.com/plate2.jpg",
            operator_id: null,
          },
        ]),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    renderAt("/enforcement/records");
    await waitFor(() => {
      expect(screen.getByText(/zzz999/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/sort by/i), { target: { value: "operator" } });
    fireEvent.change(screen.getByLabelText(/direction/i), { target: { value: "ASC" } });
    fireEvent.click(screen.getAllByRole("button", { name: /view evidence/i })[0]);
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /hide evidence/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /hide evidence/i }));
    await waitFor(() => {
      expect(screen.queryByRole("button", { name: /hide evidence/i })).toBeNull();
    });
  });

  test("enforcement list executes plate and operator comparators with null operator fallbacks", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify([
          {
            violation_id: "enf-a",
            raw_ocr_text: "CCC333",
            confidence_score: 0.60,
            timestamp: "2026-03-18T00:00:00Z",
            s3_evidence_uri: "https://example.com/a.jpg",
            s3_plate_uri: "https://example.com/a-plate.jpg",
            operator_id: null,
          },
          {
            violation_id: "enf-b",
            raw_ocr_text: "AAA111",
            confidence_score: 0.70,
            timestamp: "2026-03-18T00:05:00Z",
            s3_evidence_uri: "https://example.com/b.jpg",
            s3_plate_uri: "https://example.com/b-plate.jpg",
            operator_id: null,
          },
          {
            violation_id: "enf-c",
            raw_ocr_text: "BBB222",
            confidence_score: 0.80,
            timestamp: "2026-03-18T00:10:00Z",
            s3_evidence_uri: "https://example.com/c.jpg",
            s3_plate_uri: "https://example.com/c-plate.jpg",
            operator_id: "Device_Charlie",
          },
        ]),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    renderAt("/enforcement/records");
    await waitFor(() => {
      expect(screen.getByText("CCC333")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/sort by/i), { target: { value: "plate" } });
    fireEvent.change(screen.getByLabelText(/sort by/i), { target: { value: "operator" } });
    fireEvent.change(screen.getByLabelText(/direction/i), { target: { value: "ASC" } });

    await waitFor(() => {
      expect(screen.getByText("AAA111")).toBeInTheDocument();
      expect(screen.getByText("BBB222")).toBeInTheDocument();
      expect(screen.getByText("CCC333")).toBeInTheDocument();
    });
  });

  test("registry list covers zone-filter null fallback, expiry sort null fallback, and detail null fallbacks", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/sync?version=0")) {
        return new Response(
          JSON.stringify([
            {
              plate_string: "ZZZ999",
              permit_type: null,
              expiry_date: null,
              lot_zone: null,
              list_version: 1,
            },
            {
              plate_string: "AAA111",
              permit_type: "staff",
              expiry_date: null,
              lot_zone: "A1",
              list_version: 1,
            },
            {
              plate_string: "BBB222",
              permit_type: "staff",
              expiry_date: null,
              lot_zone: null,
              list_version: 1,
            },
          ]),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.includes("/registry/records/ZZZ999") && init?.method === "GET") {
        return new Response(
          JSON.stringify({
            plate_string: "ZZZ999",
            permit_type: null,
            expiry_date: null,
            lot_zone: null,
            jurisdiction_id: "jur-1",
            list_version: 2,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ detail: "not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    });

    renderAt("/registry/records");
    await waitFor(() => {
      expect(screen.getByText("ZZZ999")).toBeInTheDocument();
      expect(screen.getByText("AAA111")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/zone/i), { target: { value: "A1" } });
    fireEvent.change(screen.getByLabelText(/zone/i), { target: { value: "" } });
    const zzzRow = screen.getByText("ZZZ999").closest("tr");
    expect(zzzRow).not.toBeNull();
    fireEvent.click(zzzRow!.querySelector("button")!);

    await waitFor(() => {
      expect(screen.getByText(/record details/i)).toBeInTheDocument();
      expect(screen.getAllByText("-").length).toBeGreaterThan(1);
    });
  });
});
