import React, { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

export function StaffDashboardPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [date, setDate] = useState("2027-01-13");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("09:30");
  const [department, setDepartment] = useState("General Consultation");
  const [capacity, setCapacity] = useState(3);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const loadAll = async () => {
    try {
      const data = await apiRequest<any[]>("/appointments");
      setAppointments(data);
    } catch (err: any) {
      setError(err.message);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const createSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      await apiRequest("/slots", {
        method: "POST",
        body: JSON.stringify({ date, startTime, endTime, department, capacity: Number(capacity) }),
      });
      setMsg("New clinic slot published!");
    } catch (err: any) {
      setError(err.message);
    }
  };

  const markCompleted = async (id: string) => {
    try {
      await apiRequest("/appointments/" + id + "/status", {
        method: "PATCH",
        body: JSON.stringify({ status: "completed" }),
      });
      loadAll();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const completedCount = appointments.filter((a) => a.status === "completed").length;
  const activeCount = appointments.filter((a) => a.status !== "cancelled").length;
  const completionRate = activeCount > 0 ? Math.round((completedCount / activeCount) * 100) : 0;

  return (
    <div className="container">
      <h2>Clinic Staff Queue Desk</h2>
      <div className="card">
        <strong>Queue Completion Rate (SDG 3.8 Target: 80%):</strong> {completionRate}% ({completedCount} / {activeCount} active visits completed)
      </div>
      {error && <div className="alert-error">{error}</div>}
      {msg && <div className="alert-ok">{msg}</div>}

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Publish New Consultation Slot</h3>
        <form onSubmit={createSlot} className="grid">
          <div>
            <label>Date</label>
            <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div>
            <label>Department</label>
            <select className="input" value={department} onChange={(e) => setDepartment(e.target.value)}>
              <option value="General Consultation">General Consultation</option>
              <option value="Maternal & Child Health">Maternal & Child Health</option>
              <option value="Pharmacy Refill">Pharmacy Refill</option>
            </select>
          </div>
          <div>
            <label>Start Time</label>
            <input className="input" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
          </div>
          <div>
            <label>End Time</label>
            <input className="input" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
          </div>
          <div>
            <label>Capacity</label>
            <input className="input" type="number" min={1} max={50} value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} required />
          </div>
          <div style={{ display: "flex", alignItems: "end", paddingBottom: "0.75rem" }}>
            <button className="btn" style={{ width: "100%" }}>Create Slot</button>
          </div>
        </form>
      </div>

      <h3>Scheduled Patient Appointments</h3>
      {appointments.map((a) => (
        <div key={a._id} className="card" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
          <div>
            <span className="badge">{a.status.toUpperCase()}</span>
            <p style={{ margin: "0.35rem 0", fontWeight: 600 }}>{a.patientId?.fullName} ({a.patientId?.email})</p>
            <p style={{ margin: 0 }}>{a.slotId?.department} — {a.slotId?.date} ({a.slotId?.startTime})</p>
            <p style={{ margin: "0.25rem 0", color: "#475569" }}>Reason: {a.reason}</p>
          </div>
          {a.status === "booked" && (
            <button className="btn" onClick={() => markCompleted(a._id)}>Mark Completed</button>
          )}
        </div>
      ))}
    </div>
  );
}

