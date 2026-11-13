import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth, getDashboardPath } from "../context/AuthContext";

const inputClass =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-blue-800 focus:ring-2 focus:ring-blue-100";
const labelClass = "block text-sm font-medium text-slate-700";

const Signup = () => {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const newUser = await register(form.name, form.email, form.password, form.role);
      navigate(getDashboardPath(newUser.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Could not create account");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 text-slate-800 sm:px-6">
      <section className="w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60">
        <div className="grid md:grid-cols-[0.9fr_1.1fr]">
          <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#0b2545] p-8 text-white md:flex lg:p-10">
            <div aria-hidden="true" className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" />
            <div aria-hidden="true" className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full border border-white/10" />
            <div className="relative">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">Placement Portal</p>
              <div className="mt-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-xl font-bold">CM</div>
              <h1 className="mt-6 text-3xl font-bold leading-tight lg:text-4xl">Create your portal account</h1>
              <p className="mt-4 max-w-sm text-sm leading-6 text-blue-100">
                Access placement resources, academic opportunities, and the tools available for your selected role.
              </p>
            </div>
            <div className="relative mt-12 border-t border-white/15 pt-5">
              <p className="text-sm font-semibold text-white">One portal. Role-based access.</p>
              <p className="mt-1 text-xs leading-5 text-blue-200">Use your account details to get started.</p>
            </div>
          </aside>

          <div className="p-6 sm:p-8 lg:p-10">
            <div className="mb-7 md:hidden">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-800">Placement Portal</p>
            </div>
            <div className="mb-7">
              <p className="text-sm font-semibold text-blue-800">Create account</p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#0b2545] sm:text-3xl">Sign up</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Enter your details and choose the role associated with this account.
              </p>
            </div>

            {error && (
              <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                {error}
              </div>
            )}

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="signup-name" className={labelClass}>Full name</label>
                <input
                  id="signup-name"
                  className={inputClass}
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                />
              </div>

              <div>
                <label htmlFor="signup-email" className={labelClass}>Email address</label>
                <input
                  id="signup-email"
                  className={inputClass}
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>

              <div>
                <label htmlFor="signup-password" className={labelClass}>Password</label>
                <input
                  id="signup-password"
                  className={inputClass}
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  minLength={6}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  required
                />
                <p className="mt-1.5 text-xs text-slate-500">Use at least 6 characters.</p>
              </div>

              <div>
                <label htmlFor="signup-role" className={labelClass}>Account role</label>
                <select
                  id="signup-role"
                  className={inputClass}
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                >
                  <option value="student">Student</option>
                  <option value="recruiter">Recruiter</option>
                  <option value="placement_cell">Placement Cell</option>
                </select>
                <p className="mt-1.5 text-xs text-slate-500">Your role determines which dashboard opens after registration.</p>
              </div>

              <button
                className="inline-flex w-full items-center justify-center rounded-lg bg-[#0b2545] px-4 py-3 font-semibold text-white transition hover:bg-[#13315c] disabled:cursor-not-allowed disabled:opacity-60"
                type="submit"
                disabled={submitting}
              >
                {submitting ? "Creating account..." : "Create account"}
              </button>
            </form>

            <p className="mt-6 text-sm text-slate-600">
              Already registered?{" "}
              <Link className="font-semibold text-blue-800 underline-offset-4 hover:text-blue-950 hover:underline" to="/login">
                Log in
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Signup;
