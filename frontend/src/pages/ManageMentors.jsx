import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";

const DEPARTMENTS = ["CSE","MCA", "ISE", "ECE", "EEE", "Mechanical", "Civil", "AI & DS"];

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-[#0b2545] focus:ring-2 focus:ring-[#0b2545]/10";
const primaryButtonClass =
  "inline-flex items-center justify-center rounded-xl bg-[#0b2545] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#13315c] disabled:cursor-not-allowed disabled:opacity-50";

const ManageMentors = () => {
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ name: "", email: "", password: "", department: "" });
  const [assignDept, setAssignDept] = useState("");
  const [creating, setCreating] = useState(false);
  const [assigning, setAssigning] = useState(false);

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

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreateMentor = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setCreating(true);
    try {
      await axiosInstance.post("/mentors", form);
      setSuccess(`Mentor ${form.name} created successfully`);
      setForm({ name: "", email: "", password: "", department: "" });
      await fetchMentors();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create mentor");
    } finally {
      setCreating(false);
    }
  };

  const handleAutoAssign = async () => {
    if (!assignDept) {
      setError("Select a department first");
      return;
    }
    setError("");
    setSuccess("");
    setAssigning(true);
    try {
      const res = await axiosInstance.post("/mentors/auto-assign", {
        department: assignDept,
      });
      setSuccess(res.data.message);
      await fetchMentors();
    } catch (err) {
      setError(err.response?.data?.message || "Auto-assignment failed");
    } finally {
      setAssigning(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 border-b border-slate-200 pb-6">
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.14em] text-[#0b2545]">
            Placement Administration
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Manage Mentors
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Create mentor accounts, assign students by department, and review current mentor allocations.
          </p>
        </header>

        {error && (
          <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}
        {success && (
          <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {success}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5">
              <h2 className="text-xl font-semibold text-slate-900">Add New Mentor</h2>
              <p className="mt-1 text-sm text-slate-600">
                Create an account and assign the mentor to a department.
              </p>
            </div>
            <form onSubmit={handleCreateMentor} className="space-y-4">
              <div>
                <label htmlFor="mentor-name" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Full name
                </label>
                <input
                  id="mentor-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter mentor name"
                  autoComplete="name"
                  required
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="mentor-email" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Email address
                </label>
                <input
                  id="mentor-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="mentor@college.edu"
                  autoComplete="email"
                  required
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="mentor-password" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Temporary password
                </label>
                <input
                  id="mentor-password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Set a temporary password"
                  autoComplete="new-password"
                  required
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="mentor-department" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Department
                </label>
                <select
                  id="mentor-department"
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <button type="submit" disabled={creating} className={`${primaryButtonClass} w-full`}>
                {creating ? "Creating mentor..." : "Create Mentor"}
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5">
              <h2 className="text-xl font-semibold text-slate-900">Auto-Assign Students</h2>
              <p className="mt-1 text-sm text-slate-600">
                Distribute unassigned students across mentors in the selected department.
              </p>
            </div>
            <div className="space-y-4">
              <div>
                <label htmlFor="assign-department" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Department
                </label>
                <select
                  id="assign-department"
                  value={assignDept}
                  onChange={(e) => setAssignDept(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <button
                onClick={handleAutoAssign}
                type="button"
                disabled={assigning}
                className={primaryButtonClass}
              >
                {assigning ? "Assigning students..." : "Auto-Assign Students"}
              </button>
              <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm leading-6 text-blue-900">
                Only unassigned students in the selected department are included in this operation.
              </div>
            </div>
          </section>
        </div>

        <section className="mt-8">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">All Mentors</h2>
              <p className="mt-1 text-sm text-slate-600">
                {loading ? "Loading mentor records..." : `${mentors.length} mentor${mentors.length === 1 ? "" : "s"} registered`}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600 shadow-sm">
              Loading mentors...
            </div>
          ) : mentors.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
              <h3 className="font-semibold text-slate-800">No mentors added yet</h3>
              <p className="mt-1 text-sm text-slate-600">Create a mentor account using the form above.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {mentors.map((m) => (
                <article key={m.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg font-bold text-[#0b2545]">
                      {(m.name || "M").trim().charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="break-words text-lg font-semibold text-slate-900">{m.name}</h3>
                      <p className="mt-1 break-all text-sm text-slate-600">{m.email}</p>
                      <span className="mt-3 inline-flex rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-[#0b2545]">
                        {m.department}
                      </span>
                    </div>
                  </div>
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <p className="text-sm text-slate-600">
                      <span className="font-semibold text-slate-900">{m.assignedStudentCount ?? 0}</span>{" "}
                      students assigned
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default ManageMentors;
