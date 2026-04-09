import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { AppRoutes } from "../../src/routes";

function resolveUrl(input: RequestInfo | URL): URL {
  if (typeof input === "string") {
    return new URL(input, "http://localhost");
  }
  if (input instanceof URL) {
    return input;
  }
  return new URL(input.url, "http://localhost");
}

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

describe("jurisdiction format rules page", () => {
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

  test("allows saving with no patterns", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = resolveUrl(input);
      if (url.pathname === "/jurisdictions") {
        return new Response(
          JSON.stringify({
            items: [
              {
                id: "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
                code: "NORTH",
                name: "North Campus Parking Authority",
                status: "ACTIVE",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.pathname.includes("/format-rules") && (init?.method === "PUT" || init?.method === "put")) {
        return new Response(
          JSON.stringify({
            id: "fmt-2",
            minLength: 6,
            maxLength: 7,
            patterns: [],
            syncStatus: "PENDING_SYNC",
            version: 2,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.pathname.includes("/format-rules")) {
        return new Response(
          JSON.stringify({
            detail: "Format rule set not configured",
          }),
          { status: 404, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response("Not Found", { status: 404 });
    });

    renderAt("/jurisdictions/format-rules");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /jurisdiction format rules/i })).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByText(/no format rules configured yet/i)).toBeInTheDocument();
    });

    fireEvent.input(screen.getByLabelText(/minimum length/i), { target: { value: "6" } });
    fireEvent.input(screen.getByLabelText(/maximum length/i), { target: { value: "7" } });
    expect(screen.getByLabelText(/minimum length/i)).toHaveValue(6);
    expect(screen.getByLabelText(/maximum length/i)).toHaveValue(7);
    fireEvent.click(screen.getByRole("button", { name: /save format rules/i }));

    await waitFor(() => {
      expect(
        fetchMock.mock.calls.some(([, requestInit]) => requestInit?.method === "PUT" || requestInit?.method === "put"),
      ).toBe(true);
    });

    const putCall = fetchMock.mock.calls.find(([, init]) => init?.method === "PUT" || init?.method === "put");
    expect(putCall).toBeDefined();
    const putBody = putCall?.[1]?.body;
    expect(typeof putBody).toBe("string");
    expect(JSON.parse(putBody as string).patterns).toEqual([]);
  });

  test("renders pending sync status after successful save", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = resolveUrl(input);
      if (url.pathname === "/jurisdictions") {
        return new Response(
          JSON.stringify({
            items: [
              {
                id: "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
                code: "NORTH",
                name: "North Campus Parking Authority",
                status: "ACTIVE",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.pathname.includes("/format-rules") && (init?.method === "PUT" || init?.method === "put")) {
        return new Response(
          JSON.stringify({
            id: "fmt-2",
            minLength: 6,
            maxLength: 7,
            patterns: ["LLDDDD", "LLLDDDD"],
            syncStatus: "PENDING_SYNC",
            version: 2,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.pathname.includes("/format-rules")) {
        return new Response(
          JSON.stringify({
            id: "fmt-1",
            minLength: 6,
            maxLength: 7,
            patterns: ["LLDDDD"],
            syncStatus: "SYNCED",
            version: 1,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response("Not Found", { status: 404 });
    });

    renderAt("/jurisdictions/format-rules");

    await waitFor(() => {
      expect(screen.getByLabelText(/format pattern 1/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /add pattern/i }));
    fireEvent.change(screen.getByLabelText(/format pattern 2/i), { target: { value: "LLLDDDD" } });
    fireEvent.blur(screen.getByLabelText(/format pattern 2/i));
    fireEvent.click(screen.getByRole("button", { name: /save format rules/i }));

    await waitFor(() => {
      expect(screen.getByText(/sync status:/i)).toHaveTextContent(/PENDING_SYNC/);
    });
  });

  test("shows jurisdiction list failure", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: "boom" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }),
    );

    renderAt("/jurisdictions/format-rules");

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/unable to load jurisdictions/i);
    });
  });

  test("shows non-404 load error and save validation failure", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = resolveUrl(input);
      if (url.pathname === "/jurisdictions") {
        return new Response(
          JSON.stringify({
            items: [
              {
                id: "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
                code: "NORTH",
                name: "North Campus Parking Authority",
                status: "ACTIVE",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.pathname.includes("/format-rules")) {
        return new Response(JSON.stringify({ detail: "load failed" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ detail: "not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    });

    renderAt("/jurisdictions/format-rules");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /jurisdiction format rules/i })).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/load failed/i);
    });

    fireEvent.change(screen.getByLabelText(/minimum length/i), { target: { value: "" } });
    fireEvent.change(screen.getByLabelText(/minimum length/i), { target: { value: "1.5" } });
    fireEvent.change(screen.getByLabelText(/maximum length/i), { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: /save format rules/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/minimum and maximum length are required/i);
    });
  });

  test("shows 404 info message and save-api failure branch", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = resolveUrl(input);
      if (url.pathname === "/jurisdictions") {
        return new Response(
          JSON.stringify({
            items: [
              {
                id: "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
                code: "NORTH",
                name: "North Campus Parking Authority",
                status: "ACTIVE",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.pathname.includes("/format-rules") && (init?.method === "PUT" || init?.method === "put")) {
        return new Response(JSON.stringify({ detail: "save failed" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.pathname.includes("/format-rules")) {
        return new Response(JSON.stringify({ detail: "missing" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ detail: "not found" }), { status: 404 });
    });

    renderAt("/jurisdictions/format-rules");
    await waitFor(() => {
      expect(screen.getByText(/no format rules configured yet/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/minimum length/i), { target: { value: "6" } });
    fireEvent.change(screen.getByLabelText(/maximum length/i), { target: { value: "7" } });
    fireEvent.click(screen.getByRole("button", { name: /save format rules/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/save failed/i);
    });
  });
});
