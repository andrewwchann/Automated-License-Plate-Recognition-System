export type SessionStatus = "ACTIVE" | "DENIED_NON_ADMIN";
export type UserRole = "ADMIN" | "OPERATOR";

export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface LoginResponse {
  user: {
    id: string;
    email: string;
    displayName: string;
    status: string;
    mfaEnabled: boolean;
  };
  role: UserRole;
  sessionStatus: SessionStatus;
  redirectTo: string | null;
}

export type RegistryUpdateMode = "REPLACE" | "MERGE";
export type RegistryRowStatus = "ACCEPTED" | "REJECTED";
export type RegistryUploadStatus = "PARSED" | "REVIEW_READY" | "FAILED" | "UNKNOWN";
export type RegistryCommitDecision = "COMMIT_ACCEPTED_ROWS" | "CANCEL";
export type RegistryCommitStatus = "COMMITTED" | "CANCELLED" | "FAILED" | "UNKNOWN";

export interface RegistryUploadRowResult {
  rowReference: string;
  status: RegistryRowStatus;
  rawPlate: string;
  normalizedPlate: string | null;
  permitType: string | null;
  expiryDate: string | null;
  zone: string | null;
  notes: string | null;
  rejectionReason: string | null;
  normalizationChanged: boolean;
  normalizedBefore: string | null;
  normalizedAfter: string | null;
}

export interface RegistryUploadReview {
  id: string;
  jurisdictionId: string;
  mode: RegistryUpdateMode;
  status: RegistryUploadStatus;
  totalRows: number;
  acceptedRows: number;
  rejectedRows: number;
  duplicateResolution: string;
  rowResults: RegistryUploadRowResult[];
}

export interface RegistryCommitResult {
  decision: RegistryCommitDecision;
  status: RegistryCommitStatus;
  registryVersionId: string | null;
  message: string | null;
}

export interface JurisdictionOption {
  id: string;
  code: string;
  name: string;
  status: string;
}

export interface ConstraintSet {
  id: string;
  allowedCharacters: string[];
  forbiddenSubstitutionGroups: string[][];
  syncStatus: "SYNCED" | "PENDING_SYNC";
  version: number;
}

export interface FormatRuleSet {
  id: string;
  minLength: number;
  maxLength: number;
  patterns: string[];
  syncStatus: "SYNCED" | "PENDING_SYNC";
  version: number;
}

export interface ManageableUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  status: "ACTIVE" | "DISABLED";
}

export interface UserRoleChangeResult {
  user: ManageableUser;
  effectiveOnNextLogin: boolean;
  message: string | null;
}

export interface UserCreatePayload {
  email: string;
  displayName: string;
  role: UserRole;
  password: string;
}

export interface UserCreateResult {
  user: ManageableUser;
  message: string | null;
}

export interface RegistryRecord {
  id: string;
  jurisdictionId: string;
  normalizedPlate: string;
  permitType: string | null;
  expiryDate: string | null;
  zone: string | null;
  notes: string | null;
  updatedAt: string;
}

export interface RegistryRecordPage {
  items: RegistryRecord[];
  page: number;
  pageSize: number;
  total: number;
}

export interface RegistryFilterOptions {
  permitTypes: string[];
  zones: string[];
}

export interface EnforcementRecord {
  id: string;
  recordType: string;
  recognizedPlate: string;
  normalizedPlate: string;
  status: string;
  capturedAt: string;
  confidence: number;
  location: string | null;
  evidenceMetadata: Record<string, string>;
  redactionApplied: boolean;
}

export interface CloudViolation {
  violation_id: string;
  raw_ocr_text: string;
  confidence_score: number;
  timestamp: string;
  s3_evidence_uri: string;
  s3_plate_uri: string;
  operator_id: string;
}

export interface CloudRegistryPlateInput {
  plate_string: string;
  permit_type: string;
  expiry_date: string;
  lot_zone: string;
}

export interface CloudRegistryUpdatePayload {
  plate_string: string;
  new_permit_type: string;
  new_expiry_date: string;
  new_lot_zone: string;
}

export interface CloudRegistryDeletePayload {
  plate_string: string;
}

export interface CloudRegistryMutationResponse {
  message: string;
  version: number;
}

export interface EnforcementRecordPage {
  items: EnforcementRecord[];
  page: number;
  pageSize: number;
  total: number;
}

