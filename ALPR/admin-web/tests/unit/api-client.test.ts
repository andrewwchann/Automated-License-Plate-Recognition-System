import * as api from "../../src/services/apiClient";

function makeResponse(status: number, payload: unknown, rejectJson = false): Response {
  return {
    status,
    json: rejectJson
      ? async () => {
          throw new Error("bad json");
        }
      : async () => payload,
  } as unknown as Response;
}

describe("apiClient", () => {
  const fetchMock = vi.fn<(input: RequestInfo | URL, init?: RequestInit) => Promise<Response>>();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  it("covers login branches", async () => {
    fetchMock.mockResolvedValueOnce(
      makeResponse(200, {
        user: { id: "u1", email: "a@a.com", displayName: "Admin", status: "ACTIVE", mfaEnabled: false },
        role: "ADMIN",
        sessionStatus: "ACTIVE",
        redirectTo: "/admin",
      }),
    );
    fetchMock.mockResolvedValueOnce(
      makeResponse(403, {
        user: { id: "u2", email: "o@a.com", displayName: "Op", status: "ACTIVE", mfaEnabled: false },
        role: "OPERATOR",
        sessionStatus: "DENIED_NON_ADMIN",
        redirectTo: "/not-authorized",
      }),
    );
    fetchMock.mockResolvedValueOnce(makeResponse(401, {}));

    const ok = await api.login({ identifier: "admin", password: "pw" });
    const denied = await api.login({ identifier: "op", password: "pw" });
    const invalid = await api.login({ identifier: "bad", password: "pw" });

    expect(ok.ok).toBe(true);
    expect(denied).toMatchObject({ ok: false, status: 403 });
    expect(invalid).toEqual({ ok: false, status: 401, message: "Invalid credentials." });
  });

  it("covers jurisdiction and user endpoints", async () => {
    fetchMock.mockResolvedValueOnce(makeResponse(200, { items: [{ id: "j1", code: "AB", name: "AB", status: "ACTIVE" }] }));
    fetchMock.mockResolvedValueOnce(makeResponse(500, {}));
    fetchMock.mockResolvedValueOnce(makeResponse(200, { id: "c1", allowedCharacters: ["A"], forbiddenSubstitutionGroups: [], syncStatus: "SYNCED", version: 1 }));
    fetchMock.mockResolvedValueOnce(makeResponse(404, { detail: "missing constraints" }));
    fetchMock.mockResolvedValueOnce(makeResponse(200, { id: "c2", allowedCharacters: ["A", "B"], forbiddenSubstitutionGroups: [], syncStatus: "PENDING_SYNC", version: 2 }));
    fetchMock.mockResolvedValueOnce(makeResponse(500, {}, true));
    fetchMock.mockResolvedValueOnce(makeResponse(200, { id: "f1", minLength: 2, maxLength: 7, patterns: ["[A-Z]+"], syncStatus: "SYNCED", version: 1 }));
    fetchMock.mockResolvedValueOnce(makeResponse(404, { detail: "missing formats" }));
    fetchMock.mockResolvedValueOnce(makeResponse(200, { id: "f2", minLength: 2, maxLength: 8, patterns: ["[A-Z]+"], syncStatus: "PENDING_SYNC", version: 2 }));
    fetchMock.mockResolvedValueOnce(makeResponse(500, {}, true));
    fetchMock.mockResolvedValueOnce(makeResponse(200, { users: [{ id: "u1", email: "a", displayName: "A", role: "ADMIN", status: "ACTIVE" }] }));
    fetchMock.mockResolvedValueOnce(makeResponse(500, { detail: "users failed" }));
    fetchMock.mockResolvedValueOnce(makeResponse(200, { user: { id: "u1", email: "a", displayName: "A", role: "OPERATOR", status: "ACTIVE" }, effectiveOnNextLogin: true, message: "ok" }));
    fetchMock.mockResolvedValueOnce(makeResponse(500, { detail: "change role denied" }));
    fetchMock.mockResolvedValueOnce(makeResponse(500, {}, true));
    fetchMock.mockResolvedValueOnce(makeResponse(500, {}, true));
    fetchMock.mockResolvedValueOnce(makeResponse(500, { detail: "save constraints detail" }));
    fetchMock.mockResolvedValueOnce(makeResponse(500, {}, true));
    fetchMock.mockResolvedValueOnce(makeResponse(500, { detail: "save format detail" }));
    fetchMock.mockResolvedValueOnce(makeResponse(500, {}, true));
    fetchMock.mockResolvedValueOnce(makeResponse(201, { user: { id: "u2", email: "new@a", displayName: "New", role: "OPERATOR", status: "ACTIVE" }, message: "created" }));
    fetchMock.mockResolvedValueOnce(makeResponse(400, { detail: "bad create" }));
    fetchMock.mockResolvedValueOnce(makeResponse(500, {}, true));

    expect((await api.listJurisdictions()).ok).toBe(true);
    expect(await api.listJurisdictions()).toEqual({ ok: false, status: 500, message: "Failed to load jurisdictions" });
    expect((await api.getJurisdictionConstraints("j1")).ok).toBe(true);
    expect(await api.getJurisdictionConstraints("j1")).toEqual({ ok: false, status: 404, message: "missing constraints" });
    expect((await api.saveJurisdictionConstraints("j1", { allowedCharacters: ["A"], forbiddenSubstitutionGroups: [] })).ok).toBe(true);
    expect(await api.saveJurisdictionConstraints("j1", { allowedCharacters: ["A"], forbiddenSubstitutionGroups: [] })).toEqual({
      ok: false,
      status: 500,
      message: "Failed to save constraints",
    });
    expect((await api.getJurisdictionFormatRules("j1")).ok).toBe(true);
    expect(await api.getJurisdictionFormatRules("j1")).toEqual({ ok: false, status: 404, message: "missing formats" });
    expect((await api.saveJurisdictionFormatRules("j1", { minLength: 2, maxLength: 8, patterns: ["[A-Z]+"] })).ok).toBe(true);
    expect(await api.saveJurisdictionFormatRules("j1", { minLength: 2, maxLength: 8, patterns: ["[A-Z]+"] })).toEqual({
      ok: false,
      status: 500,
      message: "Failed to save format rules",
    });
    expect((await api.listUsers()).ok).toBe(true);
    expect(await api.listUsers()).toEqual({ ok: false, status: 500, message: "users failed" });
    expect((await api.changeUserRole({ userId: "u1", role: "OPERATOR", actingUserId: "admin-1" })).ok).toBe(true);
    expect(await api.changeUserRole({ userId: "u1", role: "ADMIN", actingUserId: "admin-1" })).toEqual({
      ok: false,
      status: 500,
      message: "change role denied",
    });
    expect(await api.changeUserRole({ userId: "u1", role: "ADMIN", actingUserId: "admin-1" })).toEqual({
      ok: false,
      status: 500,
      message: "Failed to change user role",
    });
    expect(await api.getJurisdictionConstraints("j1")).toEqual({
      ok: false,
      status: 500,
      message: "Failed to load constraints",
    });
    expect(await api.saveJurisdictionConstraints("j1", { allowedCharacters: ["A"], forbiddenSubstitutionGroups: [] })).toEqual({
      ok: false,
      status: 500,
      message: "save constraints detail",
    });
    expect(await api.getJurisdictionFormatRules("j1")).toEqual({
      ok: false,
      status: 500,
      message: "Failed to load format rules",
    });
    expect(await api.saveJurisdictionFormatRules("j1", { minLength: 2, maxLength: 8, patterns: ["[A-Z]+"] })).toEqual({
      ok: false,
      status: 500,
      message: "save format detail",
    });
    expect(await api.listUsers()).toEqual({
      ok: false,
      status: 500,
      message: "Failed to load users",
    });
    expect((await api.createUser({
      payload: { email: "new@a", displayName: "New", role: "OPERATOR", password: "Passw0rd!" },
      actingUserId: "admin-1",
    })).ok).toBe(true);
    expect(await api.createUser({
      payload: { email: "new@a", displayName: "New", role: "OPERATOR", password: "Passw0rd!" },
      actingUserId: "admin-1",
    })).toEqual({
      ok: false,
      status: 400,
      message: "bad create",
    });
    expect(await api.createUser({
      payload: { email: "new@a", displayName: "New", role: "OPERATOR", password: "Passw0rd!" },
      actingUserId: "admin-1",
    })).toEqual({
      ok: false,
      status: 500,
      message: "Failed to create user",
    });
  });

  it("covers upload endpoints", async () => {
    const file = new File(["plate"], "plates.csv", { type: "text/csv" });

    fetchMock.mockResolvedValueOnce(makeResponse(201, { id: "up1", jurisdictionId: "j1", mode: "REPLACE", status: "REVIEW_READY", totalRows: 2, acceptedRows: 1, rejectedRows: 1, duplicateResolution: "KEEP", rowResults: [] }));
    fetchMock.mockResolvedValueOnce(makeResponse(422, { detail: "bad upload" }));
    fetchMock.mockResolvedValueOnce(makeResponse(500, {}, true));
    fetchMock.mockResolvedValueOnce(makeResponse(200, { id: "up1" }));
    fetchMock.mockResolvedValueOnce(makeResponse(404, {}));
    fetchMock.mockResolvedValueOnce(makeResponse(200, { decision: "COMMIT_ACCEPTED_ROWS", status: "COMMITTED", registryVersionId: "v1", message: "ok" }));
    fetchMock.mockResolvedValueOnce(makeResponse(409, { decision: "COMMIT_ACCEPTED_ROWS", status: "FAILED", registryVersionId: null, message: "already committed" }));
    fetchMock.mockResolvedValueOnce(makeResponse(500, { detail: "commit detail error" }));
    fetchMock.mockResolvedValueOnce(makeResponse(500, { detail: "unknown" }));
    fetchMock.mockResolvedValueOnce(makeResponse(500, {}, true));

    expect((await api.createRegistryUpload({ jurisdictionId: "j1", mode: "REPLACE", file })).ok).toBe(true);
    expect(await api.createRegistryUpload({ jurisdictionId: "j1", mode: "MERGE", file })).toEqual({
      ok: false,
      status: 422,
      message: "bad upload",
    });
    expect(await api.createRegistryUpload({ jurisdictionId: "j1", mode: "MERGE", file })).toEqual({
      ok: false,
      status: 500,
      message: "Upload failed",
    });
    expect((await api.getRegistryUpload("up1")).ok).toBe(true);
    expect(await api.getRegistryUpload("up2")).toEqual({ ok: false, status: 404, message: "Upload not found" });
    expect((await api.commitRegistryUpload("up1", "COMMIT_ACCEPTED_ROWS")).ok).toBe(true);
    expect(await api.commitRegistryUpload("up1", "COMMIT_ACCEPTED_ROWS")).toEqual({
      ok: false,
      status: 409,
      message: "already committed",
      data: { decision: "COMMIT_ACCEPTED_ROWS", status: "FAILED", registryVersionId: null, message: "already committed" },
    });
    expect(await api.commitRegistryUpload("up1", "CANCEL")).toEqual({ ok: false, status: 500, message: "commit detail error" });
    expect(await api.commitRegistryUpload("up1", "CANCEL")).toEqual({ ok: false, status: 500, message: "unknown" });
    expect(await api.commitRegistryUpload("up1", "CANCEL")).toEqual({ ok: false, status: 500, message: "Commit failed" });
  });

  it("covers cloud registry list/filter/detail endpoints", async () => {
    fetchMock.mockResolvedValueOnce(
      makeResponse(200, [
        { plate_string: "BBB200", permit_type: "Visitor", expiry_date: "2026-05-01T00:00:00.000Z", lot_zone: "Lot B", list_version: 1 },
        { plate_string: "AAA100", permit_type: "Staff", expiry_date: "2027-05-01T00:00:00.000Z", lot_zone: "Lot A", list_version: 2 },
      ]),
    );
    fetchMock.mockResolvedValueOnce(
      makeResponse(200, [
        { plate_string: "BBB200", permit_type: "Visitor", expiry_date: "2026-05-01T00:00:00.000Z", lot_zone: "Lot B", list_version: 1 },
        { plate_string: "AAA100", permit_type: "Staff", expiry_date: "2027-05-01T00:00:00.000Z", lot_zone: "Lot A", list_version: 2 },
      ]),
    );
    fetchMock.mockRejectedValueOnce(new Error("cors"));
    fetchMock.mockResolvedValueOnce(makeResponse(200, { items: [], page: 1, pageSize: 50, total: 0 }));
    fetchMock.mockResolvedValueOnce(makeResponse(500, {}));
    fetchMock.mockResolvedValueOnce(makeResponse(500, {}));
    fetchMock.mockResolvedValueOnce(makeResponse(500, {}));
    fetchMock.mockResolvedValueOnce(makeResponse(200, { items: [], page: 1, pageSize: 50, total: 0 }));
    fetchMock.mockRejectedValueOnce(new Error("cors"));
    fetchMock.mockResolvedValueOnce(makeResponse(200, { items: [], page: 1, pageSize: 50, total: 0 }));

    const page = await api.listRegistryRecords({
      page: 1,
      pageSize: 1,
      search: "aaa",
      permitType: "Staff",
      zone: "Lot A",
      sortBy: "normalizedPlate",
      sortDirection: "DESC",
    });
    expect(page.ok).toBe(true);
    if (page.ok) {
      expect(page.data.items).toHaveLength(1);
      expect(page.data.items[0]?.normalizedPlate).toBe("AAA100");
    }
    const byExpiry = await api.listRegistryRecords({ page: 1, pageSize: 10 });
    expect(byExpiry.ok).toBe(true);
    if (byExpiry.ok) {
      expect(byExpiry.data.items[0]?.normalizedPlate).toBe("BBB200");
    }

    expect((await api.listRegistryRecords({ page: 2, pageSize: 10, notes: "x", sortDirection: "ASC" })).ok).toBe(true);
    expect(await api.listRegistryRecords({})).toEqual({
      ok: false,
      status: 500,
      message: "Failed to load registry records",
    });
    expect((await api.listRegistryRecords({ permitType: "Staff", zone: "Lot A" })).ok).toBe(true);
    expect(
      (await api.listRegistryRecords({
        search: "AA",
        permitType: "Staff",
        zone: "Lot A",
        notes: "x",
        sortBy: "normalizedPlate",
        sortDirection: "DESC",
      })).ok,
    ).toBe(true);
  });

  it("covers filter options branches", async () => {
    fetchMock
      .mockResolvedValueOnce(makeResponse(200, [{ plate_string: "AAA100", permit_type: "Staff", expiry_date: "2027-05-01T00:00:00.000Z", lot_zone: "Lot A", list_version: 2 }]))
      .mockResolvedValueOnce(makeResponse(500, {}))
      .mockResolvedValueOnce(makeResponse(500, {}))
      .mockRejectedValueOnce(new Error("network"))
      .mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce(makeResponse(200, { permitTypes: ["Staff"], zones: ["Lot A"] }))
      .mockRejectedValueOnce(new Error("network"))
      .mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce(makeResponse(500, {}));

    expect(await api.listRegistryFilterOptions()).toEqual({
      ok: true,
      data: { permitTypes: ["Staff"], zones: ["Lot A"] },
    });
    expect(await api.listRegistryFilterOptions()).toEqual({
      ok: false,
      status: 500,
      message: "Failed to load registry records",
    });
    expect(await api.listRegistryFilterOptions()).toEqual({
      ok: true,
      data: { permitTypes: ["Staff"], zones: ["Lot A"] },
    });
    expect(await api.listRegistryFilterOptions()).toEqual({
      ok: false,
      status: 500,
      message: "Failed to load filter options",
    });
  });

  it("covers get registry record fallbacks", async () => {
    fetchMock
      .mockResolvedValueOnce(makeResponse(200, [{ plate_string: "AAA100", permit_type: "Staff", expiry_date: "2027-05-01T00:00:00.000Z", lot_zone: "Lot A", list_version: 2 }]))
      .mockResolvedValueOnce(makeResponse(500, {}))
      .mockResolvedValueOnce(makeResponse(500, {}))
      .mockRejectedValueOnce(new Error("network"))
      .mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce(makeResponse(200, { id: "abc", jurisdictionId: "j1", normalizedPlate: "ABC", permitType: null, expiryDate: null, zone: null, notes: null, updatedAt: "2026-01-01T00:00:00.000Z" }))
      .mockRejectedValueOnce(new Error("network"))
      .mockRejectedValueOnce(new Error("network"))
      .mockResolvedValueOnce(makeResponse(500, {}));

    expect((await api.getRegistryRecord("AAA100")).ok).toBe(true);
    expect(await api.getRegistryRecord("missing")).toEqual({
      ok: false,
      status: 500,
      message: "Failed to load registry records",
    });
    expect((await api.getRegistryRecord("abc")).ok).toBe(true);
    expect(await api.getRegistryRecord("xyz")).toEqual({ ok: false, status: 500, message: "Record not found" });
  });

  it("covers enforcement and cloud mutation endpoints", async () => {
    fetchMock
      .mockResolvedValueOnce(makeResponse(200, [
        {
          violation_id: "v1",
          raw_ocr_text: "PLATE100",
          confidence_score: 0.9,
          timestamp: "2026-03-30T11:45:00.000Z",
          s3_evidence_uri: "https://example/evidence.jpg",
          s3_plate_uri: "https://example/plate.jpg",
          operator_id: "Device_1",
        },
      ]))
      .mockResolvedValueOnce(makeResponse(200, []))
      .mockResolvedValueOnce(makeResponse(200, [
        {
          violation_id: "v2",
          raw_ocr_text: "PLATE200",
          confidence_score: 0.8,
          timestamp: "2026-03-31T11:45:00.000Z",
          s3_evidence_uri: "https://example/evidence2.jpg",
          s3_plate_uri: "https://example/plate2.jpg",
          operator_id: "Device_2",
        },
      ]))
      .mockResolvedValueOnce(makeResponse(500, {}))
      .mockResolvedValueOnce(makeResponse(200, []))
      .mockResolvedValueOnce(makeResponse(500, {}))
      .mockResolvedValueOnce(makeResponse(200, [
        {
          violation_id: "v1",
          raw_ocr_text: "PLATE100",
          confidence_score: 0.9,
          timestamp: "2026-03-30T11:45:00.000Z",
          s3_evidence_uri: "https://example/evidence.jpg",
          s3_plate_uri: "https://example/plate.jpg",
          operator_id: "Device_1",
        },
      ]))
      .mockResolvedValueOnce(makeResponse(201, { message: "added", version: 1 }))
      .mockResolvedValueOnce(makeResponse(400, { message: "bad add" }))
      .mockResolvedValueOnce(makeResponse(200, { message: "updated", version: 2 }))
      .mockResolvedValueOnce(makeResponse(400, { message: "bad update message" }))
      .mockResolvedValueOnce(makeResponse(400, { detail: "bad update" }))
      .mockResolvedValueOnce(makeResponse(200, { message: "deactivated", version: 3 }))
      .mockResolvedValueOnce(makeResponse(400, { message: "bad deactivate message" }))
      .mockResolvedValueOnce(makeResponse(400, { detail: "bad deactivate detail" }))
      .mockResolvedValueOnce(makeResponse(400, {}, true));

    const list = await api.listEnforcementRecords({ page: 1, pageSize: 10, recordType: "POTENTIAL_VIOLATION", search: "v1" });
    expect(list.ok).toBe(true);
    if (list.ok) {
      expect(list.data.items[0]?.evidenceMetadata.s3PlateUri).toContain("plate.jpg");
    }
    expect(await api.listEnforcementRecords({ recordType: "OTHER" })).toMatchObject({ ok: true, data: { total: 0 } });
    expect(await api.listEnforcementRecords({ recordType: "OTHER" })).toMatchObject({ ok: true, data: { total: 0 } });
    expect(await api.listEnforcementRecords({})).toEqual({ ok: false, status: 500, message: "Failed to load violation evidence" });
    expect(await api.getEnforcementRecord("v9")).toEqual({ ok: false, status: 404, message: "Violation not found" });
    expect(await api.getEnforcementRecord("v1")).toEqual({ ok: false, status: 500, message: "Failed to load violation evidence" });
    expect((await api.getEnforcementRecord("v1")).ok).toBe(true);

    expect((await api.addPlatesToRegistry([{ plate_string: "AAA100", permit_type: "Staff", expiry_date: "2027-01-01", lot_zone: "Lot A" }])).ok).toBe(true);
    expect(await api.addPlatesToRegistry([])).toEqual({ ok: false, status: 400, message: "bad add" });
    expect((await api.updateRegistryPlate({ plate_string: "AAA100", new_permit_type: "Visitor", new_expiry_date: "2027-01-02", new_lot_zone: "Lot B" })).ok).toBe(true);
    expect(await api.updateRegistryPlate({ plate_string: "AAA100", new_permit_type: "Visitor", new_expiry_date: "2027-01-02", new_lot_zone: "Lot B" })).toEqual({
      ok: false,
      status: 400,
      message: "bad update message",
    });
    expect(await api.updateRegistryPlate({ plate_string: "AAA100", new_permit_type: "Visitor", new_expiry_date: "2027-01-02", new_lot_zone: "Lot B" })).toEqual({
      ok: false,
      status: 400,
      message: "bad update",
    });
    expect((await api.deactivateRegistryPlate({ plate_string: "AAA100" })).ok).toBe(true);
    expect(await api.deactivateRegistryPlate({ plate_string: "AAA100" })).toEqual({
      ok: false,
      status: 400,
      message: "bad deactivate message",
    });
    expect(await api.deactivateRegistryPlate({ plate_string: "AAA100" })).toEqual({
      ok: false,
      status: 400,
      message: "bad deactivate detail",
    });
    expect(await api.deactivateRegistryPlate({ plate_string: "AAA100" })).toEqual({
      ok: false,
      status: 400,
      message: "Failed to deactivate plate",
    });
  });

  it("covers audit, version, and exports endpoints", async () => {
    fetchMock
      .mockResolvedValueOnce(makeResponse(200, { items: [], page: 1, pageSize: 50, total: 0 }))
      .mockResolvedValueOnce(makeResponse(500, { detail: "audit fail" }))
      .mockResolvedValueOnce(makeResponse(500, {}, true))
      .mockResolvedValueOnce(makeResponse(200, { id: "a1", actor: null, actionType: "X", targetType: "Y", targetId: null, summary: "s", before: null, after: null, changeSummary: null, redactionApplied: false, redactionNote: null, createdAt: "2026-01-01T00:00:00.000Z" }))
      .mockResolvedValueOnce(makeResponse(404, { detail: "audit missing" }))
      .mockResolvedValueOnce(makeResponse(404, {}, true))
      .mockResolvedValueOnce(makeResponse(200, { items: [], page: 1, pageSize: 50, total: 0 }))
      .mockResolvedValueOnce(makeResponse(500, { detail: "version fail" }))
      .mockResolvedValueOnce(makeResponse(500, {}, true))
      .mockResolvedValueOnce(makeResponse(200, { id: "v1", jurisdictionId: "j1", createdAt: "2026-01-01T00:00:00.000Z", initiatedBy: null, summary: "x", diff: [], metadata: {}, redactionApplied: false, redactionNote: null }))
      .mockResolvedValueOnce(makeResponse(404, { detail: "missing version" }))
      .mockResolvedValueOnce(makeResponse(404, {}, true))
      .mockResolvedValueOnce(makeResponse(202, { id: "e1", exportType: "BOTH", format: "CSV", status: "QUEUED", createdAt: "2026-01-01T00:00:00.000Z", readyAt: null, expiresAt: null, failureReason: null, datasetLayout: "SINGLE_DATASET" }))
      .mockResolvedValueOnce(makeResponse(500, {}, true))
      .mockResolvedValueOnce(makeResponse(200, { exports: [] }))
      .mockResolvedValueOnce(makeResponse(500, { detail: "exports fail" }))
      .mockResolvedValueOnce(makeResponse(500, {}, true))
      .mockResolvedValueOnce(makeResponse(200, { downloadUrl: "https://example/file.csv", expiresAt: "2026-01-01T01:00:00.000Z" }))
      .mockResolvedValueOnce(makeResponse(409, { detail: "not ready yet" }))
      .mockResolvedValueOnce(makeResponse(409, {}, true));

    expect((await api.listAuditLogs({
      page: 2,
      pageSize: 10,
      sortBy: "actionType",
      sortDirection: "DESC",
      dateFrom: "2026-01-01",
      dateTo: "2026-01-02",
      actorUserId: "u1",
      actionType: "RULE_UPDATED",
    })).ok).toBe(true);
    expect(await api.listAuditLogs({})).toEqual({ ok: false, status: 500, message: "audit fail" });
    expect(await api.listAuditLogs({})).toEqual({ ok: false, status: 500, message: "Failed to load audit logs" });
    expect((await api.getAuditLogEntry("a1")).ok).toBe(true);
    expect(await api.getAuditLogEntry("a2")).toEqual({ ok: false, status: 404, message: "audit missing" });
    expect(await api.getAuditLogEntry("a2")).toEqual({ ok: false, status: 404, message: "Audit entry not found" });

    expect((await api.listRegistryVersions({
      page: 2,
      pageSize: 10,
      sortBy: "jurisdictionId",
      sortDirection: "DESC",
      jurisdictionId: "j1",
      dateFrom: "2026-01-01",
      dateTo: "2026-01-02",
      initiatedBy: "u1",
    })).ok).toBe(true);
    expect(await api.listRegistryVersions({})).toEqual({ ok: false, status: 500, message: "version fail" });
    expect(await api.listRegistryVersions({})).toEqual({ ok: false, status: 500, message: "Failed to load registry versions" });
    expect((await api.getRegistryVersion("v1")).ok).toBe(true);
    expect(await api.getRegistryVersion("v2")).toEqual({ ok: false, status: 404, message: "missing version" });
    expect(await api.getRegistryVersion("v2")).toEqual({ ok: false, status: 404, message: "Registry version not found" });

    expect((await api.createExport({ exportType: "BOTH", format: "CSV", filters: { zone: "A" }, allowEmptyExport: true })).ok).toBe(true);
    expect(await api.createExport({ exportType: "EVENTS", format: "XLSX" })).toEqual({
      ok: false,
      status: 500,
      message: "Failed to create export",
    });
    expect((await api.listExports()).ok).toBe(true);
    expect(await api.listExports()).toEqual({ ok: false, status: 500, message: "exports fail" });
    expect(await api.listExports()).toEqual({ ok: false, status: 500, message: "Failed to load exports" });
    expect((await api.getExportDownload("e1")).ok).toBe(true);
    expect(await api.getExportDownload("e2")).toEqual({
      ok: false,
      status: 409,
      message: "not ready yet",
    });
    expect(await api.getExportDownload("e2")).toEqual({
      ok: false,
      status: 409,
      message: "Export is not ready for download",
    });
  });

  it("covers remaining list/detail and mutation message branches", async () => {
    fetchMock
      .mockResolvedValueOnce(makeResponse(200, [
        { plate_string: "ZZZ999", permit_type: "Visitor", expiry_date: "2028-12-31T00:00:00.000Z", lot_zone: "Lot Z", list_version: 1 },
        { plate_string: "AAA111", permit_type: "Staff", expiry_date: "2026-01-01T00:00:00.000Z", lot_zone: "Lot A", list_version: 1 },
      ]))
      .mockResolvedValueOnce(makeResponse(200, [
        { plate_string: "AAA111", permit_type: "Staff", expiry_date: "2026-01-01T00:00:00.000Z", lot_zone: "Lot A", list_version: 1 },
      ]))
      .mockResolvedValueOnce(makeResponse(200, [
        { plate_string: "AAA111", permit_type: "Staff", expiry_date: "2026-01-01T00:00:00.000Z", lot_zone: "Lot A", list_version: 1 },
      ]))
      .mockResolvedValueOnce(makeResponse(400, { detail: "add detail message" }))
      .mockResolvedValueOnce(makeResponse(400, {}, true))
      .mockResolvedValueOnce(makeResponse(500, { detail: "create export detail" }))
      .mockResolvedValueOnce(makeResponse(400, {}, true));

    const sortedByExpiry = await api.listRegistryRecords({ page: 1, pageSize: 10 });
    expect(sortedByExpiry.ok).toBe(true);
    if (sortedByExpiry.ok) {
      expect(sortedByExpiry.data.items[0]?.normalizedPlate).toBe("AAA111");
    }
    const filteredByZone = await api.listRegistryRecords({ page: 1, pageSize: 10, zone: "Lot A" });
    expect(filteredByZone.ok).toBe(true);

    const byNormalizedPlate = await api.getRegistryRecord("AAA111");
    expect(byNormalizedPlate.ok).toBe(true);

    expect(await api.addPlatesToRegistry([])).toEqual({
      ok: false,
      status: 400,
      message: "add detail message",
    });
    expect(await api.addPlatesToRegistry([])).toEqual({
      ok: false,
      status: 400,
      message: "Failed to add plates",
    });
    expect(await api.createExport({ exportType: "EVENTS", format: "CSV" })).toEqual({
      ok: false,
      status: 500,
      message: "create export detail",
    });
    expect(await api.updateRegistryPlate({ plate_string: "AAA111", new_permit_type: "Staff", new_expiry_date: "2027-01-01", new_lot_zone: "Lot A" })).toEqual({
      ok: false,
      status: 400,
      message: "Failed to update plate",
    });
  });

  it("covers listRegistryRecords null-coalescing and default expiry sort branches", async () => {
    fetchMock.mockResolvedValueOnce(
      makeResponse(200, [
        { plate_string: "NULL000", permit_type: null, expiry_date: null, lot_zone: null, list_version: 1 },
        { plate_string: "STAFF01", permit_type: "Staff", expiry_date: "2027-12-31T00:00:00.000Z", lot_zone: "Lot A", list_version: 1 },
        { plate_string: "STAFF00", permit_type: "Staff", expiry_date: "2026-01-01T00:00:00.000Z", lot_zone: "Lot A", list_version: 1 },
      ]),
    );

    const result = await api.listRegistryRecords({ page: 1, pageSize: 10, permitType: "Staff", zone: "Lot A" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.items[0]?.normalizedPlate).toBe("STAFF00");
      expect(result.data.total).toBe(2);
    }

    fetchMock.mockResolvedValueOnce(
      makeResponse(200, [
        { plate_string: "NULL001", permit_type: "Staff", expiry_date: null, lot_zone: "Lot A", list_version: 1 },
        { plate_string: "STAFF02", permit_type: "Staff", expiry_date: "2026-06-01T00:00:00.000Z", lot_zone: "Lot A", list_version: 1 },
      ]),
    );
    const sortedWithNullExpiry = await api.listRegistryRecords({ page: 1, pageSize: 10 });
    expect(sortedWithNullExpiry.ok).toBe(true);

    fetchMock.mockResolvedValueOnce(
      makeResponse(200, [
        { plate_string: "N1", permit_type: "Staff", expiry_date: null, lot_zone: "Lot A", list_version: 1 },
        { plate_string: "N2", permit_type: "Staff", expiry_date: null, lot_zone: "Lot A", list_version: 1 },
      ]),
    );
    const nullOnlyExpiry = await api.listRegistryRecords({ page: 1, pageSize: 10 });
    expect(nullOnlyExpiry.ok).toBe(true);
  });

  it("covers commit 409 fallback message and default page size branch", async () => {
    fetchMock
      .mockResolvedValueOnce(makeResponse(409, { decision: "COMMIT_ACCEPTED_ROWS", status: "FAILED", registryVersionId: null, message: null }))
      .mockResolvedValueOnce(
        makeResponse(200, [
          { plate_string: "Z100", permit_type: "Staff", expiry_date: "2028-01-01T00:00:00.000Z", lot_zone: "Lot A", list_version: 1 },
          { plate_string: "A100", permit_type: "Staff", expiry_date: "2026-01-01T00:00:00.000Z", lot_zone: "Lot A", list_version: 1 },
        ]),
      );

    expect(await api.commitRegistryUpload("up-1", "COMMIT_ACCEPTED_ROWS")).toEqual({
      ok: false,
      status: 409,
      message: "Commit failed",
      data: {
        decision: "COMMIT_ACCEPTED_ROWS",
        status: "FAILED",
        registryVersionId: null,
        message: null,
      },
    });

    const result = await api.listRegistryRecords({ zone: "Lot A" });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.pageSize).toBe(50);
      expect(result.data.items[0]?.normalizedPlate).toBe("A100");
    }

    fetchMock.mockResolvedValueOnce(
      makeResponse(200, [
        { plate_string: "A101", permit_type: "Staff", expiry_date: null, lot_zone: "Lot A", list_version: 1 },
        { plate_string: "A102", permit_type: "Staff", expiry_date: "2026-01-01T00:00:00.000Z", lot_zone: "Lot A", list_version: 1 },
        { plate_string: "B103", permit_type: "Staff", expiry_date: "2027-01-01T00:00:00.000Z", lot_zone: null, list_version: 1 },
      ]),
    );
    const zoneSorted = await api.listRegistryRecords({ zone: "Lot A" });
    expect(zoneSorted.ok).toBe(true);
  });

  it("covers listAllRegistryRecords pagination fallback early-break branch", async () => {
    fetchMock
      .mockResolvedValueOnce(makeResponse(500, {}))
      .mockResolvedValueOnce(
        makeResponse(200, {
          items: [
            {
              id: "A1",
              jurisdictionId: "j1",
              normalizedPlate: "AAA111",
              permitType: "Staff",
              expiryDate: "2027-01-01",
              zone: "Lot A",
              notes: null,
              updatedAt: "2026-01-01T00:00:00.000Z",
            },
          ],
          page: 1,
          pageSize: 500,
          total: 2,
        }),
      )
      .mockResolvedValueOnce(
        makeResponse(200, {
          items: [],
          page: 2,
          pageSize: 500,
          total: 2,
        }),
      );

    const result = await api.listAllRegistryRecords();
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toHaveLength(1);
      expect(result.data[0]?.normalizedPlate).toBe("AAA111");
    }
  });
});
