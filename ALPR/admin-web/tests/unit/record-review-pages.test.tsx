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

const registryList = {
  items: [
    {
      id: "reg-1",
      jurisdictionId: "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
      normalizedPlate: "AAA111",
      permitType: "staff",
      expiryDate: "2030-01-01",
      zone: "A1",
      notes: "night",
      updatedAt: "2026-03-18T00:00:00Z",
    },
  ],
  page: 1,
  pageSize: 25,
  total: 1,
};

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
      if (url.includes("/registry/records/filter-options")) {
        return new Response(
          JSON.stringify({ permitTypes: ["staff", "visitor"], zones: ["A1", "B2"] }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        );
      }
      if (url.includes("/registry/records/reg-1")) {
        return new Response(JSON.stringify(registryList.items[0]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.includes("/registry/records?")) {
        return new Response(JSON.stringify(registryList), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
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
      expect(screen.getByText("night")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/plate/i), { target: { value: "AAA" } });
    fireEvent.change(screen.getByLabelText(/permit/i), { target: { value: "staff" } });
    fireEvent.change(screen.getByLabelText(/zone/i), { target: { value: "A1" } });
    fireEvent.change(screen.getByLabelText(/page size/i), { target: { value: "100" } });
    fireEvent.change(screen.getByLabelText(/sort by/i), { target: { value: "expiryDate" } });

    await waitFor(() => {
      const urls = fetchMock.mock.calls.map(([input]) =>
        typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url,
      );
      expect(urls.some((url) => url.includes("pageSize=100"))).toBe(true);
    });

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

    const callsBeforeRefresh = fetchMock.mock.calls.length;
    fireEvent.click(screen.getByRole("button", { name: /refresh data/i }));
    await waitFor(() => {
      expect(fetchMock.mock.calls.length).toBeGreaterThan(callsBeforeRefresh);
    });

    fireEvent.click(screen.getByRole("button", { name: /view evidence/i }));
    await waitFor(() => {
      expect(screen.getByText("enf-1")).toBeInTheDocument();
      expect(screen.getByRole("img", { name: /plate crop for zzz999/i })).toBeInTheDocument();
      expect(screen.getByRole("img", { name: /wide evidence for zzz999/i })).toBeInTheDocument();
    });
  });
});
