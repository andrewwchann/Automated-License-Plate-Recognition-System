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

describe("exports page", () => {
  beforeEach(() => {
    localStorage.setItem(
      "alpr_admin_auth",
      JSON.stringify({ role: "ADMIN", sessionStatus: "ACTIVE", redirectTo: "/admin" }),
    );
    vi.spyOn(window, "open").mockImplementation(() => null);
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  test("creates export and downloads ready file", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ exports: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "exp-1",
            exportType: "EVENTS",
            format: "CSV",
            status: "READY",
            createdAt: "2026-03-20T00:00:00Z",
            readyAt: "2026-03-20T00:00:01Z",
            expiresAt: "2026-03-21T00:00:01Z",
            failureReason: null,
            datasetLayout: "SINGLE_DATASET",
          }),
          { status: 202, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            exports: [
              {
                id: "exp-1",
                exportType: "EVENTS",
                format: "CSV",
                status: "READY",
                createdAt: "2026-03-20T00:00:00Z",
                readyAt: "2026-03-20T00:00:01Z",
                expiresAt: "2026-03-21T00:00:01Z",
                failureReason: null,
                datasetLayout: "SINGLE_DATASET",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            downloadUrl: "http://localhost:8000/exports/exp-1/content?token=abc",
            expiresAt: "2026-03-21T00:00:01Z",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );

    renderAt("/exports");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /exports/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /create export/i }));

    await waitFor(() => {
      expect(screen.getByText(/export request created/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /download/i }));

    await waitFor(() => {
      expect(window.open).toHaveBeenCalled();
    });
  });

  test("shows retry-style validation message for empty export without confirmation", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ exports: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "No records match the selected filters." }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }),
      );

    renderAt("/exports");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /exports/i })).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/status filter/i), { target: { value: "DOES_NOT_EXIST" } });
    fireEvent.click(screen.getByRole("button", { name: /create export/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/no records match/i);
    });
  });
});
