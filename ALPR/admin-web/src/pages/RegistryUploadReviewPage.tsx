import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { UploadRowResultTable } from "../components/registry/UploadRowResultTable";
import {
  commitRegistryUpload,
  getRegistryUpload,
  type RegistryUploadReview,
} from "../services/apiClient";

export function RegistryUploadReviewPage() {
  const { uploadId } = useParams();
  const navigate = useNavigate();
  const [review, setReview] = useState<RegistryUploadReview | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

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
    if (!uploadId) {
      return;
    }
    setSubmitting(true);
    setMessage(null);

    const result = await commitRegistryUpload(uploadId, "COMMIT_ACCEPTED_ROWS");
    if (result.ok) {
      navigate("/registry/records", {
        replace: true,
        state: { notice: result.data.message ?? "Commit completed" },
      });
      setSubmitting(false);
      return;
    }

    if (result.status === 409 && result.data?.status === "UNKNOWN") {
      setMessage("Commit reached unknown status. Retry or investigate before continuing.");
    } else {
      setMessage(result.message);
    }
    setSubmitting(false);
  }

  async function handleCancel() {
    if (!uploadId) {
      return;
    }
    setSubmitting(true);
    const result = await commitRegistryUpload(uploadId, "CANCEL");
    setSubmitting(false);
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
        <p>Loading upload details...</p>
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
          Commit accepted rows
        </button>
        <button className="secondary-btn" disabled={submitting} onClick={handleCancel} type="button">
          Cancel upload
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
