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

describe("user management page", () => {
  beforeEach(() => {
    localStorage.setItem(
      "alpr_admin_auth",
      JSON.stringify({
        role: "ADMIN",
        sessionStatus: "ACTIVE",
        redirectTo: "/admin",
        user: { id: "f5a7c162-b2eb-4874-b982-5f8f6f53cf6a" },
      }),
    );
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  test("updates role and shows next-login confirmation", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = new URL(
        typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url,
        "http://localhost",
      );
      if (url.pathname === "/users" && (!init?.method || init.method === "GET")) {
        return new Response(
          JSON.stringify({
            users: [
              {
                id: "f5a7c162-b2eb-4874-b982-5f8f6f53cf6a",
                email: "admin@alpr.local",
                displayName: "Admin User",
                role: "ADMIN",
                status: "ACTIVE",
              },
              {
                id: "f82423f2-e5c2-4318-a7d3-d7f6561ea9c0",
                email: "operator@alpr.local",
                displayName: "Operator User",
                role: "OPERATOR",
                status: "ACTIVE",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.pathname === "/users/f82423f2-e5c2-4318-a7d3-d7f6561ea9c0/role" && init?.method === "PATCH") {
        return new Response(
          JSON.stringify({
            user: {
              id: "f82423f2-e5c2-4318-a7d3-d7f6561ea9c0",
              email: "operator@alpr.local",
              displayName: "Operator User",
              role: "ADMIN",
              status: "ACTIVE",
            },
            effectiveOnNextLogin: true,
            message: "Role change saved. The new role applies on the user's next login.",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ detail: "Not found" }), { status: 404 });
    });

    renderAt("/users");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /user management/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByRole("button", { name: /change role/i })[1]);
    fireEvent.click(screen.getByRole("button", { name: /save role/i }));

    await waitFor(() => {
      expect(screen.getByText(/applies on the user's next login/i)).toBeInTheDocument();
      expect(screen.getAllByText("ADMIN").length).toBeGreaterThan(0);
    });
  });

  test("blocks self role change in dialog", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          users: [
            {
              id: "f5a7c162-b2eb-4874-b982-5f8f6f53cf6a",
              email: "admin@alpr.local",
              displayName: "Admin User",
              role: "ADMIN",
              status: "ACTIVE",
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    renderAt("/users");

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /change role/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /change role/i }));

    expect(screen.getByText(/cannot change your own role/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /save role/i })).toBeDisabled();
  });
});
