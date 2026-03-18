import { useEffect, useMemo, useState } from "react";
import { RoleChangeDialog } from "../components/users/RoleChangeDialog";
import { loadAuthSession } from "../lib/auth";
import { changeUserRole, listUsers, type ManageableUser, type UserRole } from "../services/apiClient";

export function UserManagementPage() {
  const [users, setUsers] = useState<ManageableUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<ManageableUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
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

  if (loading) {
    return (
      <main className="card panel">
        <h2>User Management</h2>
        <p>Loading users...</p>
      </main>
    );
  }

  return (
    <main className="card panel">
      <h2>User Management</h2>
      <p style={{ marginTop: "0.45rem", marginBottom: "1rem" }}>
        Manage Admin and Operator roles for existing user accounts.
      </p>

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
