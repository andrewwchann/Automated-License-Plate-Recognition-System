import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { HistoryDetailDrawer } from "../../src/components/audit/HistoryDetailDrawer";
import { ExportStatusTable } from "../../src/components/exports/ExportStatusTable";
import { RecordDetailDrawer } from "../../src/components/records/RecordDetailDrawer";
import { UploadRowResultTable } from "../../src/components/registry/UploadRowResultTable";
import { FormatPatternEditor } from "../../src/components/rules/FormatPatternEditor";
import { SubstitutionGroupEditor } from "../../src/components/rules/SubstitutionGroupEditor";
import { RoleChangeDialog } from "../../src/components/users/RoleChangeDialog";
import { clearAuthSession, isAdminAuthenticated, loadAuthSession, saveAuthSession } from "../../src/lib/auth";
import { formatNormalizationChange } from "../../src/lib/plateFormatting";
import { AccessDeniedPage } from "../../src/pages/AccessDeniedPage";
import { AppRoutes } from "../../src/routes";
import { ProtectedRoute } from "../../src/routes/ProtectedRoute";
import type { LoginResponse, RegistryUploadRowResult } from "../../src/services/apiClient";

describe("misc components, utils, and routes", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("covers auth storage helpers", () => {
    const session: LoginResponse = {
      user: { id: "u1", email: "admin@example.com", displayName: "Admin", status: "ACTIVE", mfaEnabled: false },
      role: "ADMIN",
      sessionStatus: "ACTIVE",
      redirectTo: "/admin",
    };
    saveAuthSession(session);
    expect(loadAuthSession()).toEqual(session);
    expect(isAdminAuthenticated()).toBe(true);

    localStorage.setItem("alpr_admin_auth", "{bad json");
    expect(loadAuthSession()).toBeNull();
    expect(localStorage.getItem("alpr_admin_auth")).toBeNull();

    localStorage.setItem("alpr_admin_auth", JSON.stringify({ ...session, role: "OPERATOR" }));
    expect(isAdminAuthenticated()).toBe(false);
    clearAuthSession();
    expect(loadAuthSession()).toBeNull();
  });

  it("covers plate normalization formatting branches", () => {
    const baseRow: RegistryUploadRowResult = {
      rowReference: "1",
      status: "ACCEPTED",
      rawPlate: "A",
      normalizedPlate: "A",
      permitType: null,
      expiryDate: null,
      zone: null,
      notes: null,
      rejectionReason: null,
      normalizationChanged: false,
      normalizedBefore: null,
      normalizedAfter: null,
    };
    expect(formatNormalizationChange(baseRow)).toBe("-");
    expect(
      formatNormalizationChange({
        ...baseRow,
        normalizationChanged: true,
        normalizedBefore: "ab",
        normalizedAfter: "AB",
      }),
    ).toBe("ab -> AB");
    expect(
      formatNormalizationChange({
        ...baseRow,
        normalizationChanged: true,
        normalizedBefore: null,
        normalizedAfter: null,
        normalizedPlate: "XYZ",
      }),
    ).toBe("XYZ");
  });

  it("renders record detail drawer and access denied page", () => {
    const onClose = vi.fn();
    render(<RecordDetailDrawer title="Plate AAA100" fields={[{ label: "Permit", value: "Staff" }]} onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: /close/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Plate AAA100")).toBeInTheDocument();

    render(<AccessDeniedPage />);
    expect(screen.getByRole("heading", { name: /access denied/i })).toBeInTheDocument();
  });

  it("covers upload result fallback rendering and substitution group actions", () => {
    const rows: RegistryUploadRowResult[] = [
      {
        rowReference: "2",
        status: "REJECTED",
        rawPlate: "",
        normalizedPlate: null,
        permitType: null,
        expiryDate: null,
        zone: null,
        notes: null,
        rejectionReason: null,
        normalizationChanged: true,
        normalizedBefore: null,
        normalizedAfter: null,
      },
    ];
    render(<UploadRowResultTable rows={rows} />);
    expect(screen.getAllByText("-").length).toBeGreaterThan(0);

    const onChange = vi.fn();
    const firstEditor = render(<SubstitutionGroupEditor groups={[["O", "0"], ["B"]]} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Group 1 character 1"), { target: { value: "q" } });
    fireEvent.blur(screen.getByLabelText("Group 1 character 1"));
    fireEvent.change(screen.getByLabelText("Group 1 character 2 or more"), { target: { value: "8, 9" } });
    fireEvent.blur(screen.getByLabelText("Group 1 character 2 or more"));
    fireEvent.click(screen.getByRole("button", { name: /add substitution group/i }));
    fireEvent.click(screen.getAllByRole("button", { name: /remove/i })[0]!);

    expect(onChange).toHaveBeenCalled();
    onChange.mockClear();
    firstEditor.unmount();

    const fallbackEditor = render(<SubstitutionGroupEditor groups={[[]]} onChange={onChange} />);
    fireEvent.blur(screen.getByLabelText("Group 1 character 1"));
    fireEvent.blur(screen.getByLabelText("Group 1 character 2 or more"));
    fireEvent.click(screen.getByRole("button", { name: /add substitution group/i }));
    expect(onChange).toHaveBeenCalled();
    fallbackEditor.unmount();

    onChange.mockClear();
    const secondEditor = render(<SubstitutionGroupEditor groups={[["O", "0"]]} onChange={onChange} />);
    fireEvent.click(secondEditor.getByRole("button", { name: /add substitution group/i }));
    expect(onChange).toHaveBeenCalledWith([["O", "0"], []]);

    onChange.mockClear();
    secondEditor.rerender(<SubstitutionGroupEditor groups={[["O", "0"], ["B"]]} onChange={onChange} />);
    fireEvent.blur(screen.getByLabelText("Group 2 character 1"));
    fireEvent.blur(screen.getByLabelText("Group 2 character 2 or more"));
    expect(onChange).toHaveBeenCalled();
    secondEditor.unmount();

    onChange.mockClear();
    const transientEditor = render(<SubstitutionGroupEditor groups={[["A"]]} onChange={onChange} />);
    transientEditor.rerender(<SubstitutionGroupEditor groups={[["A"], ["B"]]} onChange={onChange} />);
    fireEvent.blur(screen.getByLabelText("Group 2 character 1"));
    fireEvent.blur(screen.getByLabelText("Group 2 character 2 or more"));
    fireEvent.click(screen.getByRole("button", { name: /add substitution group/i }));
    expect(onChange).toHaveBeenCalled();
    transientEditor.unmount();
  });

  it("covers history drawer and export status table branches", () => {
    const close = vi.fn();
    const historyView = render(
      <HistoryDetailDrawer
        title="Audit detail"
        subtitle="Subtitle"
        onClose={close}
        summaryRows={[
          { label: "Zone", value: "" },
          { label: "Permit", value: "Staff" },
        ]}
        redactionNote="Sensitive fields redacted"
      />,
    );
    expect(screen.getByText("Subtitle")).toBeInTheDocument();
    expect(screen.getByText("Sensitive fields redacted")).toBeInTheDocument();
    expect(screen.getByText("-")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /close/i }));
    expect(close).toHaveBeenCalled();

    const onDownload = vi.fn();
    render(<ExportStatusTable jobs={[]} onDownload={onDownload} downloadingId={null} />);
    expect(screen.getByText(/no exports requested yet/i)).toBeInTheDocument();

    render(
      <ExportStatusTable
        jobs={[
          {
            id: "job-1",
            exportType: "BOTH",
            format: "CSV",
            status: "READY",
            createdAt: "2026-01-01T00:00:00.000Z",
            readyAt: "2026-01-01T00:10:00.000Z",
            expiresAt: null,
            failureReason: null,
            datasetLayout: "SINGLE_DATASET",
          },
        ]}
        onDownload={onDownload}
        downloadingId="job-1"
      />,
    );
    expect(screen.getByRole("button", { name: /preparing/i })).toBeDisabled();

    historyView.rerender(
      <HistoryDetailDrawer
        title="Audit detail 2"
        onClose={close}
        summaryRows={[{ label: "Actor", value: "admin@example.com" }]}
      />,
    );
    expect(screen.getByText("Audit detail 2")).toBeInTheDocument();
    expect(screen.queryByText(/^Redaction:/i)).toBeNull();
  });

  it("covers format pattern and role change dialog branches", async () => {
    const onPatternChange = vi.fn();
    render(<FormatPatternEditor patterns={["ll"]} onChange={onPatternChange} />);
    fireEvent.change(screen.getByLabelText("Format pattern 1"), { target: { value: "ab12" } });
    fireEvent.blur(screen.getByLabelText("Format pattern 1"));
    fireEvent.click(screen.getByRole("button", { name: /add pattern/i }));
    fireEvent.click(screen.getByRole("button", { name: /remove/i }));
    expect(onPatternChange).toHaveBeenCalled();

    const onCancel = vi.fn();
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    const user = { id: "u1", email: "admin@example.com", displayName: "Admin", role: "ADMIN", status: "ACTIVE" } as const;
    const { rerender } = render(
      <RoleChangeDialog
        user={user}
        actingUserId="u2"
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText(/new role/i), { target: { value: "ADMIN" } });
    fireEvent.click(screen.getByRole("button", { name: /save role/i }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalled());

    rerender(
      <RoleChangeDialog
        user={user}
        actingUserId="u1"
        onCancel={onCancel}
        onConfirm={onConfirm}
      />,
    );
    expect(screen.getByText(/cannot change your own role/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /save role/i })).toBeDisabled();
  });

  it("covers protected route deny and allow paths", () => {
    const deniedClient = new QueryClient();
    render(
      <QueryClientProvider client={deniedClient}>
        <MemoryRouter initialEntries={["/admin"]}>
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route path="/admin" element={<div>Secret page</div>} />
            </Route>
            <Route path="/login" element={<div>Login page</div>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(screen.getByText("Login page")).toBeInTheDocument();

    localStorage.setItem(
      "alpr_admin_auth",
      JSON.stringify({ role: "ADMIN", sessionStatus: "ACTIVE", user: {}, redirectTo: "/admin" }),
    );
    const allowedClient = new QueryClient();
    render(
      <QueryClientProvider client={allowedClient}>
        <MemoryRouter initialEntries={["/admin"]}>
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route path="/admin" element={<div>Secret page</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    );
    expect(screen.getAllByText("Secret page").length).toBeGreaterThan(0);
  });

  it("covers authenticated root redirect branch", () => {
    localStorage.setItem(
      "alpr_admin_auth",
      JSON.stringify({ role: "ADMIN", sessionStatus: "ACTIVE", redirectTo: "/admin" }),
    );
    const queryClient = new QueryClient();

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/"]}>
          <AppRoutes />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByRole("heading", { name: /admin dashboard/i })).toBeInTheDocument();
  });
});
