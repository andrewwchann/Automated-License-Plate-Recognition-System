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
});
