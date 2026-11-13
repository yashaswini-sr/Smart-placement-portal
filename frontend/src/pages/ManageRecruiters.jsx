import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";

const inputClassName =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-[#0b2545] focus:ring-2 focus:ring-[#0b2545]/10";

const labelClassName = "mb-1.5 block text-sm font-medium text-slate-700";

const ManageRecruiters = () => {
  const [recruiters, setRecruiters] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    companyId: "",
  });

  const fetchData = async () => {
    try {
      const [recruitersRes, companiesRes] = await Promise.all([
        axiosInstance.get("/recruiters"),
        axiosInstance.get("/companies"),
      ]);
      setRecruiters(recruitersRes.data.recruiters);
      setCompanies(companiesRes.data.companies);
    } catch (err) {
      setError("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setCreating(true);

    try {
      const res = await axiosInstance.post("/recruiters", form);
      setSuccess(res.data.message);
      setForm({ name: "", email: "", password: "", companyId: "" });
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create recruiter");
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 text-slate-700">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-[#0b2545]" />
          <p className="text-sm font-medium">Loading recruiter information...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 border-b border-slate-200 pb-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#0b2545]">
            Administration
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Manage Recruiters
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Create recruiter accounts and associate each recruiter with a company.
          </p>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}
        {success && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            {success}
          </div>
        )}

        <section className="mb-9 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-slate-900">Add New Recruiter</h2>
            <p className="mt-1 text-sm text-slate-500">
              Enter the account details and select the associated company.
            </p>
          </div>

          <form onSubmit={handleCreate} className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="recruiter-name" className={labelClassName}>
                Recruiter name
              </label>
              <input
                id="recruiter-name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter full name"
                autoComplete="name"
                required
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="recruiter-email" className={labelClassName}>
                Email address
              </label>
              <input
                id="recruiter-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="name@company.com"
                autoComplete="email"
                required
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="recruiter-password" className={labelClassName}>
                Temporary password
              </label>
              <input
                id="recruiter-password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Set a temporary password"
                autoComplete="new-password"
                required
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="recruiter-company" className={labelClassName}>
                Associated company
              </label>
              <select
                id="recruiter-company"
                name="companyId"
                value={form.companyId}
                onChange={handleChange}
                required
                className={inputClassName}
              >
                <option value="">Select a company...</option>
                {companies.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={creating}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0b2545] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#13315c] focus:outline-none focus:ring-2 focus:ring-[#0b2545]/30 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {creating && (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                )}
                {creating ? "Creating recruiter..." : "Create Recruiter"}
              </button>
            </div>
          </form>
        </section>

        <section>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">All Recruiters</h2>
              <p className="mt-1 text-sm text-slate-500">
                {recruiters.length} {recruiters.length === 1 ? "recruiter" : "recruiters"} registered
              </p>
            </div>
          </div>

          {recruiters.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-10 text-center">
              <h3 className="font-semibold text-slate-800">No recruiters added yet</h3>
              <p className="mt-1 text-sm text-slate-500">
                Recruiter accounts will appear here after they are created.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {recruiters.map((r) => (
                <article
                  key={r.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-[#0b2545]">
                      {(r.name || "R").trim().charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="break-words text-base font-semibold text-slate-900">
                        {r.name}
                      </h3>
                      <p className="mt-1 break-all text-sm text-slate-600">{r.email}</p>
                      <p className="mt-3 inline-flex rounded-md border border-blue-100 bg-blue-50 px-2.5 py-1 text-xs font-medium text-[#0b2545]">
                        {r.company || "No company assigned"}
                      </p>
                    </div>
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

export default ManageRecruiters;
