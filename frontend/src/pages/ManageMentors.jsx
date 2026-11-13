import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";

const DEPARTMENTS = ["CSE", "ISE", "ECE", "EEE", "Mechanical", "Civil", "AI & DS"];

const ManageMentors = () => {
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({ name: "", email: "", password: "", department: "" });
  const [assignDept, setAssignDept] = useState("");

  const fetchMentors = async () => {
    try {
      const res = await axiosInstance.get("/mentors");
      setMentors(res.data.mentors);
    } catch (err) {
      setError("Failed to load mentors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMentors();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreateMentor = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await axiosInstance.post("/mentors", form);
      setSuccess(`Mentor ${form.name} created successfully`);
      setForm({ name: "", email: "", password: "", department: "" });
      fetchMentors();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create mentor");
    }
  };

  const handleAutoAssign = async () => {
    if (!assignDept) {
      setError("Select a department first");
      return;
    }
    setError("");
    setSuccess("");
    try {
      const res = await axiosInstance.post("/mentors/auto-assign", { department: assignDept });
      setSuccess(res.data.message);
      fetchMentors();
    } catch (err) {
      setError(err.response?.data?.message || "Auto-assignment failed");
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-6 py-10">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-semibold mb-6">Manage Mentors</h1>

        {error && (
          <div className="mb-4 rounded-lg border border-red-800 bg-red-950/40 p-4 text-red-300">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 rounded-lg border border-emerald-800 bg-emerald-950/40 p-4 text-emerald-300">
            {success}
          </div>
        )}

        {/* Create Mentor Form */}
        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
          <h2 className="text-xl font-semibold mb-4">Add New Mentor</h2>
          <form onSubmit={handleCreateMentor} className="space-y-4">
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Mentor Name"
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-500"
            />
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Mentor Email"
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-500"
            />
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Temporary Password"
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-500"
            />
            <select
              name="department"
              value={form.department}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-500"
            >
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <button
              type="submit"
              className="w-full rounded-lg bg-sky-600 px-4 py-3 font-medium hover:bg-sky-500"
            >
              Create Mentor
            </button>
          </form>
        </section>

        {/* Auto-assign */}
        <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
          <h2 className="text-xl font-semibold mb-4">Auto-Assign Students to Mentors</h2>
          <div className="flex gap-3">
            <select
              value={assignDept}
              onChange={(e) => setAssignDept(e.target.value)}
              className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-500"
            >
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <button
              onClick={handleAutoAssign}
              type="button"
              className="rounded-lg bg-emerald-600 px-6 py-3 font-medium hover:bg-emerald-500"
            >
              Auto-Assign
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Evenly distributes all unassigned students in the selected department across that department's mentors.
          </p>
        </section>

        {/* Mentor List */}
        <section>
          <h2 className="mb-4 text-2xl font-semibold">All Mentors</h2>
          {loading ? (
            <p className="text-slate-400">Loading...</p>
          ) : mentors.length === 0 ? (
            <p className="text-slate-400">No mentors added yet.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {mentors.map((m) => (
                <div key={m.id} className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                  <h3 className="text-lg font-semibold">{m.name}</h3>
                  <p className="text-slate-400 text-sm">{m.email}</p>
                  <p className="mt-2 text-sky-400">{m.department}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    {m.assignedStudentCount} students assigned
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default ManageMentors;