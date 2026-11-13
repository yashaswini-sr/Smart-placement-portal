import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getHealth } from "../api/health";

const Home = () => {
  const [status, setStatus] = useState("checking...");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const data = await getHealth();
        setStatus(data.status);
        setError("");
      } catch {
        setStatus("unreachable");
        setError("Could not reach the backend. Make sure it is running on port 5000.");
      }
    };

    fetchHealth();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-6">
      <section className="max-w-xl w-full rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl">
        <p className="text-sm uppercase tracking-widest text-sky-400">Day 1 setup</p>
        <h1 className="mt-2 text-3xl font-semibold">Smart Placement Portal</h1>
        <p className="mt-3 text-slate-400">
          Placeholder homepage to confirm the frontend can talk to the Express API.
        </p>
        <div className="mt-6 rounded-xl bg-slate-950 border border-slate-800 px-4 py-3">
          <p className="text-sm text-slate-400">Backend health</p>
          <p className="mt-1 text-2xl font-medium text-emerald-400">
            GET /api/health → {status}
          </p>
          {error ? <p className="mt-2 text-sm text-rose-400">{error}</p> : null}
        </div>
        <div className="mt-6 flex gap-3">
          <Link
            className="flex-1 rounded-lg bg-sky-500 py-2.5 text-center font-medium text-slate-950 hover:bg-sky-400"
            to="/login"
          >
            Log in
          </Link>
          <Link
            className="flex-1 rounded-lg border border-slate-700 py-2.5 text-center font-medium text-slate-100 hover:bg-slate-800"
            to="/signup"
          >
            Sign up
          </Link>
        </div>
      </section>
    </main>
  );
};

export default Home;
