import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { getRoleHomePath } from "./RoleDashboard";
import muLogo from "../assets/mut_logo.png";
import loginBg from "../assets/mut-login-bg.png";

export default function Login() {
  const navigate = useNavigate();
  const { loginWithSession } = useAuth();
  const [step, setStep] = useState("credentials");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const goToRoleHome = (data) => {
    // 1. Commit session data into AuthContext
    loginWithSession(data);

    // 2. Determine target path safely
    const targetPath = getRoleHomePath(data.user?.user_type);

    // 3. Defer navigation slightly so React Context completes its state batch update
    setTimeout(() => {
      navigate(targetPath, { replace: true });
    }, 0);
  };

  const handleCredentials = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await authApi.login(username, password);

      if (data.otp_required) {
        setStep("otp");
        setLoading(false);
      } else {
        goToRoleHome(data);
        // Do not call setLoading(false) here so the UI doesn't flicker while navigating
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Login failed. Check your credentials.");
      setLoading(false);
    }
  };

  const handleOtp = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await authApi.verifyOtp(username, code);
      goToRoleHome(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid code.");
      setLoading(false);
    }
  };

  const errorAlert = error && (
    <div className="mu-alert mu-alert-danger" role="alert">
      <i className="bi bi-exclamation-triangle" />
      {error}
    </div>
  );

  return (
    <div className="mu-login" style={{ "--mu-login-bg": `url(${loginBg})` }}>
      {/* Mobile branding (on desktop it is part of the background image) */}
      <div className="mu-login-brand">
        <img src={muLogo} alt="" />
        <h1>Murang’a University of Technology</h1>
        <p>Innovation for Prosperity</p>
      </div>

      <main className="mu-login-card">
        <span className="mu-login-accent" />
        <h2>Welcome Back</h2>
        <p className="mu-login-subtitle">Sign in to access your account portal</p>

        {step === "credentials" ? (
          <form onSubmit={handleCredentials}>
            <div className="mu-login-field">
              <i className="bi bi-person-fill" />
              <label htmlFor="username">Registration / Employee Number</label>
              <div className="mu-login-control">
                <input
                  id="username"
                  autoComplete="username"
                  placeholder="e.g. SC21/10530/2022"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="mu-login-field">
              <i className="bi bi-lock-fill" />
              <label htmlFor="password">Password</label>
              <div className="mu-login-control">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="mu-login-eye"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <i className={`bi ${showPassword ? "bi-eye" : "bi-eye-slash"}`} />
                </button>
              </div>
            </div>

            {errorAlert}

            <button className="mu-login-btn" disabled={loading}>
              {loading ? (
                <>
                  <i className="bi bi-arrow-repeat mu-animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right" />
                  Sign In
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleOtp}>
            <div className="mu-otp-info">
              <i className="bi bi-shield-lock" />
              <p>
                A 6-digit verification code was sent to your registered email/phone.
                <br />
                <strong>{username}</strong>
              </p>
            </div>

            <div className="mu-login-field">
              <i className="bi bi-shield-check" />
              <label htmlFor="code">Verification Code</label>
              <div className="mu-login-control">
                <input
                  id="code"
                  className="mu-otp-input"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="6-digit code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  required
                />
              </div>
            </div>

            {errorAlert}

            <button className="mu-login-btn" disabled={loading}>
              {loading ? "Verifying..." : "Verify & continue"}
            </button>
            <button
              type="button"
              className="mu-login-back"
              onClick={() => {
                setStep("credentials");
                setError("");
                setCode("");
              }}
            >
              <i className="bi bi-arrow-left" /> Back to login
            </button>
          </form>
        )}

        <footer className="mu-login-footer">
          © 2026 Murang’a University of Technology. All Rights Reserved.
        </footer>
      </main>
    </div>
  );
}