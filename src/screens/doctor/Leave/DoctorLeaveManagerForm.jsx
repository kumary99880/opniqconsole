// DoctorLeaveManager.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

function toPayloadDate(d) {
  if (!d) return "";
  const dt = new Date(d);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const day = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function DoctorLeaveManager({ doctorId }) {
  const [leaves, setLeaves] = useState({ leaveDates: [], leaveRanges: [], weeklyLeave: {} });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // form state
  const [type, setType] = useState("single"); // single | range
  const [date, setDate] = useState("");
  const [isFullDay, setIsFullDay] = useState(true);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    fetchLeaves();
  }, [doctorId]);

  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${import.meta.env.VITE_DOCTOR_API_URL}/${doctorId}/leaves`,
         {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLeaves(res.data.data);
    } catch (err) {
      console.error(err); setError("Failed to load leaves");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    setError("");
    try {
      const token = localStorage.getItem("token");
      const payload = type === "single"
        ? { type: "single", date: toPayloadDate(date), isFullDay, from: from || "", to: to || "", reason }
        : { type: "range", start: toPayloadDate(start), end: toPayloadDate(end), reason };

      await axios.post(`${import.meta.env.VITE_DOCTOR_API_URL}/leaves`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // clear and refresh
      setDate(""); setStart(""); setEnd(""); setFrom(""); setTo(""); setReason("");
      fetchLeaves();
    } catch (err) {
      console.error(err); setError(err.response?.data?.message || "Failed to add leave");
    }
  };



  return (
    <div className="space-y-4">
      <div className="p-4 bg-white rounded shadow">
        <h3 className="font-semibold mb-2">Add Leave</h3>

        <div className="grid grid-cols-2 gap-2">
          <label className="col-span-2">
            <input type="radio" checked={type==="single"} onChange={()=>setType("single")} /> Single Day
            <input type="radio" checked={type==="range"} onChange={()=>setType("range")} className="ml-3" /> Range
          </label>

          {type === "single" ? (
            <>
              <div>
                <label className="block text-xs">Date</label>
                <input type="date" value={date} onChange={(e)=>setDate(e.target.value)} className="w-full border px-2 py-1 rounded"/>
              </div>

              <div>
                <label className="block text-xs">Full day?</label>
                <select value={isFullDay ? "true" : "false"} onChange={e=>setIsFullDay(e.target.value==="true")} className="w-full border px-2 py-1 rounded">
                  <option value="true">Yes</option>
                  <option value="false">No (partial)</option>
                </select>
              </div>

              {!isFullDay && (
                <>
                  <div>
                    <label className="block text-xs">From</label>
                    <input type="time" value={from} onChange={(e)=>setFrom(e.target.value)} className="w-full border px-2 py-1 rounded"/>
                  </div>
                  <div>
                    <label className="block text-xs">To</label>
                    <input type="time" value={to} onChange={(e)=>setTo(e.target.value)} className="w-full border px-2 py-1 rounded"/>
                  </div>
                </>
              )}

              <div className="col-span-2">
                <label className="block text-xs">Reason (optional)</label>
                <input className="w-full border px-2 py-1 rounded" value={reason} onChange={(e)=>setReason(e.target.value)}/>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs">Start Date</label>
                <input type="date" value={start} onChange={(e)=>setStart(e.target.value)} className="w-full border px-2 py-1 rounded"/>
              </div>
              <div>
                <label className="block text-xs">End Date</label>
                <input type="date" value={end} onChange={(e)=>setEnd(e.target.value)} className="w-full border px-2 py-1 rounded"/>
              </div>
              <div className="col-span-2">
                <label className="block text-xs">Reason (optional)</label>
                <input className="w-full border px-2 py-1 rounded" value={reason} onChange={(e)=>setReason(e.target.value)}/>
              </div>
            </>
          )}
        </div>

        <div className="mt-3">
          <button onClick={handleAdd} className="bg-[#00332f] text-white px-3 py-1 rounded">Add Leave</button>
          {error && <div className="text-red-500 mt-2">{error}</div>}
        </div>
      </div>

      
    </div>
  );
}
