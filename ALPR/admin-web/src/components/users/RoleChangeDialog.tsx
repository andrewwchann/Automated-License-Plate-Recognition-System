import { useMemo, useState } from "react";
import type { ManageableUser, UserRole } from "../../services/apiClient";

interface RoleChangeDialogProps {
  user: ManageableUser;
  actingUserId: string;
  onCancel: () => void;
  onConfirm: (role: UserRole) => Promise<void>;
}

export function RoleChangeDialog({ user, actingUserId, onCancel, onConfirm }: RoleChangeDialogProps) {
  const [nextRole, setNextRole] = useState<UserRole>(
    user.role === "ADMIN" ? "OPERATOR" : "ADMIN",
  );
  const [saving, setSaving] = useState(false);

  const isSelf = useMemo(() => user.id === actingUserId, [actingUserId, user.id]);

  async function handleConfirm() {
    setSaving(true);
    await onConfirm(nextRole);
    setSaving(false);
  }

  return (
    <section className="card panel role-dialog" aria-label={`Change role for ${user.email}`}>
      <h3>Change Role</h3>
      <p style={{ marginTop: "0.45rem", marginBottom: "0.9rem" }}>
        {user.email} is currently <strong>{user.role}</strong>.
      </p>
      <label className="field-label" htmlFor="role-change-select">
        New role
      </label>
      <select
        className="field-input"
        id="role-change-select"
        value={nextRole}
        onChange={(event) => setNextRole(event.target.value as UserRole)}
        disabled={isSelf || saving}
      >
        <option value="ADMIN">ADMIN</option>
        <option value="OPERATOR">OPERATOR</option>
      </select>
      {isSelf ? <p className="alert">You cannot change your own role.</p> : null}
      <p style={{ marginTop: "0.65rem" }}>
        Changes apply on the affected user&apos;s next login.
      </p>
      <div className="dialog-actions">
        <button className="secondary-btn" type="button" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button
          className="primary-btn"
          type="button"
          onClick={() => void handleConfirm()}
          disabled={isSelf || saving}
        >
          {saving ? "Saving..." : "Save role"}
        </button>
      </div>
    </section>
  );
}
