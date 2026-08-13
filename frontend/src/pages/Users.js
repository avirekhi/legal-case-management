import { useEffect, useState } from "react";
import { getUsersApi, updateUserRoleApi, deleteUserApi } from "../api/services";
import { useAuth } from "../context/AuthContext";
import ConfirmDialog from "../components/ConfirmDialog";

const roleBadgeClass = {
  admin: "status-closed",
  lawyer: "status-in-progress",
  staff: "status-pending",
};

const Users = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await getUsersApi();
      setUsers(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    setError("");
    setSuccess("");
    setSavingId(userId);
    try {
      await updateUserRoleApi(userId, newRole);
      setSuccess("Role updated successfully.");
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update role.");
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteUserApi(deleteTarget._id);
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete user.");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>User Management</h1>
          <p>Change roles for staff and lawyer accounts</p>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="panel">
        <div className="table-wrap">
          {loading ? (
            <div className="loading-wrap">
              <span className="spinner"></span> Loading users...
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Current Role</th>
                  <th>Change Role To</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td style={{ fontWeight: 600 }}>
                      {u.name}
                      {u._id === currentUser._id && (
                        <span className="cell-sub"> (you)</span>
                      )}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`badge ${roleBadgeClass[u.role]}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <select
                        className="filter-select"
                        value={u.role}
                        disabled={u._id === currentUser._id || savingId === u._id}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      >
                        <option value="staff">Staff</option>
                        <option value="lawyer">Lawyer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td>
                      {u._id !== currentUser._id && (
                        <button
                          className="btn-icon danger"
                          title="Delete user"
                          onClick={() => setDeleteTarget(u)}
                        >
                          🗑️
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <p className="form-hint" style={{ marginTop: 14 }}>
        Note: agar kisi user ko "lawyer" role diya, to Lawyers page pe bhi
        usi email se ek Lawyer record add karo — tabhi wo apne cases dashboard
        pe dekh payega.
      </p>

      {deleteTarget && (
        <ConfirmDialog
          title="Delete User"
          message={`Are you sure you want to delete the account for "${deleteTarget.name}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  );
};

export default Users;