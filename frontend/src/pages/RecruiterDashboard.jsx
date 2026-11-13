import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../api/axiosInstance";
import AppLayout from "../components/AppLayout";

const RecruiterDashboard = () => {
  const { user } = useAuth();

  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch companies to find which one(s) belong to this recruiter
  const fetchMyCompany = async () => {
    try {
      const res = await axiosInstance.get("/companies");
      const myCompanies = res.data.companies.filter(
        (c) =>
          c.linkedRecruiter === user._id ||
          c.linkedRecruiter?._id === user._id
      );
      setCompanies(myCompanies);
      if (myCompanies.length > 0) {
        setSelectedCompany(myCompanies[0]);
      }
    } catch (err) {
      setError("Failed to load your company");
    } finally {
      setLoading(false);
    }
  };

  const fetchApplicants = async (companyId) => {
    try {
      const res = await axiosInstance.get(
        `/applications/company/${companyId}`
      );
      setApplicants(res.data.applications);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load applicants"
      );
    }
  };

  useEffect(() => {
    fetchMyCompany();
  }, []);

  useEffect(() => {
    if (selectedCompany) {
      fetchApplicants(selectedCompany._id);
    } else {
      setApplicants([]);
    }
  }, [selectedCompany]);

  const handleStatusChange = async (applicationId, status) => {
    try {
      await axiosInstance.patch(
        `/applications/${applicationId}/status`,
        { status }
      );
      fetchApplicants(selectedCompany._id);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update status"
      );
    }
  };

  const handleBulkDownload = async () => {
    if (!selectedCompany) return;

    try {
      const response = await axiosInstance.get(
        `/applications/company/${selectedCompany._id}/download-all`,
        { responseType: "blob" }
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `${selectedCompany.name}_resumes.zip`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError("Failed to download resumes");
    }
  };

  const statusColor = (status) => {
    const normalized = String(status || "").toLowerCase();

    if (["shortlisted", "offered", "placed", "approved", "completed"].includes(normalized)) {
      return "border border-emerald-200 bg-emerald-50 text-emerald-700";
    }
    if (["rejected", "closed"].includes(normalized)) {
      return "border border-red-200 bg-red-50 text-red-700";
    }
    if (["pending", "booked", "applied", "under_review"].includes(normalized)) {
      return "border border-amber-200 bg-amber-50 text-amber-700";
    }
    return "border border-slate-200 bg-slate-100 text-slate-700";
  };

  const buttonBase =
    "inline-flex items-center justify-center rounded-md px-3 py-2 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-[#0b2545] focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50";
  const secondaryButton =
    `${buttonBase} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`;
  const primaryButton =
    `${buttonBase} bg-[#0b2545] text-white hover:bg-[#13315c]`;
  const dangerButton =
    `${buttonBase} border border-red-200 bg-white text-red-700 hover:bg-red-50`;

  return (
    <AppLayout
      title="Recruiter Dashboard"
      subtitle="Review applicants, manage application outcomes, and download submitted resumes."
    >
      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {loading ? (
        <section className="rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-slate-600">Loading your company details...</p>
        </section>
      ) : companies.length === 0 ? (
        <section className="rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">
            No company linked
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            No company is linked to your account yet. Please contact the Placement Cell for assistance.
          </p>
        </section>
      ) : (
        <div className="space-y-6">
          <section className="rounded-lg border border-sky-100 bg-gradient-to-br from-white to-sky-50/70 p-5 shadow-sm">
            <label
              htmlFor="recruiter-company"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Company
            </label>
            <select
              id="recruiter-company"
              value={selectedCompany?._id || ""}
              onChange={(e) =>
                setSelectedCompany(
                  companies.find((c) => c._id === e.target.value) || null
                )
              }
              disabled={companies.length <= 1}
              className="w-full max-w-lg rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0b2545] disabled:bg-slate-100 disabled:text-slate-600"
            >
              {companies.map((company) => (
                <option key={company._id} value={company._id}>
                  {company.name}
                </option>
              ))}
            </select>
            {companies.length === 1 && (
              <p className="mt-2 text-xs text-slate-500">
                This is the company currently linked to your account.
              </p>
            )}
          </section>

          {selectedCompany && (
            <section className="overflow-hidden rounded-lg border border-sky-100 bg-white shadow-sm">
              <div className="flex flex-col gap-4 border-b border-sky-100 bg-sky-50/80 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {selectedCompany.name} — Applicants
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {applicants.length} applicant{applicants.length === 1 ? "" : "s"} recorded
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleBulkDownload}
                  disabled={applicants.length === 0}
                  className={secondaryButton}
                >
                  Download All Resumes (ZIP)
                </button>
              </div>

              {applicants.length === 0 ? (
                <div className="p-8 text-center">
                  <h3 className="text-base font-medium text-slate-800">
                    No applicants yet
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Applicants will appear here when students apply to this company.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-[900px] w-full border-collapse text-left text-sm">
                    <thead className="bg-sky-50/90 text-xs uppercase tracking-wide text-slate-600">
                      <tr>
                        <th scope="col" className="px-5 py-3 font-semibold">Name</th>
                        <th scope="col" className="px-5 py-3 font-semibold">USN</th>
                        <th scope="col" className="px-5 py-3 font-semibold">Email</th>
                        <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                        <th scope="col" className="px-5 py-3 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {applicants.map((app) => (
                        <tr key={app._id} className="align-top even:bg-sky-50/30 hover:bg-emerald-50/50">
                          <td className="px-5 py-4 font-medium text-slate-900">
                            {app.student?.name || "Name unavailable"}
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {app.student?.usn || app.student?.USN || "—"}
                          </td>
                          <td className="px-5 py-4 text-slate-600">
                            {app.student?.email || "—"}
                          </td>
                          <td className="px-5 py-4">
                            <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusColor(app.status)}`}>
                              {String(app.status || "unknown").replaceAll("_", " ")}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex max-w-[420px] flex-wrap gap-2">
                              {app.resumeUrlSnapshot ? (
                                <a
                                  href={app.resumeUrlSnapshot}
                                  download
                                  target="_blank"
                                  rel="noreferrer"
                                  className={secondaryButton}
                                >
                                  Download
                                </a>
                              ) : (
                                <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
                                  No resume
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => handleStatusChange(app._id, "shortlisted")}
                                className={primaryButton}
                              >
                                Shortlist
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(app._id, "offered")}
                                className={secondaryButton}
                              >
                                Mark Offered
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(app._id, "placed")}
                                className={secondaryButton}
                              >
                                Mark Placed
                              </button>
                              <button
                                type="button"
                                onClick={() => handleStatusChange(app._id, "rejected")}
                                className={dangerButton}
                              >
                                Reject
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </AppLayout>
  );
};

export default RecruiterDashboard;
