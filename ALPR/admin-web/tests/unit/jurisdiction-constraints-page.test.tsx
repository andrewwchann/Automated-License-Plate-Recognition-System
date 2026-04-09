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

describe("jurisdiction constraints page", () => {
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

  test("shows form validation when no allowed characters are provided", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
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
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "set-1",
            allowedCharacters: ["A", "B"],
            forbiddenSubstitutionGroups: [["B", "8"]],
            syncStatus: "SYNCED",
            version: 1,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );

    renderAt("/jurisdictions/constraints");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /jurisdiction character constraints/i })).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/allowed characters/i), { target: { value: " " } });
    fireEvent.click(screen.getByRole("button", { name: /save constraints/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/at least one allowed character/i);
  });

  test("renders pending sync status after successful save", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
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
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "set-1",
            allowedCharacters: ["A", "B", "8"],
            forbiddenSubstitutionGroups: [["B", "8"]],
            syncStatus: "SYNCED",
            version: 1,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: "set-2",
            allowedCharacters: ["A", "B", "8", "0"],
            forbiddenSubstitutionGroups: [["8", "B"]],
            syncStatus: "PENDING_SYNC",
            version: 2,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );

    renderAt("/jurisdictions/constraints");

    await waitFor(() => {
      expect(screen.getByLabelText(/allowed characters/i)).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/allowed characters/i), {
      target: { value: "A, B, 8, 0" },
    });
    fireEvent.click(screen.getByRole("button", { name: /save constraints/i }));

    await waitFor(() => {
      expect(screen.getByText(/sync status:/i)).toHaveTextContent(/PENDING_SYNC/);
    });
  });

  test("shows list and load failures for constraints page", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "boom" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }),
      );

    renderAt("/jurisdictions/constraints");

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/unable to load jurisdictions/i);
    });
  });

  test("shows non-404 get and save failures for selected jurisdiction", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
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
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "load failed" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "save failed" }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }),
      );

    renderAt("/jurisdictions/constraints");

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/load failed/i);
    });

    fireEvent.change(screen.getByLabelText(/allowed characters/i), { target: { value: "A, B" } });
    fireEvent.click(screen.getByRole("button", { name: /save constraints/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/save failed/i);
    });
  });

  test("shows empty active-jurisdiction state and 404 info branch", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            items: [
              {
                id: "inactive-1",
                code: "OLD",
                name: "Old Authority",
                status: "INACTIVE",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );

    renderAt("/jurisdictions/constraints");
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /jurisdiction character constraints/i })).toBeInTheDocument();
    });
    expect(screen.queryByRole("alert")).toBeNull();

    vi.restoreAllMocks();
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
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
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ detail: "missing" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        }),
      );

    renderAt("/jurisdictions/constraints");
    await waitFor(() => {
      expect(screen.getByText(/no constraints configured yet/i)).toBeInTheDocument();
    });
  });
});
