import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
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
      if (url.pathname === "/users" && init?.method === "POST") {
        return new Response(
          JSON.stringify({
            user: {
              id: "new-user-1",
              email: "new.user@alpr.local",
              displayName: "New User",
              role: "OPERATOR",
              status: "ACTIVE",
            },
            message: "User created successfully.",
          }),
          { status: 201, headers: { "Content-Type": "application/json" } },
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

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "new.user@alpr.local" } });
    fireEvent.change(screen.getByLabelText(/display name/i), { target: { value: "New User" } });
    fireEvent.change(screen.getByLabelText(/role/i), { target: { value: "OPERATOR" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "NewUser123!" } });
    fireEvent.click(screen.getByRole("button", { name: /add user/i }));

    await waitFor(() => {
      expect(screen.getByText("new.user@alpr.local")).toBeInTheDocument();
      expect(screen.getByText(/user created successfully/i)).toBeInTheDocument();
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

  test("shows missing session context and role update backend errors", async () => {
    localStorage.setItem(
      "alpr_admin_auth",
      JSON.stringify({
        role: "ADMIN",
        sessionStatus: "ACTIVE",
        redirectTo: "/admin",
        user: {},
      }),
    );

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
                id: "u-1",
                email: "admin@alpr.local",
                displayName: "Admin",
                role: "ADMIN",
                status: "ACTIVE",
              },
              {
                id: "u-2",
                email: "op@alpr.local",
                displayName: "Operator",
                role: "OPERATOR",
                status: "ACTIVE",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.pathname === "/users/u-2/role" && init?.method === "PATCH") {
        return new Response(JSON.stringify({ detail: "role change failed" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.pathname === "/users" && init?.method === "POST") {
        return new Response(JSON.stringify({ detail: "create failed" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ detail: "Not found" }), { status: 404 });
    });

    renderAt("/users");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /user management/i })).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "new@alpr.local" } });
    fireEvent.change(screen.getByLabelText(/display name/i), { target: { value: "New User" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "NewUser123!" } });
    fireEvent.click(screen.getByRole("button", { name: /add user/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/missing admin session context/i);
    });
  });

  test("shows role change api failure and create-user api failure", async () => {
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
                id: "u-2",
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
      if (url.pathname === "/users/u-2/role" && init?.method === "PATCH") {
        return new Response(JSON.stringify({ detail: "role change failed" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      if (url.pathname === "/users" && init?.method === "POST") {
        return new Response(JSON.stringify({ detail: "create failed" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ detail: "Not found" }), { status: 404 });
    });

    renderAt("/users");
    await waitFor(() => {
      expect(screen.getAllByRole("button", { name: /change role/i }).length).toBeGreaterThan(1);
    });

    fireEvent.click(screen.getAllByRole("button", { name: /change role/i })[1]);
    fireEvent.change(screen.getByLabelText(/new role/i), { target: { value: "ADMIN" } });
    fireEvent.click(screen.getByRole("button", { name: /save role/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/role change failed/i);
    });

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "new.user@alpr.local" } });
    fireEvent.change(screen.getByLabelText(/display name/i), { target: { value: "New User" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "NewUser123!" } });
    fireEvent.click(screen.getByRole("button", { name: /add user/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/create failed/i);
    });
  });

  test("shows list-user load failure", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: "users unavailable" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }),
    );

    renderAt("/users");
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/users unavailable/i);
    });
  });

  test("uses fallback notices for successful role change and user creation without message", async () => {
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
                id: "admin-1",
                email: "admin@alpr.local",
                displayName: "Admin",
                role: "ADMIN",
                status: "ACTIVE",
              },
              {
                id: "op-1",
                email: "operator@alpr.local",
                displayName: "Operator",
                role: "OPERATOR",
                status: "ACTIVE",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.pathname === "/users/op-1/role" && init?.method === "PATCH") {
        return new Response(
          JSON.stringify({
            user: {
              id: "op-1",
              email: "operator@alpr.local",
              displayName: "Operator",
              role: "ADMIN",
              status: "ACTIVE",
            },
            effectiveOnNextLogin: true,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.pathname === "/users" && init?.method === "POST") {
        return new Response(
          JSON.stringify({
            user: {
              id: "user-2",
              email: "new@alpr.local",
              displayName: "New User",
              role: "OPERATOR",
              status: "ACTIVE",
            },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(JSON.stringify({ detail: "Not found" }), { status: 404 });
    });

    renderAt("/users");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /user management/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getAllByRole("button", { name: /change role/i })[1]);
    fireEvent.change(screen.getByLabelText(/new role/i), { target: { value: "ADMIN" } });
    fireEvent.click(screen.getByRole("button", { name: /save role/i }));
    await waitFor(() => {
      expect(screen.getByText(/role change saved/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "new@alpr.local" } });
    fireEvent.change(screen.getByLabelText(/display name/i), { target: { value: "New User" } });
    fireEvent.change(screen.getByLabelText(/password/i), { target: { value: "NewUser123!" } });
    fireEvent.click(screen.getByRole("button", { name: /add user/i }));
    await waitFor(() => {
      expect(screen.getByText(/user created successfully/i)).toBeInTheDocument();
    });
  });

  test("shows required-fields validation and guards role change when acting user id is missing", async () => {
    localStorage.setItem(
      "alpr_admin_auth",
      JSON.stringify({
        role: "ADMIN",
        sessionStatus: "ACTIVE",
        redirectTo: "/admin",
        user: {},
      }),
    );

    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = new URL(
        typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url,
        "http://localhost",
      );
      if (url.pathname === "/users" && (!init?.method || init.method === "GET")) {
        return new Response(
          JSON.stringify({
            users: [
              {
                id: "u-1",
                email: "admin@alpr.local",
                displayName: "Admin",
                role: "ADMIN",
                status: "ACTIVE",
              },
              {
                id: "u-2",
                email: "op@alpr.local",
                displayName: "Operator",
                role: "OPERATOR",
                status: "ACTIVE",
              },
            ],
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

    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: "new@alpr.local" } });
    fireEvent.click(screen.getByRole("button", { name: /add user/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/missing admin session context/i);
    });

    fireEvent.click(screen.getAllByRole("button", { name: /change role/i })[1]);
    fireEvent.change(screen.getByLabelText(/new role/i), { target: { value: "ADMIN" } });
    fireEvent.click(screen.getByRole("button", { name: /save role/i }));

    await waitFor(() => {
      const patchCalls = fetchMock.mock.calls.filter((call) => {
        const raw = call[0];
        const resolved = new URL(
          typeof raw === "string" ? raw : raw instanceof URL ? raw.toString() : raw.url,
          "http://localhost",
        );
        return resolved.pathname.includes("/role") && call[1]?.method === "PATCH";
      });
      expect(patchCalls).toHaveLength(0);
    });

    localStorage.setItem(
      "alpr_admin_auth",
      JSON.stringify({
        role: "ADMIN",
        sessionStatus: "ACTIVE",
        redirectTo: "/admin",
        user: { id: "u-1" },
      }),
    );
    cleanup();
    renderAt("/users");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /user management/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /add user/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/required/i);
    });
  });
});
