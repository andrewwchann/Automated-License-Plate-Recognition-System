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
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify(registryList), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(registryList), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(registryList.items[0]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );

    renderAt("/registry/records");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /registry records/i })).toBeInTheDocument();
    });

    expect(screen.getByText("2030-01-01")).toBeInTheDocument();
    expect(screen.getByText("night")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/search plate/i), { target: { value: "AAA" } });
    fireEvent.click(screen.getByRole("button", { name: /apply filters/i }));
    fireEvent.click(screen.getByRole("button", { name: /view details/i }));

    await waitFor(() => {
      expect(screen.getByText(/record details/i)).toBeInTheDocument();
      expect(screen.getAllByText(/aaa111/i).length).toBeGreaterThan(0);
    });
  });

  test("enforcement list shows retry state and detail panel", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "boom" }), { status: 500, headers: { "Content-Type": "application/json" } }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(enforcementList), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(enforcementList.items[0]), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );

    renderAt("/enforcement/records");

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /retry loading records/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /retry loading records/i }));

    await waitFor(() => {
      expect(screen.getByText(/zzz999/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /view details/i }));
    await waitFor(() => {
      expect(screen.getByText(/review_pending/i)).toBeInTheDocument();
    });
  });
});
