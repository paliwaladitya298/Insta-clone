import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../auth";
import { EyeIcon } from "../components/Icons.jsx";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (e2) {
      setError(e2?.response?.data?.message || "Login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="igAuthWrap">
      <div className="igAuthCard">
        <h1 className="igAuthTitle">Instagram</h1>
        <div className="igAuthSubtitle">Welcome back</div>

        <form onSubmit={onSubmit}>
          <div className="igFieldRow">
            <input
              className="igField"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="igFieldRow">
            <input
              className="igField"
              placeholder="Password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              className="igFieldIcon"
              onClick={() => setShowPassword((v) => !v)}
              title="Toggle password"
            >
              <EyeIcon open={showPassword} />
            </button>
          </div>

          <div className="igForgot">
            <a className="igLink" href="#">
              Forgot password?
            </a>
          </div>

          <button className="igBtn igBtnGrad" disabled={busy} type="submit">
            {busy ? "Logging in..." : "Log in"}
          </button>

          {error ? <div className="igError">{error}</div> : null}

          <div className="igOr">OR</div>

          <div>
            Don&apos;t have an account? <Link className="igLink" to="/signup">Sign up</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
