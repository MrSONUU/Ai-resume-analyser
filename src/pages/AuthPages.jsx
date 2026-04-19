import { useState } from "react";

export function LoginPage({
  navigate,
  onLogin,
  onGoogleSignIn,
  notice,
  clearNotice,
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitMessage, setSubmitMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!password.trim()) {
      nextErrors.password = "Password is required.";
    } else if (password.trim().length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setSubmitMessage("Please fill in the required details correctly.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await onLogin({ email, password, rememberMe });
      if (!result.ok) {
        setSubmitMessage(result.message);
        return;
      }
      setSubmitMessage("");
      if (clearNotice) {
        clearNotice();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSubmit = async () => {
    setIsGoogleSubmitting(true);
    setSubmitMessage("");

    try {
      await onGoogleSignIn();
    } catch (error) {
      setSubmitMessage(
        error instanceof Error ? error.message : "Google sign-in failed.",
      );
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  return (
    <main className="login-shell">
      <section className="login-hero">
        <p className="brand-tag">ResumeIQ</p>
        <h1>Sign in to continue your career analysis.</h1>
        <p className="hero-copy">
          Track resume scores, identify skill gaps, compare against job
          descriptions, and improve your resume before the next application.
        </p>

        <div className="hero-card">
          <span className="hero-card-label">This week</span>
          <strong>24 resumes analyzed</strong>
          <p>Sharper ATS performance starts with one clean login.</p>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <div className="login-header">
            <p className="eyebrow">Welcome back</p>
            <h2>Login to your account</h2>
            <p className="subcopy">
              Enter your details to access your dashboard and resume insights.
            </p>
          </div>

          {notice ? <div className="auth-banner success">{notice}</div> : null}
          {submitMessage ? (
            <div className="auth-banner error">{submitMessage}</div>
          ) : null}

          <form className="login-form" onSubmit={handleSubmit}>
            <label className={`field ${errors.email ? "field-error" : ""}`}>
              <span>Email</span>
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              {errors.email ? (
                <small className="field-message">{errors.email}</small>
              ) : null}
            </label>

            <label className={`field ${errors.password ? "field-error" : ""}`}>
              <span>Password</span>
              <div className="password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button
                  className="password-toggle"
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {errors.password ? (
                <small className="field-message">{errors.password}</small>
              ) : null}
            </label>

            <div className="form-row">
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                />
                <span>Remember me</span>
              </label>
              <button
                className="link-button"
                type="button"
                onClick={() => navigate("/forgot-password")}
              >
                Forgot password?
              </button>
            </div>

            <button className="primary-button" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Signing In..." : "Sign In"}
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={handleGoogleSubmit}
              disabled={isGoogleSubmitting}
            >
              {isGoogleSubmitting ? "Connecting..." : "Continue with Google"}
            </button>
          </form>

          <p className="signup-copy">
            New here?{" "}
            <button
              className="link-button"
              type="button"
              onClick={() => navigate("/create-account")}
            >
              Create an account
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}

export function CreateAccountPage({ navigate, onCreateAccount }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = "Full name is required.";
    }
    if (!form.email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (form.password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setMessage("Please complete the form before creating your account.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await onCreateAccount(form);
      if (!result.ok) {
        setMessage(result.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Set up your Resume Analyzer account to save and review resume insights."
    >
      {message ? <div className="auth-banner error">{message}</div> : null}
      <form className="login-form" onSubmit={handleSubmit}>
        <label className={`field ${errors.name ? "field-error" : ""}`}>
          <span>Full Name</span>
          <input
            type="text"
            placeholder="Alex Morgan"
            value={form.name}
            onChange={(event) =>
              setForm((current) => ({ ...current, name: event.target.value }))
            }
          />
          {errors.name ? <small className="field-message">{errors.name}</small> : null}
        </label>

        <label className={`field ${errors.email ? "field-error" : ""}`}>
          <span>Email</span>
          <input
            type="email"
            placeholder="name@example.com"
            value={form.email}
            onChange={(event) =>
              setForm((current) => ({ ...current, email: event.target.value }))
            }
          />
          {errors.email ? <small className="field-message">{errors.email}</small> : null}
        </label>

        <label className={`field ${errors.password ? "field-error" : ""}`}>
          <span>Password</span>
          <div className="password-field">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              value={form.password}
              onChange={(event) =>
                setForm((current) => ({ ...current, password: event.target.value }))
              }
            />
            <button
              className="password-toggle"
              type="button"
              onClick={() => setShowPassword((current) => !current)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          {errors.password ? (
            <small className="field-message">{errors.password}</small>
          ) : null}
        </label>

        <label className={`field ${errors.confirmPassword ? "field-error" : ""}`}>
          <span>Confirm Password</span>
          <div className="password-field">
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Repeat your password"
              value={form.confirmPassword}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  confirmPassword: event.target.value,
                }))
              }
            />
            <button
              className="password-toggle"
              type="button"
              onClick={() => setShowConfirmPassword((current) => !current)}
            >
              {showConfirmPassword ? "Hide" : "Show"}
            </button>
          </div>
          {errors.confirmPassword ? (
            <small className="field-message">{errors.confirmPassword}</small>
          ) : null}
        </label>

        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating..." : "Create Account"}
        </button>
        <button
          className="secondary-button"
          type="button"
          onClick={() => navigate("/login")}
        >
          Back to Login
        </button>
      </form>
    </AuthShell>
  );
}

export function ForgotPasswordPage({ navigate, onForgotPassword }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim()) {
      setError("Email is required.");
      setMessage("");
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Enter a valid email address.");
      setMessage("");
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      const result = await onForgotPassword({ email });
      if (!result.ok) {
        setMessage(result.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter the email linked to your account and we will help you get back in."
    >
      {message ? <div className="auth-banner error">{message}</div> : null}
      <form className="login-form" onSubmit={handleSubmit}>
        <label className={`field ${error ? "field-error" : ""}`}>
          <span>Email</span>
          <input
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          {error ? <small className="field-message">{error}</small> : null}
        </label>
        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Sending..." : "Send Reset Link"}
        </button>
        <button
          className="secondary-button"
          type="button"
          onClick={() => navigate("/login")}
        >
          Back to Login
        </button>
      </form>
    </AuthShell>
  );
}

export function AuthLoadingScreen({ message }) {
  return (
    <main className="login-shell">
      <section className="login-hero">
        <p className="brand-tag">ResumeIQ</p>
        <h1>{message}</h1>
        <p className="hero-copy">
          Connecting to your local Resume Analyzer workspace.
        </p>
      </section>

      <section className="login-panel">
        <div className="login-card auth-card">
          <div className="auth-banner success">
            Your session and dashboard are being restored.
          </div>
        </div>
      </section>
    </main>
  );
}

function AuthShell({ title, subtitle, children }) {
  return (
    <main className="login-shell">
      <section className="login-hero">
        <p className="brand-tag">ResumeIQ</p>
        <h1>{title}</h1>
        <p className="hero-copy">{subtitle}</p>
      </section>

      <section className="login-panel">
        <div className="login-card auth-card">{children}</div>
      </section>
    </main>
  );
}
