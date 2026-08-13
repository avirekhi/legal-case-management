import Modal from "./Modal";

const ConfirmDialog = ({
  title = "Confirm Action",
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
  loading,
}) => {
  return (
    <Modal title={title} onClose={onCancel} small>
      <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>{message}</p>
      <div className="form-actions">
        <button className="btn btn-outline" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button
          className="btn btn-danger-outline"
          style={{ background: "var(--danger)", color: "#fff", borderColor: "var(--danger)" }}
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? "Deleting..." : confirmLabel}
        </button>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
