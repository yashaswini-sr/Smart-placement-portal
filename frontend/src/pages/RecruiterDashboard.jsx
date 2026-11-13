import { useAuth } from "../context/AuthContext";

const RecruiterDashboard = () => {
  const { user, logout } = useAuth();

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-6">
      <section className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-xl">
        <p className="text-sm uppercase tracking-widest text-sky-400">Recruiter dashboard</p>
        <h1 className="mt-2 text-3xl font-semibold">
          Welcome, {user?.name} ({user?.role})
        </h1>
        <button
          className="mt-6 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
          type="button"
          onClick={logout}
        >
          Log out
        </button>
      </section>
    </main>
  );
};

export default RecruiterDashboard;
