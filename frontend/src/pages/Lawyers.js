import { useEffect, useState, useCallback } from "react";
import {
  getLawyersApi,
  createLawyerApi,
  updateLawyerApi,
  deleteLawyerApi,
} from "../api/services";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { canManageLawyers } from "../utils/permissions";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  specialization: "",
  barCouncilId: "",
  experienceYears: "",
  status: "Active",
};

const Lawyers = () => {
  const { user } = useAuth();
  const canManage = canManageLawyers(user);

  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchLawyers = useCallback(async (searchTerm) => {
    setLoading(true);
    try {
      const { data } = await getLawyersApi(searchTerm);
      setLawyers(data);
    } catch (err) {
      setError("Failed to load lawyers.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLawyers("");
  }, [fetchLawyers]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLawyers(search);
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const openAddModal = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (lawyer) => {
    setEditingId(lawyer._id);
    setFormData({
      name: lawyer.name || "",
      email: lawyer.email || "",
      phone: lawyer.phone || "",
      specialization: lawyer.specialization || "",
      barCouncilId: lawyer.barCouncilId || "",
      experienceYears: lawyer.experienceYears ?? "",
      status: lawyer.status || "Active",
    });
    setFormError("");
    setShowModal(true);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      const payload = {
        ...formData,
        experienceYears: formData.experienceYears
          ? Number(formData.experienceYears)
          : 0,
      };
      if (editingId) {
        await updateLawyerApi(editingId, payload);
      } else {
        await createLawyerApi(payload);
      }
      setShowModal(false);
      fetchLawyers(search);
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to save lawyer.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteLawyerApi(deleteTarget._id);
      setDeleteTarget(null);
      fetchLawyers(search);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete lawyer.");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Lawyers</h1>
          <p>Manage your firm's legal team</p>
        </div>
        {canManage ? (
          <button className="btn btn-accent" onClick={openAddModal}>
            + Add Lawyer
          </button>
        ) : (
          <span className="role-lock-note">🔒 Only admins can manage lawyer records</span>
        )}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search by name or specialization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="panel">
        <div className="table-wrap">
          {loading ? (
            <div className="loading-wrap">
              <span className="spinner"></span> Loading lawyers...
            </div>
          ) : lawyers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">⚖️</div>
              No lawyers found. {search ? "Try a different search." : "Add your first lawyer."}
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Specialization</th>
                  <th>Experience</th>
                  <th>Status</th>
                  {canManage && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {lawyers.map((lawyer) => (
                  <tr key={lawyer._id}>
                    <td style={{ fontWeight: 600 }}>{lawyer.name}</td>
                    <td>
                      {lawyer.phone}
                      {lawyer.email && (
                        <div className="cell-sub">{lawyer.email}</div>
                      )}
                    </td>
                    <td>{lawyer.specialization || "—"}</td>
                    <td>{lawyer.experienceYears || 0} yrs</td>
                    <td>
                      <StatusBadge status={lawyer.status} />
                    </td>
                    {canManage && (
                      <td>
                        <div className="action-group">
                          <button
                            className="btn-icon"
                            title="Edit"
                            onClick={() => openEditModal(lawyer)}
                          >
                            ✏️
                          </button>
                          <button
                            className="btn-icon danger"
                            title="Delete"
                            onClick={() => setDeleteTarget(lawyer)}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <Modal
          title={editingId ? "Edit Lawyer" : "Add New Lawyer"}
          onClose={() => setShowModal(false)}
        >
          {formError && <div className="alert alert-danger">{formError}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>
                  Full Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>
                  Phone <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="phone"
                  className="form-control"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Specialization</label>
                <input
                  type="text"
                  name="specialization"
                  className="form-control"
                  placeholder="e.g. Criminal Law"
                  value={formData.specialization}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Bar Council ID</label>
                <input
                  type="text"
                  name="barCouncilId"
                  className="form-control"
                  value={formData.barCouncilId}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Experience (years)</label>
                <input
                  type="number"
                  min="0"
                  name="experienceYears"
                  className="form-control"
                  value={formData.experienceYears}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group full-width">
                <label>Status</label>
                <select
                  name="status"
                  className="form-control"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Update Lawyer" : "Add Lawyer"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete Lawyer"
          message={`Are you sure you want to delete "${deleteTarget.name}"? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  );
};

export default Lawyers;