import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  getHearingsApi,
  createHearingApi,
  updateHearingApi,
  deleteHearingApi,
  getCasesApi,
} from "../api/services";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { canDelete } from "../utils/permissions";

const emptyForm = {
  case: "",
  hearingDate: "",
  hearingTime: "",
  courtRoom: "",
  judge: "",
  purpose: "",
  remarks: "",
  status: "Scheduled",
};

const Hearings = () => {
 
  const { user } = useAuth();
  
  const [hearings, setHearings] = useState([]);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [upcomingOnly, setUpcomingOnly] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [error, setError] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchHearings = useCallback(async (upcoming, status) => {
    setLoading(true);
    try {
      const params = {};
      if (upcoming) params.upcoming = "true";
      if (status) params.status = status;
      const { data } = await getHearingsApi(params);
      setHearings(data);
    } catch (err) {
      setError("Failed to load hearings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHearings(false, "");
    const loadCases = async () => {
      try {
        const { data } = await getCasesApi();
        setCases(data);
      } catch (err) {
        // silent
      }
    };
    loadCases();
  }, [fetchHearings]);

  useEffect(() => {
    fetchHearings(upcomingOnly, statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [upcomingOnly, statusFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (hearing) => {
    setEditingId(hearing._id);
    setFormData({
      case: hearing.case?._id || "",
      hearingDate: hearing.hearingDate ? hearing.hearingDate.substring(0, 10) : "",
      hearingTime: hearing.hearingTime || "",
      courtRoom: hearing.courtRoom || "",
      judge: hearing.judge || "",
      purpose: hearing.purpose || "",
      remarks: hearing.remarks || "",
      status: hearing.status || "Scheduled",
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
      if (editingId) {
        await updateHearingApi(editingId, formData);
      } else {
        await createHearingApi(formData);
      }
      setShowModal(false);
      fetchHearings(upcomingOnly, statusFilter);
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to save hearing.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteHearingApi(deleteTarget._id);
      setDeleteTarget(null);
      fetchHearings(upcomingOnly, statusFilter);
    } catch (err) {
      setError("Failed to delete hearing.");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "—";

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Hearings</h1>
          <p>Schedule and track court hearings</p>
        </div>
        <button className="btn btn-accent" onClick={openAddModal}>
          + Schedule Hearing
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="toolbar">
        <button
          className={`btn ${upcomingOnly ? "btn-primary" : "btn-outline"}`}
          onClick={() => setUpcomingOnly(!upcomingOnly)}
        >
          {upcomingOnly ? "✓ " : ""}Upcoming Only
        </button>
        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="Scheduled">Scheduled</option>
          <option value="Completed">Completed</option>
          <option value="Postponed">Postponed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="panel">
        <div className="table-wrap">
          {loading ? (
            <div className="loading-wrap">
              <span className="spinner"></span> Loading hearings...
            </div>
          ) : hearings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📅</div>
              No hearings found.
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Case</th>
                  <th>Date &amp; Time</th>
                  <th>Court Room</th>
                  <th>Purpose</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {hearings.map((h) => (
                  <tr key={h._id}>
                    <td>
                      {h.case ? (
                        <Link
                          to={`/cases/${h.case._id}`}
                          style={{ color: "var(--info)", fontWeight: 600 }}
                        >
                          {h.case.caseNumber}
                        </Link>
                      ) : (
                        "—"
                      )}
                      {h.case?.title && <div className="cell-sub">{h.case.title}</div>}
                    </td>
                    <td>
                      {formatDate(h.hearingDate)}
                      <div className="cell-sub">{h.hearingTime}</div>
                    </td>
                    <td>{h.courtRoom || "—"}</td>
                    <td>{h.purpose || "—"}</td>
                    <td>
                      <StatusBadge status={h.status} />
                    </td>
                    <td>
                      <div className="action-group">
                        <button
                          className="btn-icon"
                          title="Edit"
                          onClick={() => openEditModal(h)}
                        >
                          ✏️
                        </button>
                        {canDelete(user) && (
                          <button
                            className="btn-icon danger"
                            title="Delete"
                            onClick={() => setDeleteTarget(h)}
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
        <Modal
          title={editingId ? "Edit Hearing" : "Schedule New Hearing"}
          onClose={() => setShowModal(false)}
        >
          {formError && <div className="alert alert-danger">{formError}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group full-width">
                <label>
                  Case <span className="required">*</span>
                </label>
                <select
                  name="case"
                  className="form-control"
                  value={formData.case}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select case</option>
                  {cases.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.caseNumber} — {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>
                  Hearing Date <span className="required">*</span>
                </label>
                <input
                  type="date"
                  name="hearingDate"
                  className="form-control"
                  value={formData.hearingDate}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>
                  Hearing Time <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="hearingTime"
                  className="form-control"
                  placeholder="e.g. 10:30 AM"
                  value={formData.hearingTime}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Court Room</label>
                <input
                  type="text"
                  name="courtRoom"
                  className="form-control"
                  value={formData.courtRoom}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Judge</label>
                <input
                  type="text"
                  name="judge"
                  className="form-control"
                  value={formData.judge}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group full-width">
                <label>Purpose</label>
                <input
                  type="text"
                  name="purpose"
                  className="form-control"
                  placeholder="e.g. Arguments, Evidence submission"
                  value={formData.purpose}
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
                  <option value="Scheduled">Scheduled</option>
                  <option value="Completed">Completed</option>
                  <option value="Postponed">Postponed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              <div className="form-group full-width">
                <label>Remarks</label>
                <textarea
                  name="remarks"
                  className="form-control"
                  value={formData.remarks}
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
                {saving ? "Saving..." : editingId ? "Update Hearing" : "Schedule Hearing"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete Hearing"
          message="Are you sure you want to delete this hearing record?"
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  );
};

export default Hearings;
