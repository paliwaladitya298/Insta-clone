import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signup } from "../auth";
import { EyeIcon } from "../components/Icons.jsx";

export default function Signup() {
  const [username, setUsername] = useState("");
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
      await signup(username, email, password);
      navigate("/");
    } catch (e2) {
      setError(e2?.response?.data?.message || "Signup failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="igAuthWrap">
      <div className="igAuthCard">
        <h1 className="igAuthTitle">Instagram</h1>
        <div className="igAuthSubtitle">Create your account</div>

        <form onSubmit={onSubmit}>
          <div className="igFieldRow">
            <input
              className="igField"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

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

          <button className="igBtn igBtnGrad" disabled={busy} type="submit">
            {busy ? "Creating..." : "Sign up"}
          </button>

          {error ? <div className="igError">{error}</div> : null}

          <div className="igOr">OR</div>

          <div>
            Already have an account? <Link className="igLink" to="/login">Log in</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
