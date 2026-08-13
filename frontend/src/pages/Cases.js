import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  getCasesApi,
  createCaseApi,
  deleteCaseApi,
  getClientsApi,
  getLawyersApi,
} from "../api/services";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { canDelete, isLawyer } from "../utils/permissions";

const emptyForm = {
  caseNumber: "",
  title: "",
  caseType: "",
  description: "",
  client: "",
  lawyer: "",
  status: "Pending",
  courtName: "",
  filingDate: "",
};

const Cases = () => {
  const { user } = useAuth();
  const [cases, setCases] = useState([]);
  const [clients, setClients] = useState([]);
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [mineOnly, setMineOnly] = useState(isLawyer(user));
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCases = useCallback(async (searchTerm, status, mine) => {
    setLoading(true);
    try {
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (status) params.status = status;
      if (mine) params.mine = "true";
      const { data } = await getCasesApi(params);
      setCases(data);
    } catch (err) {
      setError("Failed to load cases.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const loadRefs = async () => {
      try {
        const [clientsRes, lawyersRes] = await Promise.all([
          getClientsApi(),
          getLawyersApi(),
        ]);
        setClients(clientsRes.data);
        setLawyers(lawyersRes.data);
      } catch (err) {
        // silent
      }
    };
    loadRefs();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCases(search, statusFilter, mineOnly);
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, statusFilter, mineOnly]);

  const openAddModal = () => {
    setFormData(emptyForm);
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
      await createCaseApi(formData);
      setShowModal(false);
      fetchCases(search, statusFilter, mineOnly);
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to save case.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteCaseApi(deleteTarget._id);
      setDeleteTarget(null);
      fetchCases(search, statusFilter, mineOnly);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete case.");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Cases</h1>
          <p>Manage and track all legal cases</p>
        </div>
        <button className="btn btn-accent" onClick={openAddModal}>
          + Add Case
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search by case number, title, or court..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Closed">Closed</option>
        </select>
        {isLawyer(user) && (
          <button
            className={`btn ${mineOnly ? "btn-primary" : "btn-outline"}`}
            onClick={() => setMineOnly(!mineOnly)}
          >
            {mineOnly ? "✓ " : ""}My Cases Only
          </button>
        )}
      </div>

      <div className="panel">
        <div className="table-wrap">
          {loading ? (
            <div className="loading-wrap">
              <span className="spinner"></span> Loading cases...
            </div>
          ) : cases.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📁</div>
              No cases found. {search || statusFilter ? "Try adjusting your filters." : "Add your first case."}
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Case No.</th>
                  <th>Title</th>
                  <th>Client</th>
                  <th>Lawyer</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {cases.map((c) => (
                  <tr key={c._id}>
                    <td style={{ fontWeight: 600 }}>{c.caseNumber}</td>
                    <td>{c.title}</td>
                    <td>{c.client?.name || "—"}</td>
                    <td>{c.lawyer?.name || "—"}</td>
                    <td>{c.caseType || "—"}</td>
                    <td>
                      <StatusBadge status={c.status} />
                    </td>
                    <td>
                      <div className="action-group">
                        <Link
                          to={`/cases/${c._id}`}
                          className="btn-icon"
                          title="View / Edit"
                        >
                          👁️
                        </Link>
                        {canDelete(user) && (
                          <button
                            className="btn-icon danger"
                            title="Delete"
                            onClick={() => setDeleteTarget(c)}
                          >
                            🗑️
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <Modal title="Add New Case" onClose={() => setShowModal(false)}>
          {formError && <div className="alert alert-danger">{formError}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>
                  Case Number <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="caseNumber"
                  className="form-control"
                  placeholder="e.g. CASE-2026-006"
                  value={formData.caseNumber}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>
                  Case Title <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  className="form-control"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>
                  Client <span className="required">*</span>
                </label>
                <select
                  name="client"
                  className="form-control"
                  value={formData.client}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select client</option>
                  {clients.map((cl) => (
                    <option key={cl._id} value={cl._id}>
                      {cl.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>
                  Assigned Lawyer <span className="required">*</span>
                </label>
                <select
                  name="lawyer"
                  className="form-control"
                  value={formData.lawyer}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select lawyer</option>
                  {lawyers.map((l) => (
                    <option key={l._id} value={l._id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Case Type</label>
                <input
                  type="text"
                  name="caseType"
                  className="form-control"
                  placeholder="e.g. Civil, Criminal"
                  value={formData.caseType}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  className="form-control"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
              <div className="form-group">
                <label>Court Name</label>
                <input
                  type="text"
                  name="courtName"
                  className="form-control"
                  value={formData.courtName}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Filing Date</label>
                <input
                  type="date"
                  name="filingDate"
                  className="form-control"
                  value={formData.filingDate}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group full-width">
                <label>Description</label>
                <textarea
                  name="description"
                  className="form-control"
                  value={formData.description}
                  onChange={handleChange}
                />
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
                {saving ? "Saving..." : "Add Case"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete Case"
          message={`Are you sure you want to delete case "${deleteTarget.caseNumber}"? This will also remove related hearings.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  );
};

export default Cases;