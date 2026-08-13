import { useEffect, useState, useCallback } from "react";
import {
  getClientsApi,
  createClientApi,
  updateClientApi,
  deleteClientApi,
} from "../api/services";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import { useAuth } from "../context/AuthContext";
import { canDelete } from "../utils/permissions";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  address: "",
  occupation: "",
  notes: "",
};

const Clients = () => {

  const { user } = useAuth();
  const [clients, setClients] = useState([]);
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

  const fetchClients = useCallback(async (searchTerm) => {
    setLoading(true);
    try {
      const { data } = await getClientsApi(searchTerm);
      setClients(data);
    } catch (err) {
      setError("Failed to load clients.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClients("");
  }, [fetchClients]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchClients(search);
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

  const openEditModal = (client) => {
    setEditingId(client._id);
    setFormData({
      name: client.name || "",
      email: client.email || "",
      phone: client.phone || "",
      address: client.address || "",
      occupation: client.occupation || "",
      notes: client.notes || "",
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
        await updateClientApi(editingId, formData);
      } else {
        await createClientApi(formData);
      }
      setShowModal(false);
      fetchClients(search);
    } catch (err) {
      setFormError(err.response?.data?.message || "Failed to save client.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteClientApi(deleteTarget._id);
      setDeleteTarget(null);
      fetchClients(search);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete client.");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Clients</h1>
          <p>Manage your firm's client records</p>
        </div>
        <button className="btn btn-accent" onClick={openAddModal}>
          + Add Client
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="panel">
        <div className="table-wrap">
          {loading ? (
            <div className="loading-wrap">
              <span className="spinner"></span> Loading clients...
            </div>
          ) : clients.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">👥</div>
              No clients found. {search ? "Try a different search." : "Add your first client."}
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Occupation</th>
                  <th>Address</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((client) => (
                  <tr key={client._id}>
                    <td style={{ fontWeight: 600 }}>{client.name}</td>
                    <td>
                      {client.phone}
                      {client.email && (
                        <div className="cell-sub">{client.email}</div>
                      )}
                    </td>
                    <td>{client.occupation || "—"}</td>
                    <td>{client.address || "—"}</td>
                    <td>
                      <div className="action-group">
                        <button
                          className="btn-icon"
                          title="Edit"
                          onClick={() => openEditModal(client)}
                        >
                          ✏️
                        </button>
                        {canDelete(user) && (
                          <button
                            className="btn-icon danger"
                            title="Delete"
                            onClick={() => setDeleteTarget(client)}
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
          title={editingId ? "Edit Client" : "Add New Client"}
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
                <label>Occupation</label>
                <input
                  type="text"
                  name="occupation"
                  className="form-control"
                  value={formData.occupation}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group full-width">
                <label>Address</label>
                <input
                  type="text"
                  name="address"
                  className="form-control"
                  value={formData.address}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group full-width">
                <label>Notes</label>
                <textarea
                  name="notes"
                  className="form-control"
                  value={formData.notes}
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
                {saving ? "Saving..." : editingId ? "Update Client" : "Add Client"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="Delete Client"
          message={`Are you sure you want to delete "${deleteTarget.name}"? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  );
};

export default Clients;
