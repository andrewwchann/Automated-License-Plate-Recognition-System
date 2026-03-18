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

describe("login page", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("renders password reset entry point", () => {
    renderAt("/login");

    const resetLink = screen.getByRole("link", { name: /forgot password\?/i });
    expect(resetLink).toHaveAttribute("href", "https://auth.example.com/reset");
  });

  test("submits credentials and reaches admin dashboard", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          user: {
            id: "f5a7c162-b2eb-4874-b982-5f8f6f53cf6a",
            email: "admin@alpr.local",
            displayName: "Admin User",
            status: "ACTIVE",
            mfaEnabled: true,
          },
          role: "ADMIN",
          sessionStatus: "ACTIVE",
          redirectTo: "/admin",
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      ),
    );

    renderAt("/login");

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "admin@alpr.local" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "Admin123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /admin dashboard/i })).toBeInTheDocument();
    });
  });
});
