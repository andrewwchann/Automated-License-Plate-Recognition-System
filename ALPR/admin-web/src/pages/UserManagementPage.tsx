import { FormEvent, useEffect, useMemo, useState } from "react";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { RoleChangeDialog } from "../components/users/RoleChangeDialog";
import { loadAuthSession } from "../lib/auth";
import {
  changeUserRole,
  createUser,
  listUsers,
  type ManageableUser,
  type UserCreatePayload,
  type UserRole,
} from "../services/apiClient";

const emptyNewUser: UserCreatePayload = {
  email: "",
  displayName: "",
  role: "OPERATOR",
  password: "",
};

export function UserManagementPage() {
  const [users, setUsers] = useState<ManageableUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<ManageableUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [newUser, setNewUser] = useState<UserCreatePayload>(emptyNewUser);
  const authSession = useMemo(() => loadAuthSession(), []);
  const actingUserId = authSession?.user.id ?? "";

  async function refreshUsers() {
    const result = await listUsers();
    if (!result.ok) {
      setError(result.message);
      setLoading(false);
      return;
    }
    setUsers(result.data);
    setError(null);
    setLoading(false);
  }

  useEffect(() => {
    void refreshUsers();
  }, []);

  async function handleRoleChange(nextRole: UserRole) {
    if (!selectedUser || !actingUserId) {
      return;
    }
    const result = await changeUserRole({
      userId: selectedUser.id,
      role: nextRole,
      actingUserId,
    });
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setUsers((currentUsers) =>
      currentUsers.map((user) =>
        user.id === selectedUser.id ? result.data.user : user,
      ),
    );
    setNotice(result.data.message ?? "Role change saved.");
    setSelectedUser(null);
    setError(null);
  }

  async function handleCreateUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!actingUserId) {
      setError("Missing admin session context.");
      return;
    }
    if (
      !newUser.email.trim() ||
      !newUser.displayName.trim() ||
      !newUser.password.trim()
    ) {
      setError("Email, display name, role, and password are required.");
      return;
    }
    setCreating(true);
    setError(null);
    setNotice(null);

    const result = await createUser({
      payload: {
        email: newUser.email.trim(),
        displayName: newUser.displayName.trim(),
        role: newUser.role,
        password: newUser.password,
      },
      actingUserId,
    });
    setCreating(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setUsers((current) =>
      [...current, result.data.user].sort((a, b) => a.email.localeCompare(b.email)),
    );
    setNewUser(emptyNewUser);
    setNotice(result.data.message ?? "User created successfully.");
  }

  if (loading) {
    return (
      <main className="card panel">
        <h2>User Management</h2>
        <LoadingSpinner label="Loading users..." />
      </main>
    );
  }

  return (
    <main className="card panel">
      <h2>User Management</h2>
      <p style={{ marginTop: "0.45rem", marginBottom: "1rem" }}>
        Manage Admin and Operator roles for existing user accounts.
      </p>

      <section className="filter-card" aria-label="Add user" style={{ marginBottom: "1rem" }}>
        <h3>Add user</h3>
        <form className="form-grid" onSubmit={handleCreateUser}>
          <label className="field-label" htmlFor="new-user-email">
            Email
          </label>
          <input
            className="field-input"
            id="new-user-email"
            type="email"
            value={newUser.email}
            onChange={(event) => setNewUser((prev) => ({ ...prev, email: event.target.value }))}
          />

          <label className="field-label" htmlFor="new-user-display-name">
            Display name
          </label>
          <input
            className="field-input"
            id="new-user-display-name"
            value={newUser.displayName}
            onChange={(event) => setNewUser((prev) => ({ ...prev, displayName: event.target.value }))}
          />

          <label className="field-label" htmlFor="new-user-role">
            Role
          </label>
          <select
            className="field-input"
            id="new-user-role"
            value={newUser.role}
            onChange={(event) => setNewUser((prev) => ({ ...prev, role: event.target.value as UserRole }))}
          >
            <option value="OPERATOR">OPERATOR</option>
            <option value="ADMIN">ADMIN</option>
          </select>

          <label className="field-label" htmlFor="new-user-password">
            Password
          </label>
          <input
            className="field-input"
            id="new-user-password"
            type="password"
            value={newUser.password}
            onChange={(event) => setNewUser((prev) => ({ ...prev, password: event.target.value }))}
          />

          <button className="primary-btn" type="submit" disabled={creating}>
            {creating ? <LoadingSpinner size="sm" label="Adding user..." /> : "Add user"}
          </button>
        </form>
      </section>

      <div style={{ overflowX: "auto" }}>
        <table className="registry-table">
          <thead>
            <tr>
              <th>Email</th>
              <th>Name</th>
              <th>Role</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.email}</td>
                <td>{user.displayName}</td>
                <td>{user.role}</td>
                <td>{user.status}</td>
                <td>
                  <button
                    className="secondary-btn"
                    type="button"
                    onClick={() => setSelectedUser(user)}
                  >
                    Change role
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedUser ? (
        <div style={{ marginTop: "1rem" }}>
          <RoleChangeDialog
            user={selectedUser}
            actingUserId={actingUserId}
            onCancel={() => setSelectedUser(null)}
            onConfirm={handleRoleChange}
          />
        </div>
      ) : null}

      {notice ? <p style={{ marginTop: "0.8rem" }}>{notice}</p> : null}
      {error ? (
        <p className="alert" role="alert">
          {error}
        </p>
      ) : null}
    </main>
  );
}
