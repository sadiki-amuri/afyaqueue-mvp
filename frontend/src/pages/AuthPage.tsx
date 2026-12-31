import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth, type UserInfo } from "../context/AuthContext";

export function AuthPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"patient" | "staff">("patient");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      const body = isRegister ? { fullName, email, password, role } : { email, password };
      const res = await apiRequest<{ accessToken: string; user: UserInfo }>(endpoint, {
        method: "POST",
        body: JSON.stringify(body),
      });
      loginSuccess(res.accessToken, res.user);
      navigate(res.user.role === "staff" ? "/staff" : "/slots");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 440, marginTop: "1.5rem" }}>
      <div className="card">
        <h2 style={{ marginTop: 0 }}>{isRegister ? "Create Clinic Account" : "Sign In to AfyaQueue"}</h2>
        <p style={{ color: "#475569", fontSize: "0.9rem" }}>Book community dispensary consultation slots without lobby queues.</p>
        {error && <div className="alert-error">{error}</div>}

        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", flexWrap: "wrap" }}>
          <button type="button" className="btn btn-secondary" onClick={() => { setIsRegister(false); setEmail("patient1@afyaqueue.test"); setPassword("Pass1234!"); }}>
            Fill Patient Demo
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => { setIsRegister(false); setEmail("staff@afyaqueue.test"); setPassword("Pass1234!"); }}>
            Fill Staff Demo
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <label>Full Name</label>
              <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
              <label>Role</label>
              <select className="input" value={role} onChange={(e) => setRole(e.target.value as any)}>
                <option value="patient">Patient</option>
                <option value="staff">Clinic Staff</option>
              </select>
            </>
          )}
          <label>Email</label>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <label>Password</label>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          <button className="btn" style={{ width: "100%" }} disabled={loading}>
            {loading ? "Please wait..." : isRegister ? "Register" : "Sign In"}
          </button>
        </form>

        <p style={{ marginTop: "1rem", textAlign: "center", fontSize: "0.9rem" }}>
          <button type="button" style={{ background: "none", border: "none", color: "#0f766e", cursor: "pointer", textDecoration: "underline" }} onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? "Already have an account? Sign in" : "Need an account? Register"}
          </button>
        </p>
      </div>
    </div>
  );
}

