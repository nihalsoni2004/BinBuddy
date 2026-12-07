import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { IconMail, IconLock, IconUser, IconPhone, IconMapPin, IconArrowRight, IconCheck, IconLeaf } from "@tabler/icons-react";
import api from "../../api/axios";
import "./Auth.css";

function Register() {
  // we keep all form fields in one object, simpler than 5 separate useState calls
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    mobile: "",
    address: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // updates whichever field the user is typing into
  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault(); // stop the page from refreshing on submit
    setError("");
    setLoading(true);

    try {
      await api.post("/citizens/register", formData);
      // after successful register, send user to login page
      navigate("/signin");
    } catch (err) {
      const message = err.response?.data?.error || "Something went wrong. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-box">

        {/* ── left branded panel - same as Login, hidden on small screens ── */}
        <div className="auth-side-panel">
          <div className="auth-side-top">
            <div className="auth-logo">
              <div className="auth-logo-icon">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 20h20M6 20V10M10 20V4M14 20V10M18 20V7" />
                </svg>
              </div>
              <span className="auth-logo-text">BINBUDDY</span>
            </div>

            <div className="auth-pill">
              <IconLeaf size={12} />
              CITIZEN PORTAL
            </div>

            <p className="auth-side-heading">Create your free account and start scheduling pickups in under a minute.</p>
            <p className="auth-side-sub"></p>

            <div className="auth-feature-list">
              <div className="auth-feature-item">
                <span className="auth-feature-check"><IconCheck size={12} /></span>
                Free to register, no hidden fees
              </div>
              <div className="auth-feature-item">
                <span className="auth-feature-check"><IconCheck size={12} /></span>
                Pay only when you book a pickup
              </div>
            </div>
          </div>

          <div className="auth-stats">
            <div>
              <p className="auth-stat-number">On-time</p>
              <p className="auth-stat-label"></p>
            </div>
            <div>
              <p className="auth-stat-number"></p>
              <p className="auth-stat-label"></p>
            </div>
          </div>
        </div>

        {/* ── right side - the registration form ── */}
        <div className="auth-form-side">
          <h1 className="auth-h1">Create your account</h1>
          <p className="auth-sub">Sign up to start booking waste pickups</p>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Full name</label>
              <div className="input-with-icon">
                <IconUser size={18} className="input-icon" />
                <input
                  type="text"
                  name="name"
                  className="form-input"
                  placeholder="Your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email address</label>
              <div className="input-with-icon">
                <IconMail size={18} className="input-icon" />
                <input
                  type="email"
                  name="email"
                  className="form-input"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-with-icon">
                <IconLock size={18} className="input-icon" />
                <input
                  type="password"
                  name="password"
                  className="form-input"
                  placeholder="At least 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={6}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Mobile number</label>
              <div className="input-with-icon">
                <IconPhone size={18} className="input-icon" />
                <input
                  type="text"
                  name="mobile"
                  className="form-input"
                  placeholder="10-digit mobile number"
                  value={formData.mobile}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Address</label>
              <div className="input-with-icon">
                <IconMapPin size={18} className="input-icon textarea-icon" />
                <textarea
                  name="address"
                  className="form-input"
                  placeholder="Your pickup address"
                  value={formData.address}
                  onChange={handleChange}
                  rows={2}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? "Creating account..." : (
                <>
                  Register <IconArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <div className="auth-divider" />
          <p className="auth-footer-text">
            Already have an account? <Link to="/signin">Login here</Link>
          </p>
        </div>

      </div>
    </div>
  );
}

export default Register;
