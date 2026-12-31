import React, { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

interface Slot {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  department: string;
  capacity: number;
  bookedCount: number;
}

export function SlotsPage() {
  const { user } = useAuth();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [department, setDepartment] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [okMsg, setOkMsg] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadSlots = async () => {
    setLoading(true);
    setError("");
    try {
      const q = new URLSearchParams({ page: String(page), limit: "6" });
      if (department) q.set("department", department);
      const res = await apiRequest<{ items: Slot[]; totalPages: number }>("/slots?" + q.toString());
      setSlots(res.items);
      setTotalPages(res.totalPages || 1);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadSlots(); }, [department, page]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) return;
    setSubmitting(true);
    setError("");
    setOkMsg("");
    try {
      await apiRequest("/appointments", {
        method: "POST",
        body: JSON.stringify({ slotId: selectedSlot._id, reason }),
      });
      setOkMsg("Appointment booked for " + selectedSlot.department + " (" + selectedSlot.startTime + ")!");
      setSelectedSlot(null);
      setReason("");
      loadSlots();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <h2>Available Clinic Consultation Slots</h2>
      {error && <div className="alert-error">{error}</div>}
      {okMsg && <div className="alert-ok">{okMsg}</div>}

      <div className="card" style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
        <label style={{ fontWeight: 600 }}>Department:</label>
        <select className="input" style={{ maxWidth: 260, margin: 0 }} value={department} onChange={(e) => { setPage(1); setDepartment(e.target.value); }}>
          <option value="">All Departments</option>
          <option value="General Consultation">General Consultation</option>
          <option value="Maternal & Child Health">Maternal & Child Health</option>
          <option value="Pharmacy Refill">Pharmacy Refill</option>
        </select>
      </div>

      {selectedSlot && (
        <div className="card" style={{ borderColor: "#0f766e" }}>
          <h3 style={{ marginTop: 0 }}>Confirm Booking: {selectedSlot.department} ({selectedSlot.date} at {selectedSlot.startTime})</h3>
          <form onSubmit={handleBook}>
            <label>Reason for Visit</label>
            <input className="input" placeholder="e.g., Routine fever checkup" value={reason} onChange={(e) => setReason(e.target.value)} required minLength={3} />
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button className="btn" disabled={submitting}>{submitting ? "Booking..." : "Confirm Appointment"}</button>
              <button type="button" className="btn btn-secondary" onClick={() => setSelectedSlot(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <p>Loading clinic slots...</p> : slots.length === 0 ? (
        <div className="card"><p>No clinic slots match this filter.</p></div>
      ) : (
        <div className="grid">
          {slots.map((s) => {
            const left = s.capacity - s.bookedCount;
            return (
              <div key={s._id} className="card">
                <span className="badge">{s.department}</span>
                <h3 style={{ marginBottom: "0.25rem" }}>{s.date}</h3>
                <p style={{ margin: "0.25rem 0", fontWeight: 600 }}>{s.startTime} - {s.endTime}</p>
                <p style={{ color: "#475569", fontSize: "0.9rem" }}>Spots remaining: {left} / {s.capacity}</p>
                {user?.role === "patient" && (
                  <button className="btn" disabled={left <= 0} onClick={() => setSelectedSlot(s)}>
                    {left <= 0 ? "Slot Full" : "Book This Slot"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center", marginTop: "1rem" }}>
        <button className="btn btn-secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span style={{ padding: "0.5rem" }}>Page {page} of {totalPages}</span>
        <button className="btn btn-secondary" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}

