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

describe("audit history pages", () => {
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

  test("audit log page supports filters, detail summaries, and invalid-date validation", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;

      if (url.includes("/audit-logs/audit-1")) {
        return new Response(
          JSON.stringify({
            id: "audit-1",
            actor: { id: "user-1", email: "admin@alpr.local", displayName: "Admin" },
            actionType: "USER_ROLE_CHANGED",
            targetType: "USER",
            targetId: "user-2",
            summary: "User role changed",
            before: { role: "OPERATOR" },
            after: { role: "ADMIN" },
            changeSummary: [{ field: "role", before: "OPERATOR", after: "ADMIN" }],
            redactionApplied: false,
            redactionNote: null,
            createdAt: "2026-03-18T01:00:00Z",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      if (url.includes("/audit-logs?")) {
        return new Response(
          JSON.stringify({
            items: [
              {
                id: "audit-1",
                actor: { id: "user-1", email: "admin@alpr.local", displayName: "Admin" },
                actionType: "USER_ROLE_CHANGED",
                targetType: "USER",
                targetId: "user-2",
                summary: "User role changed",
                before: null,
                after: null,
                changeSummary: null,
                redactionApplied: false,
                redactionNote: null,
                createdAt: "2026-03-18T01:00:00Z",
              },
            ],
            page: 1,
            pageSize: 50,
            total: 1,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      return new Response(JSON.stringify({ detail: "not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    });

    renderAt("/audit/logs");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /audit logs/i })).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/action type/i), { target: { value: "user_role_changed" } });
    fireEvent.change(screen.getByLabelText(/from date/i), { target: { value: "2026-03-20" } });
    fireEvent.change(screen.getByLabelText(/to date/i), { target: { value: "2026-03-18" } });

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/start date must be on or before end date/i);
    });

    fireEvent.change(screen.getByLabelText(/from date/i), { target: { value: "2026-03-18" } });
    await waitFor(() => {
      expect(screen.getByText(/user role changed/i)).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /view details/i }));

    await waitFor(() => {
      expect(screen.getByText(/audit entry details/i)).toBeInTheDocument();
      expect(screen.getByText(/change summary/i)).toBeInTheDocument();
    });

    expect(fetchMock).toHaveBeenCalled();
  });

  test("registry version page handles backend failure and retry", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ items: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "Failed to load registry versions" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            items: [
              {
                id: "ver-1",
                jurisdictionId: "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
                createdAt: "2026-03-18T01:00:00Z",
                initiatedBy: { id: null, email: "admin@alpr.local", displayName: "admin@alpr.local" },
                summary: "v20260318010000: committed 1 accepted rows as REPLACE",
              },
            ],
            page: 1,
            pageSize: 50,
            total: 1,
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "ver-1",
            jurisdictionId: "1ecde7a2-7f95-42e3-9cdb-0f590ffea28a",
            createdAt: "2026-03-18T01:00:00Z",
            initiatedBy: { id: null, email: "admin@alpr.local", displayName: "admin@alpr.local" },
            summary: "summary",
            diff: [{ field: "acceptedRows", value: "1" }],
            metadata: { sourceFileName: "[REDACTED]" },
            redactionApplied: true,
            redactionNote: "Restricted fields were redacted by policy.",
          }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          },
        ),
      );

    renderAt("/registry/versions");

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /retry loading versions/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /retry loading versions/i }));

    await waitFor(() => {
      expect(screen.getByText(/committed 1 accepted rows/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /view details/i }));

    await waitFor(() => {
      expect(screen.getByText(/registry version details/i)).toBeInTheDocument();
      expect(screen.getByText(/redaction/i)).toBeInTheDocument();
    });
  });

  test("registry version page hides detail and clears invalid filters", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            items: [
              {
                id: "jur-1",
                code: "NORTH",
                name: "North",
                status: "ACTIVE",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            items: [
              {
                id: "ver-2",
                jurisdictionId: "jur-1",
                createdAt: "2026-03-19T01:00:00Z",
                initiatedBy: null,
                summary: "v20260319010000: committed 1 accepted rows as MERGE",
              },
            ],
            page: 1,
            pageSize: 50,
            total: 1,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "ver-2",
            jurisdictionId: "jur-1",
            createdAt: "2026-03-19T01:00:00Z",
            initiatedBy: null,
            summary: "summary",
            diff: [{ field: "acceptedRows", value: "1" }],
            metadata: { sourceFileName: "[REDACTED]" },
            redactionApplied: true,
            redactionNote: "Restricted fields were redacted by policy.",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValue(
        new Response(
          JSON.stringify({
            items: [
              {
                id: "ver-2",
                jurisdictionId: "jur-1",
                createdAt: "2026-03-19T01:00:00Z",
                initiatedBy: null,
                summary: "v20260319010000: committed 1 accepted rows as MERGE",
              },
            ],
            page: 1,
            pageSize: 50,
            total: 1,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );

    renderAt("/registry/versions");

    await waitFor(() => {
      expect(screen.getByText(/committed 1 accepted rows/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /view details/i }));
    await waitFor(() => {
      expect(screen.getByText(/registry version details/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /hide details/i }));
    await waitFor(() => {
      expect(screen.queryByText(/registry version details/i)).toBeNull();
    });

    fireEvent.change(screen.getByLabelText(/from date/i), { target: { value: "2026-03-20" } });
    fireEvent.change(screen.getByLabelText(/to date/i), { target: { value: "2026-03-18" } });
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/start date must be on or before end date/i);
    });

    fireEvent.click(screen.getByRole("button", { name: /remove filters/i }));
    await waitFor(() => {
      expect(screen.queryByRole("alert")).toBeNull();
      expect(screen.getByLabelText(/from date/i)).toHaveValue("");
      expect(screen.getByLabelText(/to date/i)).toHaveValue("");
    });
  });

  test("audit log page retries list loading and handles detail load failure", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;

      if (url.includes("/audit-logs/audit-2")) {
        return new Response(JSON.stringify({ detail: "detail unavailable" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }

      if (url.includes("/audit-logs?")) {
        if (fetchMock.mock.calls.filter(([callInput]) => {
          const callUrl = typeof callInput === "string" ? callInput : callInput instanceof URL ? callInput.toString() : callInput.url;
          return callUrl.includes("/audit-logs?");
        }).length === 1) {
          return new Response(JSON.stringify({ detail: "list unavailable" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }
        return new Response(
          JSON.stringify({
            items: [
              {
                id: "audit-2",
                actor: { id: "user-1", email: "admin@alpr.local", displayName: null },
                actionType: "USER_CREATED",
                targetType: "USER",
                targetId: "user-3",
                summary: "User created",
                before: null,
                after: null,
                changeSummary: null,
                redactionApplied: false,
                redactionNote: null,
                createdAt: "2026-03-18T01:00:00Z",
              },
            ],
            page: 1,
            pageSize: 50,
            total: 1,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }

      return new Response(JSON.stringify({ detail: "not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    });

    renderAt("/audit/logs");

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /retry loading audit logs/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /retry loading audit logs/i }));
    await waitFor(() => {
      expect(screen.getByText(/user created/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /view details/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/detail unavailable/i);
    });
  });

  test("audit log page toggles detail row and fallback summary values", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/audit-logs/entry-1")) {
        return new Response(
          JSON.stringify({
            id: "entry-1",
            actor: null,
            actionType: "USER_CREATED",
            targetType: "USER",
            targetId: "u-1",
            summary: "created",
            before: null,
            after: null,
            changeSummary: null,
            redactionApplied: false,
            redactionNote: null,
            createdAt: "2026-03-18T01:00:00Z",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.includes("/audit-logs?")) {
        return new Response(
          JSON.stringify({
            items: [
              {
                id: "entry-1",
                actor: { id: "u1", email: null, displayName: null },
                actionType: "USER_CREATED",
                targetType: "USER",
                targetId: "u-1",
                summary: "created",
                before: null,
                after: null,
                changeSummary: null,
                redactionApplied: false,
                redactionNote: null,
                createdAt: "2026-03-18T01:00:00Z",
              },
            ],
            page: 1,
            pageSize: 50,
            total: 1,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ detail: "not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    });

    renderAt("/audit/logs");
    await waitFor(() => {
      expect(screen.getByText("created")).toBeInTheDocument();
      expect(screen.getByText("-")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /view details/i }));
    await waitFor(() => {
      expect(screen.getByText(/audit entry details/i)).toBeInTheDocument();
      expect(screen.getByText(/no structured change summary/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /hide details/i }));
    await waitFor(() => {
      expect(screen.queryByText(/audit entry details/i)).toBeNull();
    });

    fireEvent.change(screen.getByLabelText(/action type/i), { target: { value: "USER_CREATED" } });
    fireEvent.change(screen.getByLabelText(/actor user id/i), { target: { value: "u-1" } });
    fireEvent.change(screen.getByLabelText(/from date/i), { target: { value: "2026-03-01" } });
    fireEvent.change(screen.getByLabelText(/to date/i), { target: { value: "2026-03-31" } });
    fireEvent.click(screen.getByRole("button", { name: /remove filters/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/action type/i)).toHaveValue("");
      expect(screen.getByLabelText(/actor user id/i)).toHaveValue("");
      expect(screen.getByLabelText(/from date/i)).toHaveValue("");
      expect(screen.getByLabelText(/to date/i)).toHaveValue("");
    });
  });

  test("registry version page handles jurisdiction preload failure and detail fetch failure", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/jurisdictions")) {
        return new Response(JSON.stringify({ detail: "jurisdictions unavailable" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.includes("/registry/versions/ver-fail")) {
        return new Response(JSON.stringify({ detail: "version detail unavailable" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.includes("/registry/versions?")) {
        return new Response(
          JSON.stringify({
            items: [
              {
                id: "ver-fail",
                jurisdictionId: "jur-404",
                createdAt: "2026-03-18T01:00:00Z",
                initiatedBy: { id: "u-1", email: "ops@alpr.local", displayName: null },
                summary: "failed detail branch",
              },
            ],
            page: 1,
            pageSize: 50,
            total: 1,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ detail: "not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    });

    renderAt("/registry/versions");
    await waitFor(() => {
      expect(screen.getByText(/failed detail branch/i)).toBeInTheDocument();
      expect(screen.getByText("ops@alpr.local")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /view details/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/version detail unavailable/i);
    });

    const listCall = fetchMock.mock.calls.find((call) => {
      const target = call[0];
      const targetUrl = typeof target === "string" ? target : target instanceof URL ? target.toString() : target.url;
      return targetUrl.includes("/registry/versions?");
    });
    expect(listCall).toBeDefined();
    const listUrl = String(
      typeof listCall?.[0] === "string"
        ? listCall?.[0]
        : listCall?.[0] instanceof URL
          ? listCall?.[0].toString()
          : listCall?.[0]?.url,
    );
    expect(listUrl).not.toContain("date_from");
    expect(listUrl).not.toContain("date_to");
  });

  test("registry version page includes bounded date filters in list request", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url.includes("/jurisdictions")) {
        return new Response(JSON.stringify({ items: [] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.includes("/registry/versions?")) {
        return new Response(JSON.stringify({ items: [], page: 1, pageSize: 50, total: 0 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ detail: "not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    });

    renderAt("/registry/versions");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /registry version history/i })).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/from date/i), { target: { value: "2026-03-01" } });
    fireEvent.change(screen.getByLabelText(/to date/i), { target: { value: "2026-03-31" } });

    await waitFor(() => {
      const versionCalls = fetchMock.mock.calls.filter((call) => {
        const target = call[0];
        const targetUrl = typeof target === "string" ? target : target instanceof URL ? target.toString() : target.url;
        return targetUrl.includes("/registry/versions?");
      });
      expect(versionCalls.length).toBeGreaterThan(0);
    });

    const lastVersionCall = [...fetchMock.mock.calls].reverse().find((call) => {
      const target = call[0];
      const targetUrl = typeof target === "string" ? target : target instanceof URL ? target.toString() : target.url;
      return targetUrl.includes("/registry/versions?");
    });
    const lastVersionUrl = String(
      typeof lastVersionCall?.[0] === "string"
        ? lastVersionCall?.[0]
        : lastVersionCall?.[0] instanceof URL
          ? lastVersionCall?.[0].toString()
          : lastVersionCall?.[0]?.url,
    );
    expect(lastVersionUrl).toContain("dateFrom=2026-03-01T00%3A00%3A00Z");
    expect(lastVersionUrl).toContain("dateTo=2026-03-31T23%3A59%3A59Z");
  });
});
