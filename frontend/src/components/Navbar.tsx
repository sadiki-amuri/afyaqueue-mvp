import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header style={{ background: "#0f766e", color: "#fff", padding: "0.75rem 1rem" }}>
      <div className="container" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", padding: 0 }}>
        <Link to="/" style={{ color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: "1.1rem" }}>
          AfyaQueue Clinic (SDG 3.8)
        </Link>
        {user && (
          <nav style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
            <Link to="/slots" style={{ color: "#fff" }}>Clinic Slots</Link>
            {user.role === "patient" && <Link to="/my-visits" style={{ color: "#fff" }}>My Visits</Link>}
            {user.role === "staff" && <Link to="/staff" style={{ color: "#fff" }}>Staff Desk</Link>}
            <button className="btn btn-secondary" style={{ padding: "0.3rem 0.65rem" }} onClick={() => { logout(); navigate("/auth"); }}>
              Exit ({user.role})
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}

