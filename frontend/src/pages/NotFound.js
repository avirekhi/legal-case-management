import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--bg)",
        textAlign: "center",
        padding: 20,
      }}
    >
      <div style={{ fontSize: 64, fontWeight: 800, color: "var(--primary)" }}>404</div>
      <p style={{ color: "var(--text-secondary)", marginTop: 8, marginBottom: 24 }}>
        The page you're looking for doesn't exist.
      </p>
      <Link to="/dashboard" className="btn btn-primary">
        Go to Dashboard
      </Link>
    </div>
  );
};

export default NotFound;