export interface AuditActor {
  id: string | null;
  email: string | null;
  displayName: string | null;
}

export interface AuditLogEntry {
  id: string;
  actor: AuditActor | null;
  actionType: string;
  targetType: string;
  targetId: string | null;
  summary: string;
  before: Record<string, string> | null;
  after: Record<string, string> | null;
  changeSummary: Array<Record<string, string>> | null;
  redactionApplied: boolean;
  redactionNote: string | null;
  createdAt: string;
}

export interface AuditLogPage {
  items: AuditLogEntry[];
  page: number;
  pageSize: number;
  total: number;
}

export interface RegistryVersionSummary {
  id: string;
  jurisdictionId: string;
  createdAt: string;
  initiatedBy: AuditActor | null;
  summary: string;
}

export interface RegistryVersionDetail extends RegistryVersionSummary {
  diff: Array<Record<string, string>>;
  metadata: Record<string, string>;
  redactionApplied: boolean;
  redactionNote: string | null;
}

export interface RegistryVersionPage {
  items: RegistryVersionSummary[];
  page: number;
  pageSize: number;
  total: number;
}

export type ExportType = "EVENTS" | "VIOLATIONS" | "BOTH";
export type ExportFormat = "CSV" | "XLSX";
export type ExportStatus = "QUEUED" | "PROCESSING" | "READY" | "FAILED" | "EXPIRED";
export type ExportDatasetLayout = "SINGLE_DATASET" | "SEPARATE_DATASETS";

export interface ExportJob {
  id: string;
  exportType: ExportType;
  format: ExportFormat;
  status: ExportStatus;
  createdAt: string;
  readyAt: string | null;
  expiresAt: string | null;
  failureReason: string | null;
  datasetLayout: ExportDatasetLayout;
}

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";
/* c8 ignore start -- branch depends on build-time DEV flag in the test runner */
const defaultCloudApiBaseUrl = import.meta.env.DEV
  ? "/alpr-cloud-api"
  : "https://lrxxawq4kk.execute-api.us-east-1.amazonaws.com";
/* c8 ignore stop */
const cloudApiBaseUrl =
  import.meta.env.VITE_ALPR_CLOUD_API_BASE_URL ??
  defaultCloudApiBaseUrl;

