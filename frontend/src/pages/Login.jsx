import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth, getDashboardPath } from "../context/AuthContext";

const Login = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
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
      const loggedInUser = await login(form.email, form.password);
      navigate(getDashboardPath(loggedInUser.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Invalid credentials");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-sky-50 via-slate-50 to-emerald-50/70 px-4 py-10 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-sky-100/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-20 h-72 w-72 rounded-full bg-emerald-100/60 blur-3xl"
      />

      <div className="relative w-full max-w-md">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm shadow-slate-200/70">
          <div className="h-1.5 bg-gradient-to-r from-sky-200 via-blue-300 to-emerald-200" />

          <div className="p-6 sm:p-8">
            <div className="mb-7 border-b border-slate-200 pb-5">
              <div className="mb-4 inline-flex items-center rounded-md border border-sky-100 bg-sky-50 px-3 py-1.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#0b2545]">
                  College Placement Portal
                </span>
              </div>
              <p className="text-sm font-medium text-slate-700">
                Malnad College of Engineering
              </p>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
                Sign in
              </h1>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Sign in with your registered account to access the placement portal.
              </p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">
                  College email
                </span>
                <input
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0b2545] focus:outline-none focus:ring-2 focus:ring-[#0b2545]/20"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  placeholder="you@college.edu"
                  required
                />
                <span className="mt-1 block text-xs text-slate-500">
                  Use your registered college email address.
                </span>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-slate-700">
                  Password
                </span>
                <input
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0b2545] focus:outline-none focus:ring-2 focus:ring-[#0b2545]/20"
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  required
                />
              </label>

              {error ? (
                <p
                  className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                  role="alert"
                  aria-live="polite"
                >
                  {error}
                </p>
              ) : null}

              <button
                className="inline-flex w-full items-center justify-center rounded-md bg-[#0b2545] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#13315c] focus:outline-none focus:ring-2 focus:ring-[#0b2545] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                type="submit"
                disabled={submitting}
              >
                {submitting ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <p className="mt-6 border-t border-slate-200 pt-5 text-sm text-slate-600">
              Need an account?{" "}
              <Link
                className="font-medium text-[#0b2545] underline-offset-4 hover:text-[#13315c] hover:underline"
                to="/signup"
              >
                Sign up
              </Link>
            </p>
          </div>
        </section>
        <p className="mt-4 text-center text-xs text-slate-500">
          Authorized access for students and placement teams.
        </p>
      </div>
    </main>
  );
};

export default Login;
