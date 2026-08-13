import { useState } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(formData.email, formData.password);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email, password) => {
    setFormData({ email, password });
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="login-brand-icon">LT</div>
          <div className="login-brand-text">LexTrack</div>
        </div>
        <p className="login-subtitle">Legal Case Management System</p>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>
              Email Address <span className="required">*</span>
            </label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="you@lawfirm.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>
              Password <span className="required">*</span>
            </label>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary login-btn"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: 20, fontSize: 13.5, color: "var(--text-secondary)" }}>
  New to LexTrack?{" "}
  <Link to="/signup" style={{ color: "var(--info)", fontWeight: 600 }}>
    Create an account
  </Link>
</p>

        <div className="login-demo">
          <strong>Demo credentials</strong> (after running the seed script):
          <br />
          Admin:{" "}
          <span
            style={{ cursor: "pointer", color: "var(--info)" }}
            onClick={() => fillDemo("admin@lawfirm.com", "admin123")}
          >
            admin@lawfirm.com / admin123
          </span>
          <br />
          Staff:{" "}
          <span
            style={{ cursor: "pointer", color: "var(--info)" }}
            onClick={() => fillDemo("staff@lawfirm.com", "staff123")}
          >
            staff@lawfirm.com / staff123
          </span>
        </div>
      </div>
    </div>
  );
};

export default Login;