export function normalizePlateKey(value: string): string {
  return value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export async function login(
  payload: LoginRequest,
): Promise<
  { ok: true; data: LoginResponse } | { ok: false; status: number; message: string; data?: LoginResponse }
> {
  const response = await fetch(`${baseUrl}/auth/login`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (response.status === 200 || response.status === 403) {
    const data = (await response.json()) as LoginResponse;
    if (response.status === 200) {
      return { ok: true, data };
    }
    return {
      ok: false,
      status: 403,
      message: "Only admins can access this portal.",
      data,
    };
  }

  return { ok: false, status: response.status, message: "Invalid credentials." };
}

export async function listJurisdictions(): Promise<
  { ok: true; data: JurisdictionOption[] } | { ok: false; status: number; message: string }
> {
  const response = await fetch(`${baseUrl}/jurisdictions`, {
    method: "GET",
    credentials: "include",
  });
  if (response.status === 200) {
    const payload = (await response.json()) as { items: JurisdictionOption[] };
    return { ok: true, data: payload.items };
  }
  return { ok: false, status: response.status, message: "Failed to load jurisdictions" };
}

export async function getJurisdictionConstraints(
  jurisdictionId: string,
): Promise<{ ok: true; data: ConstraintSet } | { ok: false; status: number; message: string }> {
  const response = await fetch(`${baseUrl}/jurisdictions/${jurisdictionId}/constraints`, {
    method: "GET",
    credentials: "include",
  });
  if (response.status === 200) {
    return { ok: true, data: (await response.json()) as ConstraintSet };
  }
  const body = (await response.json().catch(() => null)) as { detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.detail ?? "Failed to load constraints",
  };
}

export async function saveJurisdictionConstraints(
  jurisdictionId: string,
  payload: Pick<ConstraintSet, "allowedCharacters" | "forbiddenSubstitutionGroups">,
): Promise<{ ok: true; data: ConstraintSet } | { ok: false; status: number; message: string }> {
  const response = await fetch(`${baseUrl}/jurisdictions/${jurisdictionId}/constraints`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (response.status === 200) {
    return { ok: true, data: (await response.json()) as ConstraintSet };
  }
  const body = (await response.json().catch(() => null)) as { detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.detail ?? "Failed to save constraints",
  };
}

export async function getJurisdictionFormatRules(
  jurisdictionId: string,
): Promise<{ ok: true; data: FormatRuleSet } | { ok: false; status: number; message: string }> {
  const response = await fetch(`${baseUrl}/jurisdictions/${jurisdictionId}/format-rules`, {
    method: "GET",
    credentials: "include",
  });
  if (response.status === 200) {
    return { ok: true, data: (await response.json()) as FormatRuleSet };
  }
  const body = (await response.json().catch(() => null)) as { detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.detail ?? "Failed to load format rules",
  };
}

export async function saveJurisdictionFormatRules(
  jurisdictionId: string,
  payload: Pick<FormatRuleSet, "minLength" | "maxLength" | "patterns">,
): Promise<{ ok: true; data: FormatRuleSet } | { ok: false; status: number; message: string }> {
  const response = await fetch(`${baseUrl}/jurisdictions/${jurisdictionId}/format-rules`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (response.status === 200) {
    return { ok: true, data: (await response.json()) as FormatRuleSet };
  }
  const body = (await response.json().catch(() => null)) as { detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.detail ?? "Failed to save format rules",
  };
}

export async function listUsers(): Promise<
  { ok: true; data: ManageableUser[] } | { ok: false; status: number; message: string }
> {
  const response = await fetch(`${baseUrl}/users`, {
    method: "GET",
    credentials: "include",
  });
  if (response.status === 200) {
    const payload = (await response.json()) as { users: ManageableUser[] };
    return { ok: true, data: payload.users };
  }
  const body = (await response.json().catch(() => null)) as { detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.detail ?? "Failed to load users",
  };
}

export async function changeUserRole(params: {
  userId: string;
  role: UserRole;
  actingUserId: string;
}): Promise<{ ok: true; data: UserRoleChangeResult } | { ok: false; status: number; message: string }> {
  const response = await fetch(`${baseUrl}/users/${params.userId}/role`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-Acting-User-Id": params.actingUserId,
    },
    body: JSON.stringify({ role: params.role }),
  });
  if (response.status === 200) {
    return { ok: true, data: (await response.json()) as UserRoleChangeResult };
  }
  const body = (await response.json().catch(() => null)) as { detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.detail ?? "Failed to change user role",
  };
}

export async function createUser(params: {
  payload: UserCreatePayload;
  actingUserId: string;
}): Promise<{ ok: true; data: UserCreateResult } | { ok: false; status: number; message: string }> {
  const response = await fetch(`${baseUrl}/users`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-Acting-User-Id": params.actingUserId,
    },
    body: JSON.stringify(params.payload),
  });
  if (response.status === 201) {
    return { ok: true, data: (await response.json()) as UserCreateResult };
  }
  const body = (await response.json().catch(() => null)) as { detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.detail ?? "Failed to create user",
  };
}

export async function createRegistryUpload(params: {
  jurisdictionId: string;
  mode: RegistryUpdateMode;
  file: File;
}): Promise<{ ok: true; data: RegistryUploadReview } | { ok: false; status: number; message: string }> {
  const formData = new FormData();
  formData.set("jurisdictionId", params.jurisdictionId);
  formData.set("mode", params.mode);
  formData.set("file", params.file);

  const response = await fetch(`${baseUrl}/registry/uploads`, {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  if (response.status === 201) {
    return { ok: true, data: (await response.json()) as RegistryUploadReview };
  }

  const body = (await response.json().catch(() => null)) as { detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.detail ?? "Upload failed",
  };
}

export async function getRegistryUpload(
  uploadId: string,
): Promise<{ ok: true; data: RegistryUploadReview } | { ok: false; status: number; message: string }> {
  const response = await fetch(`${baseUrl}/registry/uploads/${uploadId}`, {
    method: "GET",
    credentials: "include",
  });

  if (response.status === 200) {
    return { ok: true, data: (await response.json()) as RegistryUploadReview };
  }

  return { ok: false, status: response.status, message: "Upload not found" };
}

export async function commitRegistryUpload(
  uploadId: string,
  decision: RegistryCommitDecision,
): Promise<{ ok: true; data: RegistryCommitResult } | { ok: false; status: number; message: string; data?: RegistryCommitResult }> {
  const response = await fetch(`${baseUrl}/registry/uploads/${uploadId}/commit`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ decision }),
  });

  if (response.status === 200) {
    return { ok: true, data: (await response.json()) as RegistryCommitResult };
  }

  const data = (await response.json().catch(() => null)) as RegistryCommitResult | { detail?: string } | null;
  if (response.status === 409 && data && "status" in data) {
    return {
      ok: false,
      status: 409,
      message: data.message ?? "Commit failed",
      data,
    };
  }

  return {
    ok: false,
    status: response.status,
    message: data && "detail" in data && data.detail ? data.detail : "Commit failed",
  };
}

