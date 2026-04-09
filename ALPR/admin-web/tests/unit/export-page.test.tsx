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

  test("shows queued notice, retries polling, and surfaces download failure", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            exports: [
              {
                id: "exp-q",
                exportType: "EVENTS",
                format: "CSV",
                status: "QUEUED",
                createdAt: "2026-03-20T00:00:00Z",
                readyAt: null,
                expiresAt: null,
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
            id: "exp-q",
            exportType: "EVENTS",
            format: "CSV",
            status: "QUEUED",
            createdAt: "2026-03-20T00:00:00Z",
            readyAt: null,
            expiresAt: null,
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
                id: "exp-q",
                exportType: "EVENTS",
                format: "CSV",
                status: "READY",
                createdAt: "2026-03-20T00:00:00Z",
                readyAt: "2026-03-20T00:00:20Z",
                expiresAt: "2026-03-21T00:00:00Z",
                failureReason: null,
                datasetLayout: "SINGLE_DATASET",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "download unavailable" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }),
      );

    renderAt("/exports");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /exports/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /create export/i }));
    await waitFor(() => {
      expect(screen.getByText(/export queued/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /download/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/download unavailable/i);
    });
  });

  test("shows initial export list load failure", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: "load failed" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }),
    );

    renderAt("/exports");
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/load failed/i);
    });
  });

  test("polls queued jobs until next refresh interval", async () => {
    vi.spyOn(globalThis, "setInterval").mockImplementation((callback: TimerHandler) => {
      if (typeof callback === "function") {
        callback();
      }
      return 1 as unknown as ReturnType<typeof setInterval>;
    });
    vi.spyOn(globalThis, "clearInterval").mockImplementation(() => {});
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            exports: [
              {
                id: "exp-q",
                exportType: "EVENTS",
                format: "CSV",
                status: "QUEUED",
                createdAt: "2026-03-20T00:00:00Z",
                readyAt: null,
                expiresAt: null,
                failureReason: null,
                datasetLayout: "SINGLE_DATASET",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ exports: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );

    renderAt("/exports");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /exports/i })).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });
  });

  test("includes search filter in create-export request payload", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ exports: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "exp-search",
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
        new Response(JSON.stringify({ exports: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      );

    renderAt("/exports");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /exports/i })).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/search filter/i), { target: { value: "ABC123" } });
    fireEvent.click(screen.getByRole("button", { name: /create export/i }));

    await waitFor(() => {
      expect(screen.getByText(/export request created/i)).toBeInTheDocument();
    });

    const createCall = fetchMock.mock.calls.find((call) => {
      const target = call[0];
      const targetUrl = typeof target === "string" ? target : target instanceof URL ? target.toString() : target.url;
      return targetUrl.includes("/exports") && call[1]?.method === "POST";
    });
    expect(createCall).toBeDefined();
    expect(String(createCall?.[1]?.body)).toContain("\"search\":\"ABC123\"");
  });
});
