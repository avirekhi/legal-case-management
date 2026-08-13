import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  getCaseApi,
  updateCaseApi,
  getClientsApi,
  getLawyersApi,
  addDocumentApi,
  deleteDocumentApi,
} from "../api/services";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";
import { canDelete } from "../utils/permissions";

const CaseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [caseData, setCaseData] = useState(null);
  const [clients, setClients] = useState([]);
  const [lawyers, setLawyers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [showDocModal, setShowDocModal] = useState(false);
  const [docForm, setDocForm] = useState({ documentName: "", description: "" });
  const [docSaving, setDocSaving] = useState(false);
  const [docDeleteTarget, setDocDeleteTarget] = useState(null);
  const [docDeleting, setDocDeleting] = useState(false);

  const fetchCase = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getCaseApi(id);
      setCaseData(data);
      setFormData({
        caseNumber: data.caseNumber,
        title: data.title,
        caseType: data.caseType || "",
        description: data.description || "",
        client: data.client?._id || "",
        lawyer: data.lawyer?._id || "",
        status: data.status,
        courtName: data.courtName || "",
        filingDate: data.filingDate ? data.filingDate.substring(0, 10) : "",
      });
    } catch (err) {
      setError("Failed to load case details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCase();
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
  }, [fetchCase]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      await updateCaseApi(id, formData);
      setEditMode(false);
      fetchCase();
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to update case.");
    } finally {
      setSaving(false);
    }
  };

  const handleDocChange = (e) => {
    setDocForm({ ...docForm, [e.target.name]: e.target.value });
  };

  const handleAddDocument = async (e) => {
    e.preventDefault();
    setDocSaving(true);
    try {
      await addDocumentApi(id, docForm);
      setShowDocModal(false);
      setDocForm({ documentName: "", description: "" });
      fetchCase();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add document.");
    } finally {
      setDocSaving(false);
    }
  };

  const handleDeleteDocument = async () => {
    setDocDeleting(true);
    try {
      await deleteDocumentApi(id, docDeleteTarget._id);
      setDocDeleteTarget(null);
      fetchCase();
    } catch (err) {
      setError("Failed to delete document.");
      setDocDeleteTarget(null);
    } finally {
      setDocDeleting(false);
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

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-wrap">
          <span className="spinner"></span> Loading case...
        </div>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="page-container">
        <div className="alert alert-danger">{error || "Case not found."}</div>
        <Link to="/cases" className="btn btn-outline">
          ← Back to Cases
        </Link>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <Link to="/cases" style={{ color: "var(--info)", fontSize: 13.5, fontWeight: 600 }}>
            ← Back to Cases
          </Link>
          <h1 style={{ marginTop: 6 }}>{caseData.caseNumber}</h1>
          <p>{caseData.title}</p>
        </div>
        <div className="action-group">
          {!editMode && (
            <button className="btn btn-primary" onClick={() => setEditMode(true)}>
              Edit Case
            </button>
          )}
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {editMode ? (
        <div className="panel" style={{ marginBottom: 24 }}>
          <div className="panel-header">
            <h3>Edit Case Details</h3>
          </div>
          <div className="panel-body">
            {formError && <div className="alert alert-danger">{formError}</div>}
            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group">
                  <label>
                    Case Number <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    name="caseNumber"
                    className="form-control"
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
                  onClick={() => {
                    setEditMode(false);
                    setFormError("");
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <div className="panel" style={{ marginBottom: 24 }}>
          <div className="panel-header">
            <h3>Case Details</h3>
            <StatusBadge status={caseData.status} />
          </div>
          <div className="panel-body">
            <div className="detail-grid">
              <div className="detail-item">
                <div className="detail-label">Client</div>
                <div className="detail-value">{caseData.client?.name || "—"}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Assigned Lawyer</div>
                <div className="detail-value">{caseData.lawyer?.name || "—"}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Case Type</div>
                <div className="detail-value">{caseData.caseType || "—"}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Court Name</div>
                <div className="detail-value">{caseData.courtName || "—"}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Filing Date</div>
                <div className="detail-value">{formatDate(caseData.filingDate)}</div>
              </div>
              <div className="detail-item">
                <div className="detail-label">Client Phone</div>
                <div className="detail-value">{caseData.client?.phone || "—"}</div>
              </div>
            </div>
            {caseData.description && (
              <div className="detail-item" style={{ marginTop: 12 }}>
                <div className="detail-label">Description</div>
                <div className="detail-value">{caseData.description}</div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="two-col-grid">
        <div className="panel">
          <div className="panel-header">
            <h3>Documents</h3>
            <button className="btn btn-outline btn-sm" onClick={() => setShowDocModal(true)}>
              + Add Document
            </button>
          </div>
          <div className="panel-body">
            {!caseData.documents || caseData.documents.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📄</div>
                No documents added yet.
              </div>
            ) : (
              caseData.documents.map((doc) => (
                <div key={doc._id} className="doc-item">
                  <div>
                    <div className="doc-name">{doc.documentName}</div>
                    {doc.description && <div className="doc-desc">{doc.description}</div>}
                  </div>
                  {canDelete(user) && (
                    <button
                      className="btn-icon danger"
                      title="Remove"
                      onClick={() => setDocDeleteTarget(doc)}
                    >
                      🗑️
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3>Hearings</h3>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => navigate("/hearings")}
            >
              Manage
            </button>
          </div>
          <div className="panel-body">
            {!caseData.hearings || caseData.hearings.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📅</div>
                No hearings scheduled for this case.
              </div>
            ) : (
              caseData.hearings.map((h) => (
                <div key={h._id} className="doc-item">
                  <div>
                    <div className="doc-name">
                      {formatDate(h.hearingDate)} at {h.hearingTime}
                    </div>
                    <div className="doc-desc">
                      {h.courtRoom ? `${h.courtRoom} · ` : ""}
                      {h.purpose || "General hearing"}
                    </div>
                  </div>
                  <StatusBadge status={h.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {showDocModal && (
        <Modal title="Add Document" onClose={() => setShowDocModal(false)} small>
          <form onSubmit={handleAddDocument}>
            <div className="form-group">
              <label>
                Document Name <span className="required">*</span>
              </label>
              <input
                type="text"
                name="documentName"
                className="form-control"
                placeholder="e.g. Affidavit Copy"
                value={docForm.documentName}
                onChange={handleDocChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                className="form-control"
                placeholder="Brief description of the document"
                value={docForm.description}
                onChange={handleDocChange}
              />
            </div>
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setShowDocModal(false)}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={docSaving}>
                {docSaving ? "Adding..." : "Add Document"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {docDeleteTarget && (
        <ConfirmDialog
          title="Remove Document"
          message={`Remove "${docDeleteTarget.documentName}" from this case?`}
          onConfirm={handleDeleteDocument}
          onCancel={() => setDocDeleteTarget(null)}
          loading={docDeleting}
        />
      )}
    </div>
  );
};

export default CaseDetail;