export async function listRegistryRecords(params: {
  page?: number;
  pageSize?: number;
  search?: string;
  permitType?: string;
  zone?: string;
  notes?: string;
  sortBy?: "expiryDate" | "normalizedPlate";
  sortDirection?: "ASC" | "DESC";
}): Promise<{ ok: true; data: RegistryRecordPage } | { ok: false; status: number; message: string }> {
  try {
    const response = await fetch(`${cloudApiBaseUrl}/sync?version=0`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    if (response.status === 200) {
      const payload = (await response.json()) as Array<{
        plate_string: string;
        permit_type: string | null;
        expiry_date: string | null;
        lot_zone: string | null;
        list_version: number;
      }>;
      const searchTerm = params.search?.trim().toUpperCase();
      const requestedPage = params.page ?? 1;
      const requestedPageSize = params.pageSize ?? 50;

      let items: RegistryRecord[] = payload.map((item) => ({
        id: item.plate_string,
        jurisdictionId: "cloud-sync",
        normalizedPlate: item.plate_string,
        permitType: item.permit_type,
        expiryDate: item.expiry_date ? item.expiry_date.slice(0, 10) : null,
        zone: item.lot_zone,
        notes: null,
        updatedAt: item.expiry_date ?? new Date().toISOString(),
      }));

      if (searchTerm) {
        items = items.filter((item) => item.normalizedPlate.toUpperCase().includes(searchTerm));
      }
      if (params.permitType) {
        items = items.filter((item) => (item.permitType ?? "") === params.permitType);
      }
      if (params.zone) {
        items = items.filter((item) => (item.zone ?? "") === params.zone);
      }

      const direction = params.sortDirection === "DESC" ? -1 : 1;
      if (params.sortBy === "normalizedPlate") {
        items.sort((a, b) => a.normalizedPlate.localeCompare(b.normalizedPlate) * direction);
      } else {
        items.sort((a, b) => (a.expiryDate ?? "").localeCompare(b.expiryDate ?? "") * direction);
      }

      const start = (requestedPage - 1) * requestedPageSize;
      const paged = items.slice(start, start + requestedPageSize);
      return {
        ok: true,
        data: {
          items: paged,
          page: requestedPage,
          pageSize: requestedPageSize,
          total: items.length,
        },
      };
    }
  } catch {
    // Browser CORS/network failures fall through to backend records API.
  }

  const query = new URLSearchParams();
  query.set("page", String(params.page ?? 1));
  query.set("pageSize", String(params.pageSize ?? 50));
  if (params.search) {
    query.set("search", params.search);
  }
  if (params.permitType) {
    query.set("permitType", params.permitType);
  }
  if (params.zone) {
    query.set("zone", params.zone);
  }
  if (params.notes) {
    query.set("notes", params.notes);
  }
  if (params.sortBy) {
    query.set("sortBy", params.sortBy);
  }
  if (params.sortDirection) {
    query.set("sortDirection", params.sortDirection);
  }

  const fallbackResponse = await fetch(`${baseUrl}/registry/records?${query.toString()}`, {
    method: "GET",
    credentials: "include",
  });
  if (fallbackResponse.status === 200) {
    return { ok: true, data: (await fallbackResponse.json()) as RegistryRecordPage };
  }
  return { ok: false, status: fallbackResponse.status, message: "Failed to load registry records" };
}

export async function listAllRegistryRecords(): Promise<
  { ok: true; data: RegistryRecord[] } | { ok: false; status: number; message: string }
> {
  try {
    const response = await fetch(`${cloudApiBaseUrl}/sync?version=0`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    if (response.status === 200) {
      const payload = (await response.json()) as Array<{
        plate_string: string;
        permit_type: string | null;
        expiry_date: string | null;
        lot_zone: string | null;
      }>;
      const items: RegistryRecord[] = payload.map((item) => ({
        id: item.plate_string,
        jurisdictionId: "cloud-sync",
        normalizedPlate: item.plate_string,
        permitType: item.permit_type,
        expiryDate: item.expiry_date ? item.expiry_date.slice(0, 10) : null,
        zone: item.lot_zone,
        notes: null,
        updatedAt: item.expiry_date ?? new Date().toISOString(),
      }));
      return { ok: true, data: items };
    }
  } catch {
    // Browser CORS/network failures fall through to backend records API.
  }

  const pageSize = 500;
  let page = 1;
  const allItems: RegistryRecord[] = [];
  let total = Number.POSITIVE_INFINITY;

  while (allItems.length < total) {
    const query = new URLSearchParams();
    query.set("page", String(page));
    query.set("pageSize", String(pageSize));
    query.set("sortBy", "normalizedPlate");
    query.set("sortDirection", "ASC");

    const response = await fetch(`${baseUrl}/registry/records?${query.toString()}`, {
      method: "GET",
      credentials: "include",
    });

    if (response.status !== 200) {
      return { ok: false, status: response.status, message: "Failed to load registry records" };
    }

    const payload = (await response.json()) as RegistryRecordPage;
    allItems.push(...payload.items);
    total = payload.total;

    if (payload.items.length === 0) {
      break;
    }
    page += 1;
  }

  return { ok: true, data: allItems };
}

export async function listRegistryFilterOptions(): Promise<
  { ok: true; data: RegistryFilterOptions } | { ok: false; status: number; message: string }
> {
  try {
    const result = await listRegistryRecords({ pageSize: 5000, sortBy: "normalizedPlate" });
    if (!result.ok) {
      return { ok: false, status: result.status, message: result.message };
    }
    const permitTypes = [...new Set(result.data.items.map((item) => item.permitType).filter(Boolean) as string[])];
    const zones = [...new Set(result.data.items.map((item) => item.zone).filter(Boolean) as string[])];
    return { ok: true, data: { permitTypes, zones } };
  } catch {
    const response = await fetch(`${baseUrl}/registry/records/filter-options`, {
      method: "GET",
      credentials: "include",
    });
    if (response.status === 200) {
      return { ok: true, data: (await response.json()) as RegistryFilterOptions };
    }
    return { ok: false, status: response.status, message: "Failed to load filter options" };
  }
}

export async function getRegistryRecord(
  recordId: string,
): Promise<{ ok: true; data: RegistryRecord } | { ok: false; status: number; message: string }> {
  try {
    const result = await listAllRegistryRecords();
    if (!result.ok) {
      return { ok: false, status: result.status, message: result.message };
    }
    // `id` and `normalizedPlate` are identical for current cloud-backed records.
    /* c8 ignore next */
    const requestedKey = normalizePlateKey(recordId);
    const record = result.data.find(
      (item) =>
        normalizePlateKey(item.id) === requestedKey || normalizePlateKey(item.normalizedPlate) === requestedKey,
    );
    if (record) {
      return { ok: true, data: record };
    }
  } catch {
    // Fall through to backend detail endpoint.
  }
  const response = await fetch(`${baseUrl}/registry/records/${recordId}`, {
    method: "GET",
    credentials: "include",
  });
  if (response.status === 200) {
    return { ok: true, data: (await response.json()) as RegistryRecord };
  }
  return { ok: false, status: response.status, message: "Record not found" };
}

export async function listEnforcementRecords(params: {
  page?: number;
  pageSize?: number;
  recordType?: string;
  search?: string;
}): Promise<{ ok: true; data: EnforcementRecordPage } | { ok: false; status: number; message: string }> {
  const response = await fetch(`${cloudApiBaseUrl}/violations`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  if (response.status === 200) {
    const violations = (await response.json()) as CloudViolation[];
    const searchTerm = params.search?.trim().toUpperCase();
    const filtered = violations.filter((violation) => {
      if (params.recordType && params.recordType !== "POTENTIAL_VIOLATION") {
        return false;
      }
      if (!searchTerm) {
        return true;
      }
      return (
        violation.raw_ocr_text.toUpperCase().includes(searchTerm) ||
        violation.violation_id.toUpperCase().includes(searchTerm)
      );
    });
    const requestedPage = params.page ?? 1;
    const requestedPageSize = params.pageSize ?? 25;
    const start = (requestedPage - 1) * requestedPageSize;
    const pageItems = filtered.slice(start, start + requestedPageSize).map((violation) => ({
      id: violation.violation_id,
      recordType: "POTENTIAL_VIOLATION",
      recognizedPlate: violation.raw_ocr_text,
      normalizedPlate: violation.raw_ocr_text,
      status: "UNAUTHORIZED",
      capturedAt: violation.timestamp,
      confidence: violation.confidence_score,
      location: null,
      evidenceMetadata: {
        s3EvidenceUri: violation.s3_evidence_uri,
        s3PlateUri: violation.s3_plate_uri,
        operatorId: violation.operator_id,
      },
      redactionApplied: false,
    }));
    return {
      ok: true,
      data: {
        items: pageItems,
        page: requestedPage,
        pageSize: requestedPageSize,
        total: filtered.length,
      },
    };
  }
  return { ok: false, status: response.status, message: "Failed to load violation evidence" };
}

export async function getEnforcementRecord(
  recordId: string,
): Promise<{ ok: true; data: EnforcementRecord } | { ok: false; status: number; message: string }> {
  const result = await listEnforcementRecords({});
  if (!result.ok) {
    return { ok: false, status: result.status, message: result.message };
  }
  const matched = result.data.items.find((item) => item.id === recordId);
  if (!matched) {
    return { ok: false, status: 404, message: "Violation not found" };
  }
  return { ok: true, data: matched };
}

export async function addPlatesToRegistry(
  payload: CloudRegistryPlateInput[],
): Promise<{ ok: true; data: CloudRegistryMutationResponse } | { ok: false; status: number; message: string }> {
  const response = await fetch(`${cloudApiBaseUrl}/update`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (response.status === 201) {
    return { ok: true, data: (await response.json()) as CloudRegistryMutationResponse };
  }

  const body = (await response.json().catch(() => null)) as { message?: string; detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.message ?? body?.detail ?? "Failed to add plates",
  };
}

export async function updateRegistryPlate(
  payload: CloudRegistryUpdatePayload,
): Promise<{ ok: true; data: CloudRegistryMutationResponse } | { ok: false; status: number; message: string }> {
  const response = await fetch(`${cloudApiBaseUrl}/registry`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (response.status === 200) {
    return { ok: true, data: (await response.json()) as CloudRegistryMutationResponse };
  }

  const body = (await response.json().catch(() => null)) as { message?: string; detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.message ?? body?.detail ?? "Failed to update plate",
  };
}

export async function deactivateRegistryPlate(
  payload: CloudRegistryDeletePayload,
): Promise<{ ok: true; data: CloudRegistryMutationResponse } | { ok: false; status: number; message: string }> {
  const response = await fetch(`${cloudApiBaseUrl}/registry`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (response.status === 200) {
    return { ok: true, data: (await response.json()) as CloudRegistryMutationResponse };
  }

  const body = (await response.json().catch(() => null)) as { message?: string; detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.message ?? body?.detail ?? "Failed to deactivate plate",
  };
}

export async function listAuditLogs(params: {
  page?: number;
  pageSize?: number;
  sortBy?: "createdAt" | "actionType";
  sortDirection?: "ASC" | "DESC";
  dateFrom?: string;
  dateTo?: string;
  actorUserId?: string;
  actionType?: string;
}): Promise<{ ok: true; data: AuditLogPage } | { ok: false; status: number; message: string }> {
  const query = new URLSearchParams();
  query.set("page", String(params.page ?? 1));
  query.set("pageSize", String(params.pageSize ?? 50));
  if (params.sortBy) {
    query.set("sortBy", params.sortBy);
  }
  if (params.sortDirection) {
    query.set("sortDirection", params.sortDirection);
  }
  if (params.dateFrom) {
    query.set("dateFrom", params.dateFrom);
  }
  if (params.dateTo) {
    query.set("dateTo", params.dateTo);
  }
  if (params.actorUserId) {
    query.set("actorUserId", params.actorUserId);
  }
  if (params.actionType) {
    query.set("actionType", params.actionType);
  }

  const response = await fetch(`${baseUrl}/audit-logs?${query.toString()}`, {
    method: "GET",
    credentials: "include",
  });
  if (response.status === 200) {
    return { ok: true, data: (await response.json()) as AuditLogPage };
  }
  const body = (await response.json().catch(() => null)) as { detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.detail ?? "Failed to load audit logs",
  };
}

export async function getAuditLogEntry(
  entryId: string,
): Promise<{ ok: true; data: AuditLogEntry } | { ok: false; status: number; message: string }> {
  const response = await fetch(`${baseUrl}/audit-logs/${entryId}`, {
    method: "GET",
    credentials: "include",
  });
  if (response.status === 200) {
    return { ok: true, data: (await response.json()) as AuditLogEntry };
  }
  const body = (await response.json().catch(() => null)) as { detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.detail ?? "Audit entry not found",
  };
}

export async function listRegistryVersions(params: {
  page?: number;
  pageSize?: number;
  sortBy?: "createdAt" | "jurisdictionId";
  sortDirection?: "ASC" | "DESC";
  jurisdictionId?: string;
  dateFrom?: string;
  dateTo?: string;
  initiatedBy?: string;
}): Promise<{ ok: true; data: RegistryVersionPage } | { ok: false; status: number; message: string }> {
  const query = new URLSearchParams();
  query.set("page", String(params.page ?? 1));
  query.set("pageSize", String(params.pageSize ?? 50));
  if (params.sortBy) {
    query.set("sortBy", params.sortBy);
  }
  if (params.sortDirection) {
    query.set("sortDirection", params.sortDirection);
  }
  if (params.jurisdictionId) {
    query.set("jurisdictionId", params.jurisdictionId);
  }
  if (params.dateFrom) {
    query.set("dateFrom", params.dateFrom);
  }
  if (params.dateTo) {
    query.set("dateTo", params.dateTo);
  }
  if (params.initiatedBy) {
    query.set("initiatedBy", params.initiatedBy);
  }

  const response = await fetch(`${baseUrl}/registry/versions?${query.toString()}`, {
    method: "GET",
    credentials: "include",
  });
  if (response.status === 200) {
    return { ok: true, data: (await response.json()) as RegistryVersionPage };
  }
  const body = (await response.json().catch(() => null)) as { detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.detail ?? "Failed to load registry versions",
  };
}

export async function getRegistryVersion(
  versionId: string,
): Promise<{ ok: true; data: RegistryVersionDetail } | { ok: false; status: number; message: string }> {
  const response = await fetch(`${baseUrl}/registry/versions/${versionId}`, {
    method: "GET",
    credentials: "include",
  });
  if (response.status === 200) {
    return { ok: true, data: (await response.json()) as RegistryVersionDetail };
  }
  const body = (await response.json().catch(() => null)) as { detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.detail ?? "Registry version not found",
  };
}

export async function createExport(params: {
  exportType: ExportType;
  format: ExportFormat;
  filters?: Record<string, string>;
  allowEmptyExport?: boolean;
}): Promise<{ ok: true; data: ExportJob } | { ok: false; status: number; message: string }> {
  const response = await fetch(`${baseUrl}/exports`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      exportType: params.exportType,
      format: params.format,
      filters: params.filters ?? {},
      allowEmptyExport: params.allowEmptyExport ?? false,
    }),
  });
  if (response.status === 202) {
    return { ok: true, data: (await response.json()) as ExportJob };
  }
  const body = (await response.json().catch(() => null)) as { detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.detail ?? "Failed to create export",
  };
}

export async function listExports(): Promise<
  { ok: true; data: ExportJob[] } | { ok: false; status: number; message: string }
> {
  const response = await fetch(`${baseUrl}/exports`, {
    method: "GET",
    credentials: "include",
  });
  if (response.status === 200) {
    const payload = (await response.json()) as { exports: ExportJob[] };
    return { ok: true, data: payload.exports };
  }
  const body = (await response.json().catch(() => null)) as { detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.detail ?? "Failed to load exports",
  };
}

export async function getExportDownload(
  exportId: string,
): Promise<{ ok: true; data: { downloadUrl: string; expiresAt: string } } | { ok: false; status: number; message: string }> {
  const response = await fetch(`${baseUrl}/exports/${exportId}/download`, {
    method: "GET",
    credentials: "include",
  });
  if (response.status === 200) {
    return { ok: true, data: (await response.json()) as { downloadUrl: string; expiresAt: string } };
  }
  const body = (await response.json().catch(() => null)) as { detail?: string } | null;
  return {
    ok: false,
    status: response.status,
    message: body?.detail ?? "Export is not ready for download",
  };
}
