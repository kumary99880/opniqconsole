// CheckAvailability.jsx
import React, { useState } from "react";
import axios from "axios";

export default function CheckAvailability({ doctorId }) {
  const [date, setDate] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [result, setResult] = useState(null);

  const check = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(`${import.meta.env.VITE_DOCTOR_API_URL}/check-availability`,
        { date, from, to }, { headers: { Authorization: `Bearer ${token}` } });
      setResult(res.data);
    } catch (err) {
      setResult({ success:false, message: err.response?.data?.message || "Error" });
    }
  };

  return (
    <div className="p-4 bg-white rounded shadow">
      <h3 className="font-semibold mb-2">Check Availability</h3>
      <div className="grid grid-cols-2 gap-2">
        <input type="date" value={date} onChange={e => setDate(e.target.value)} className="border px-2 py-1 rounded" />
        <input type="time" value={from} onChange={e => setFrom(e.target.value)} className="border px-2 py-1 rounded" />
        <input type="time" value={to} onChange={e => setTo(e.target.value)} className="border px-2 py-1 rounded" />
      </div>
      <div className="mt-3">
        <button onClick={check} className="bg-[#00332f] text-white px-3 py-1 rounded">Check</button>
      </div>

      {result && (
        <div className="mt-3">
          {result.available ? (
            <div className="text-green-600">Available</div>
          ) : (
            <div className="text-red-600">Not available: {result.reason || result.message}</div>
          )}
        </div>
      )}
    </div>
  );
}
