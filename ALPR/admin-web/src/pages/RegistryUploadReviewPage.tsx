import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { UploadRowResultTable } from "../components/registry/UploadRowResultTable";
import {
  addPlatesToRegistry,
  listAllRegistryRecords,
  normalizePlateKey,
  type CloudRegistryPlateInput,
  commitRegistryUpload,
  getRegistryUpload,
  type RegistryUploadReview,
  type RegistryUploadRowResult,
} from "../services/apiClient";

export function mapAcceptedRowsToCloudPayload(rowResults: RegistryUploadRowResult[]): {
  payload: CloudRegistryPlateInput[];
  skippedCount: number;
  duplicateCount: number;
} {
  const dedupedByPlate = new Map<string, CloudRegistryPlateInput>();
  let seenAcceptedValidCount = 0;
  let skippedCount = 0;

  for (const row of rowResults) {
    if (row.status !== "ACCEPTED") {
      continue;
    }
    if (!row.normalizedPlate || !row.permitType || !row.expiryDate || !row.zone) {
      skippedCount += 1;
      continue;
    }
    seenAcceptedValidCount += 1;
    const normalizedPlate = normalizePlateKey(row.normalizedPlate);
    dedupedByPlate.set(normalizedPlate, {
      plate_string: normalizedPlate,
      permit_type: row.permitType,
      expiry_date: row.expiryDate,
      lot_zone: row.zone,
    });
  }

  const payload = [...dedupedByPlate.values()];
  const duplicateCount = seenAcceptedValidCount - payload.length;
  return { payload, skippedCount, duplicateCount };
}

