import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

export function MyAppointmentsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<any[]>("/appointments");
      setItems(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const cancelVisit = async (id: string) => {
    try {
      await apiRequest("/appointments/" + id + "/status", {
        method: "PATCH",
        body: JSON.stringify({ status: "cancelled" }),
      });
      load();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <h2>My Clinic Appointments</h2>
      {error && <div className="alert-error">{error}</div>}
      {loading ? <p>Loading your appointments...</p> : items.length === 0 ? (
        <div className="card"><p>You have no appointments yet. Visit Clinic Slots to book one.</p></div>
      ) : (
        items.map((a) => (
          <div key={a._id} className="card" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
            <div>
              <span className="badge">{a.status.toUpperCase()}</span>
              <h3 style={{ margin: "0.4rem 0" }}>{a.slotId?.department || "Clinic Visit"}</h3>
              <p style={{ margin: 0 }}>{a.slotId?.date} | {a.slotId?.startTime} - {a.slotId?.endTime}</p>
              <p style={{ margin: "0.25rem 0", color: "#475569" }}>Reason: {a.reason}</p>
            </div>
            {a.status === "booked" && (
              <button className="btn btn-danger" onClick={() => cancelVisit(a._id)}>Cancel Visit</button>
            )}
          </div>
        ))
      )}
    </div>
  );
}

