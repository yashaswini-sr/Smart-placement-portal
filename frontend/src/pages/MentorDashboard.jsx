import { useEffect, useState } from "react";
import AppLayout from "../components/AppLayout";
import axiosInstance from "../api/axiosInstance";

const MentorDashboard = () => {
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
        err.response?.data?.message || "Failed to load assigned students"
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
      await axiosInstance.patch(`/mentors/verify/${studentProfileId}`, {
        action,
      });
      await fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || "Action failed");
    }
  };

  const getStatusBadge = (status) => {
    const currentStatus = status || "pending";
    const badgeClass =
      currentStatus === "verified"
        ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
        : "border border-amber-200 bg-amber-50 text-amber-700";

    return (
      <span
        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${badgeClass}`}
      >
        {currentStatus}
      </span>
    );
  };

  return (
    <AppLayout
      title="Mentor Dashboard"
      subtitle="Review your assigned students and manage their profile verification status."
      actions={
        <a
          href="/mentor-interviews"
          className="inline-flex items-center justify-center rounded-md bg-[#0b2545] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#13315c] focus:outline-none focus:ring-2 focus:ring-[#0b2545] focus:ring-offset-2"
        >
          Manage Interviews
        </a>
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <section className="overflow-hidden rounded-lg border border-sky-100 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-sky-100 bg-sky-50/80 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Assigned Students
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Review student details, resumes, and verification status.
            </p>
          </div>
          {!loading && (
            <span className="text-xs text-slate-500">
              {students.length} {students.length === 1 ? "student" : "students"}
            </span>
          )}
        </div>

        {loading ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm text-slate-500">Loading assigned students...</p>
          </div>
        ) : students.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <h3 className="text-sm font-medium text-slate-800">
              No students assigned
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Students assigned to you will appear here when they become available.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left">
              <thead className="bg-sky-50/90">
                <tr>
                  <th className="whitespace-nowrap px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Student
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
                    USN
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
                    CGPA
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Backlogs
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Verification
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Resume
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-600">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {students.map((student) => (
                  <tr key={student._id} className="even:bg-emerald-50/30 hover:bg-sky-50/80">
                    <td className="min-w-52 px-5 py-4">
                      <p className="text-sm font-medium text-slate-900">
                        {student.user?.name || "Unknown Student"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {student.user?.email || "No email available"}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-700">
                      {student.usn || "N/A"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-700">
                      {student.cgpa ?? "N/A"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-700">
                      {student.backlogs ?? "N/A"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      {getStatusBadge(student.verificationStatus)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm">
                      {student.resumeUrl ? (
                        <a
                          href={student.resumeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-[#0b2545] underline decoration-slate-300 underline-offset-2 hover:text-[#13315c]"
                        >
                          View Resume
                        </a>
                      ) : (
                        <span className="text-slate-400">Not provided</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      {student.verificationStatus !== "verified" ? (
                        <button
                          type="button"
                          onClick={() => handleAction(student._id, "verify")}
                          className="rounded-md bg-[#0b2545] px-3 py-2 text-sm font-medium text-white transition hover:bg-[#13315c] focus:outline-none focus:ring-2 focus:ring-[#0b2545] focus:ring-offset-2"
                        >
                          Verify
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAction(student._id, "reject")}
                          className="rounded-md border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                        >
                          Unverify
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AppLayout>
  );
};

export default MentorDashboard;
