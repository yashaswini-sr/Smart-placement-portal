import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../api/axiosInstance";

const StudentDashboard = () => {
  const { user, logout } = useAuth();

  const [companies, setCompanies] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [eligibilityMap, setEligibilityMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applying, setApplying] = useState(null);

  // Check eligibility for all companies
  const checkAllEligibility = async (companyList) => {
    const map = {};

    for (const company of companyList) {
      try {
        const res = await axiosInstance.get(
          `/applications/check-eligibility/${company._id}`
        );

        map[company._id] = res.data;
      } catch (err) {
        console.error(
          `Eligibility check failed for ${company.name}:`,
          err
        );

        map[company._id] = {
          eligible: false,
          reason: "Could not check eligibility",
        };
      }
    }

    setEligibilityMap(map);
  };

  // Apply for a company
  const handleApply = async (companyId) => {
    setApplying(companyId);

    try {
      await axiosInstance.post(`/applications/apply/${companyId}`);

      alert("Applied successfully!");

      // Refresh eligibility status
      const res = await axiosInstance.get(
        `/applications/check-eligibility/${companyId}`
      );

      setEligibilityMap((prev) => ({
        ...prev,
        [companyId]: res.data,
      }));
    } catch (err) {
      console.error("Apply error:", err);

      const data = err.response?.data;

      if (data?.reasons) {
        alert(`Not eligible:\n${data.reasons.join("\n")}`);
      } else {
        alert(data?.message || "Failed to apply");
      }
    } finally {
      setApplying(null);
    }
  };

  // Fetch companies and announcements
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [companiesResponse, announcementsResponse] =
          await Promise.all([
            axiosInstance.get("/companies"),
            axiosInstance.get("/announcements"),
          ]);

        const companyList = companiesResponse.data.companies || [];
        const announcementList =
          announcementsResponse.data.announcements || [];

        setCompanies(companyList);
        setAnnouncements(announcementList);

        // Check eligibility after companies are fetched
        await checkAllEligibility(companyList);
      } catch (err) {
        console.error("Dashboard fetch error:", err);

        setError(
          err.response?.data?.message ||
            "Failed to load dashboard data"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <p className="text-slate-400">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">
              Student Dashboard
            </h1>

            <p className="text-slate-400 mt-2">
              Welcome{user?.name ? `, ${user.name}` : ""}!
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href="/student-profile"
              className="rounded-lg border border-sky-700 px-4 py-2 text-sm text-sky-400 hover:bg-sky-950"
            >
              My Profile
            </a>

            <a
              href="/resume-builder"
              className="rounded-lg border border-sky-700 px-4 py-2 text-sm text-sky-400 hover:bg-sky-950"
            >
              Resume Builder
            </a>

            <a
              href="/resume-tailor"
              className="rounded-lg border border-sky-700 px-4 py-2 text-sm text-sky-400 hover:bg-sky-950"
            >
              Tailor Resume
            </a>

            <a
              href="/resume-analyzer"
              className="rounded-lg border border-sky-700 px-4 py-2 text-sm text-sky-400 hover:bg-sky-950"
            >
              ATS Analyzer
            </a>

            <button
              onClick={logout}
              type="button"
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              Log out
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-800 bg-red-950/50 p-4 text-red-300">
            {error}
          </div>
        )}

        {/* Companies Section */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-2xl font-semibold">
              Placement Opportunities
            </h2>

            <span className="text-sm text-slate-400">
              {companies.length} compan
              {companies.length === 1 ? "y" : "ies"}
            </span>
          </div>

          {companies.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-center">
              <p className="text-slate-400">
                No companies available currently.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {companies.map((company) => {
                const eligibility = eligibilityMap[company._id];

                return (
                  <div
                    key={company._id}
                    className="rounded-xl border border-slate-800 bg-slate-900 p-5 shadow-lg"
                  >
                    {/* Company Name */}
                    <h3 className="text-xl font-semibold text-white">
                      {company.name}
                    </h3>

                    {/* Role */}
                    {company.roleOffered && (
                      <p className="mt-2 text-emerald-400 font-medium">
                        {company.roleOffered}
                      </p>
                    )}

                    {/* Package */}
                    {company.package && (
                      <p className="mt-2 text-sm text-slate-300">
                        Package:{" "}
                        <span className="font-medium text-white">
                          {company.package}
                        </span>
                      </p>
                    )}

                    {/* Description */}
                    {company.description && (
                      <p className="mt-3 text-sm text-slate-400">
                        {company.description}
                      </p>
                    )}

                    {/* Eligibility Criteria */}
                    <div className="mt-4">
                      <p className="text-sm font-medium text-slate-300">
                        Eligibility:
                      </p>

                      {company.minCgpa !== undefined && (
                        <p className="text-xs text-slate-500 mt-1">
                          Minimum CGPA: {company.minCgpa}
                        </p>
                      )}

                      {company.maxBacklogs !== undefined && (
                        <p className="text-xs text-slate-500 mt-1">
                          Maximum Backlogs: {company.maxBacklogs}
                        </p>
                      )}

                      {company.allowedDepartments?.length > 0 && (
                        <p className="text-xs text-slate-500 mt-1">
                          Departments:{" "}
                          {company.allowedDepartments.join(", ")}
                        </p>
                      )}
                    </div>

                    {/* Eligibility / Apply */}
                    <div className="mt-4 pt-4 border-t border-slate-800">
                      {eligibility?.alreadyApplied ? (
                        <span className="inline-block rounded-lg bg-slate-800 px-4 py-2 text-sm text-slate-400">
                          ✓ Already Applied
                        </span>
                      ) : eligibility?.eligible ? (
                        <button
                          onClick={() =>
                            handleApply(company._id)
                          }
                          disabled={applying === company._id}
                          className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium hover:bg-emerald-500 disabled:opacity-60"
                        >
                          {applying === company._id
                            ? "Applying..."
                            : "Apply Now"}
                        </button>
                      ) : (
                        <div>
                          <span className="inline-block rounded-lg bg-red-950 border border-red-800 px-3 py-1 text-xs text-red-300">
                            Not Eligible
                          </span>

                          {eligibility?.reasons?.map(
                            (reason, index) => (
                              <p
                                key={index}
                                className="text-xs text-slate-500 mt-1"
                              >
                                • {reason}
                              </p>
                            )
                          )}

                          {/* Fallback if backend sends only reason */}
                          {eligibility?.reason &&
                            !eligibility?.reasons && (
                              <p className="text-xs text-slate-500 mt-1">
                                • {eligibility.reason}
                              </p>
                            )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Announcements Section */}
        <section>
          <h2 className="text-2xl font-semibold mb-5">
            Announcements
          </h2>

          {announcements.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-center">
              <p className="text-slate-400">
                No announcements available.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {announcements.map((announcement) => (
                <div
                  key={announcement._id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                >
                  <h3 className="text-lg font-semibold">
                    {announcement.title}
                  </h3>

                  <p className="mt-2 text-sm text-slate-400">
                    {announcement.message ||
                      announcement.content}
                  </p>

                  {announcement.createdAt && (
                    <p className="mt-3 text-xs text-slate-500">
                      {new Date(
                        announcement.createdAt
                      ).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
};

export default StudentDashboard;