export function RegistryUploadReviewPage() {
  const { uploadId } = useParams();
  const navigate = useNavigate();
  const [review, setReview] = useState<RegistryUploadReview | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submittingAction, setSubmittingAction] = useState<"commit" | "cancel" | null>(null);

  useEffect(() => {
    if (!uploadId) {
      setMessage("Upload id is missing.");
      setLoading(false);
      return;
    }

    void (async () => {
      const result = await getRegistryUpload(uploadId);
      if (!result.ok) {
        setMessage("Could not load upload review state.");
        setLoading(false);
        return;
      }

      setReview(result.data);
      setLoading(false);
    })();
  }, [uploadId]);

  const sortedRows = useMemo(() => {
    if (!review) {
      return [];
    }
    const getRowIndex = (rowReference: string) => {
      const match = rowReference.match(/(\d+)$/);
      if (!match) {
        return Number.POSITIVE_INFINITY;
      }
      return Number.parseInt(match[1], 10);
    };

    return [...review.rowResults].sort((a, b) => {
      const aIndex = getRowIndex(a.rowReference);
      const bIndex = getRowIndex(b.rowReference);
      if (aIndex !== bIndex) {
        return aIndex - bIndex;
      }
      return a.rowReference.localeCompare(b.rowReference);
    });
  }, [review]);

  async function handleCommit() {
    // This guard is defensive; route wiring only renders commit actions for /registry/uploads/:uploadId/review.
    /* c8 ignore start */
    if (!uploadId) {
      return;
    }
    /* c8 ignore end */
    setSubmitting(true);
    setSubmittingAction("commit");
    setMessage(null);

    const result = await commitRegistryUpload(uploadId, "COMMIT_ACCEPTED_ROWS");
    if (result.ok) {
      const cloudSyncInput = mapAcceptedRowsToCloudPayload(review.rowResults);
      let notice = result.data.message ?? "Commit completed";
      let payloadToSend = cloudSyncInput.payload;
      let existingDuplicateCount = 0;

      if (payloadToSend.length > 0) {
        const existingResult = await listAllRegistryRecords();
        if (existingResult.ok) {
          const existingPlates = new Set(
            existingResult.data.map((item) => normalizePlateKey(item.normalizedPlate)),
          );
          const beforeCount = payloadToSend.length;
          payloadToSend = payloadToSend.filter(
            (item) => !existingPlates.has(normalizePlateKey(item.plate_string)),
          );
          existingDuplicateCount = beforeCount - payloadToSend.length;
        }
      }

      if (payloadToSend.length > 0) {
        try {
          const cloudResult = await addPlatesToRegistry(payloadToSend);
          if (cloudResult.ok) {
            notice = `${notice}. Cloud registry updated (${payloadToSend.length} plate(s)).`;
          } else {
            notice = `${notice}. Local commit succeeded, but cloud update failed: ${cloudResult.message}`;
          }
        } catch {
          notice = `${notice}. Local commit succeeded, but cloud update failed due to a network error.`;
        }
      } else {
        notice = `${notice}. No new cloud rows were sent.`;
      }

      if (cloudSyncInput.skippedCount > 0) {
        notice = `${notice} ${cloudSyncInput.skippedCount} accepted row(s) were skipped because permit type, expiry date, or lot zone was missing.`;
      }
      if (cloudSyncInput.duplicateCount > 0) {
        notice = `${notice} ${cloudSyncInput.duplicateCount} duplicate accepted row(s) were collapsed before cloud update.`;
      }
      if (existingDuplicateCount > 0) {
        notice = `${notice} ${existingDuplicateCount} row(s) already existed and were not re-added.`;
      }

      if (review.mode === "REPLACE") {
        notice = `${notice} Replace mode was applied locally; cloud sync only submitted accepted rows because the cloud API has no bulk replace endpoint.`;
      }

      navigate("/registry/records", {
        replace: true,
        state: { notice },
      });
      setSubmitting(false);
      setSubmittingAction(null);
      return;
    }

    if (result.status === 409 && result.data?.status === "UNKNOWN") {
      setMessage("Commit reached unknown status. Retry or investigate before continuing.");
    } else {
      setMessage(result.message);
    }
    setSubmitting(false);
    setSubmittingAction(null);
  }

  async function handleCancel() {
    // This guard is defensive; route wiring only renders cancel actions for /registry/uploads/:uploadId/review.
    /* c8 ignore start */
    if (!uploadId) {
      return;
    }
    /* c8 ignore end */
    setSubmitting(true);
    setSubmittingAction("cancel");
    const result = await commitRegistryUpload(uploadId, "CANCEL");
    setSubmitting(false);
    setSubmittingAction(null);
    if (result.ok) {
      navigate("/registry/uploads", {
        replace: true,
        state: { notice: result.data.message ?? "Upload cancelled" },
      });
      return;
    }
    setMessage(result.message);
  }

  if (loading) {
    return (
      <main className="card panel">
        <h2>Review Upload</h2>
        <LoadingSpinner label="Loading upload details..." />
      </main>
    );
  }

  if (!review) {
    return (
      <main className="card panel">
        <h2>Review Upload</h2>
        <p role="alert">{message ?? "Unable to load upload."}</p>
      </main>
    );
  }

  return (
    <main className="card panel">
      <h2>Review Upload</h2>
      <p style={{ marginTop: "0.45rem" }}>
        {review.acceptedRows} accepted / {review.rejectedRows} rejected / {review.totalRows} total
      </p>
      <p style={{ marginTop: "0.4rem" }}>{review.duplicateResolution}</p>

      <div style={{ marginTop: "1rem", overflowX: "auto" }}>
        <UploadRowResultTable rows={sortedRows} />
      </div>

      <div className="review-actions">
        <button className="primary-btn" disabled={submitting} onClick={handleCommit} type="button">
          {submittingAction === "commit" ? <LoadingSpinner size="sm" label="Submitting..." /> : "Commit accepted rows"}
        </button>
        <button className="secondary-btn" disabled={submitting} onClick={handleCancel} type="button">
          {submittingAction === "cancel" ? <LoadingSpinner size="sm" label="Submitting..." /> : "Cancel upload"}
        </button>
      </div>

      {message ? (
        <p className="alert" role="alert">
          {message}
        </p>
      ) : null}
    </main>
  );
}
