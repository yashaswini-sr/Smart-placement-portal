import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../api/axiosInstance";

const MentorDashboard = () => {
  const { user, logout } = useAuth();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStudents = async () => {
    try {
      setError("");

      const res = await axiosInstance.get("/mentors/my-students");

      setStudents(res.data.students || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load assigned students"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleAction = async (studentProfileId, action) => {
    try {
      setError("");

      await axiosInstance.patch(
        `/mentors/verify/${studentProfileId}`,
        { action }
      );

      await fetchStudents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Action failed"
      );
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-6 py-10">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-widest text-sky-400">
              Mentor Dashboard
            </p>

            <h1 className="mt-2 text-3xl font-semibold">
              Welcome, {user?.name}
            </h1>
          </div>

          <button
            type="button"
            onClick={logout}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
          >
            Log out
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-800 bg-red-950/40 p-4 text-red-300">
            {error}
          </div>
        )}

        {/* Assigned Students */}
        <section>
          <h2 className="mb-4 text-2xl font-semibold">
            Your Assigned Students
          </h2>

          {loading ? (
            <p className="text-slate-400">
              Loading...
            </p>
          ) : students.length === 0 ? (
            <p className="text-slate-400">
              No students assigned to you yet.
            </p>
          ) : (
            <div className="space-y-4">
              {students.map((s) => (
                <div
                  key={s._id}
                  className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-900 p-5 sm:flex-row sm:items-center sm:justify-between"
                >

                  {/* Student Details */}
                  <div>
                    <h3 className="text-lg font-semibold">
                      {s.user?.name || "Unknown Student"}
                    </h3>

                    <p className="text-sm text-slate-400">
                      {s.user?.email || "No email"}
                    </p>

                    <p className="mt-1 text-sm text-slate-300">
                      USN: {s.usn || "N/A"} • CGPA:{" "}
                      {s.cgpa ?? "N/A"} • Backlogs:{" "}
                      {s.backlogs ?? "N/A"}
                    </p>

                    {/* Resume */}
                    {s.resumeUrl && (
                      <div className="mt-2">
                        <a
                          href={s.resumeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sm text-sky-400 underline hover:text-sky-300"
                        >
                          View Resume
                        </a>
                      </div>
                    )}

                    {/* Verification Status */}
                    <p className="mt-2 text-sm">
                      Status:{" "}
                      <span
                        className={
                          s.verificationStatus === "verified"
                            ? "text-emerald-400"
                            : "text-amber-400"
                        }
                      >
                        {s.verificationStatus || "pending"}
                      </span>
                    </p>
                  </div>

                  {/* Verify / Unverify */}
                  <div>
                    {s.verificationStatus !== "verified" ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleAction(s._id, "verify")
                        }
                        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
                      >
                        Verify
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          handleAction(s._id, "reject")
                        }
                        className="rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-600"
                      >
                        Unverify
                      </button>
                    )}
                  </div>

                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
};

export default MentorDashboard;