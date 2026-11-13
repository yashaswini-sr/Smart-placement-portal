import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import AppLayout from "../components/AppLayout";

const StudentDashboard = () => {
  const [companies, setCompanies] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [eligibilityMap, setEligibilityMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [applying, setApplying] = useState(null);

  // Check whether a company's application deadline has passed.
  const isClosed = (company) => {
    if (!company.applicationDeadline) return false;

    const end = new Date(company.applicationDeadline);
    end.setHours(23, 59, 59, 999);

    return new Date() > end;
  };

  // Check eligibility for all companies.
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

  // Apply for a company.
  const handleApply = async (companyId) => {
    setApplying(companyId);
    setError("");

    try {
      await axiosInstance.post(`/applications/apply/${companyId}`);

      alert("Applied successfully!");

      // Refresh eligibility status.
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

  // Fetch companies and announcements.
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
        const announcementList = announcementsResponse.data.announcements || [];

        setCompanies(companyList);
        setAnnouncements(announcementList);

        // Check eligibility after companies are fetched.
        await checkAllEligibility(companyList);
      } catch (err) {
        console.error("Dashboard fetch error:", err);

        setError(
          err.response?.data?.message || "Failed to load dashboard data"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const navigationLinks = [
    { label: "Profile", to: "/student-profile" },
    { label: "Resume Builder", to: "/resume-builder" },
    { label: "Tailor Resume", to: "/resume-tailor" },
    { label: "ATS Analyzer", to: "/resume-analyzer" },
    { label: "Mock Interviews", to: "/student-interviews" },
    { label: "Aptitude", to: "/aptitude-practice" },
  ];

  if (loading) {
    return (
      <AppLayout
        title="Student Dashboard"
        subtitle="Explore placement opportunities, review your eligibility, and stay updated."
      >
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-slate-600">
            Loading placement opportunities and announcements...
          </p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title="Student Dashboard"
      subtitle="Explore placement opportunities, review your eligibility, and stay updated."
    >
      {/* Student navigation */}
      <nav
        aria-label="Student navigation"
        className="mb-8 rounded-lg border border-slate-200 bg-white p-2 shadow-sm"
      >
        <div className="flex flex-wrap items-center gap-1">
          {navigationLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-[#0b2545] focus:outline-none focus:ring-2 focus:ring-[#0b2545]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {/* Placement opportunities */}
      <section className="mb-10">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Placement Opportunities
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Review each company's role, package, deadline, and eligibility criteria.
            </p>
          </div>

          <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            {companies.length} {companies.length === 1 ? "company" : "companies"}
          </span>
        </div>

        {companies.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800">
              No placement opportunities yet
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Companies will appear here when the placement cell publishes opportunities.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {companies.map((company) => {
              const eligibility = eligibilityMap[company._id];
              const closed = isClosed(company) || eligibility?.closed;

              return (
                <article
                  key={company._id}
                  className="flex h-full flex-col rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex-1">
                    <h3 className="text-base font-semibold text-slate-900">
                      {company.name}
                    </h3>

                    {company.roleOffered && (
                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {company.roleOffered}
                      </p>
                    )}

                    {company.package && (
                      <div className="mt-4">
                        <p className="text-xs text-slate-500">Package</p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">
                          {company.package}
                        </p>
                      </div>
                    )}

                    {company.description && (
                      <p className="mt-3 text-sm leading-6 text-slate-600">
                        {company.description}
                      </p>
                    )}

                    {company.applicationDeadline && (
                      <div className="mt-4">
                        <p className="text-xs text-slate-500">
                          Application deadline
                        </p>
                        <p
                          className={`mt-1 text-sm font-medium ${
                            closed ? "text-red-700" : "text-slate-800"
                          }`}
                        >
                          {new Date(
                            company.applicationDeadline
                          ).toLocaleDateString()}
                        </p>
                      </div>
                    )}

                    <div className="mt-4 border-t border-slate-100 pt-4">
                      <h4 className="text-sm font-semibold text-slate-800">
                        Eligibility criteria
                      </h4>

                      {company.minCgpa !== undefined && (
                        <p className="mt-2 text-xs leading-5 text-slate-600">
                          Minimum CGPA: {company.minCgpa}
                        </p>
                      )}

                      {company.maxBacklogs !== undefined && (
                        <p className="mt-1 text-xs leading-5 text-slate-600">
                          Maximum backlogs: {company.maxBacklogs}
                        </p>
                      )}

                      {company.allowedDepartments?.length > 0 && (
                        <p className="mt-1 text-xs leading-5 text-slate-600">
                          Departments: {company.allowedDepartments.join(", ")}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* One action or status area per company */}
                  <div className="mt-5 border-t border-slate-200 pt-4">
                    {closed ? (
                      <span className="inline-flex rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700">
                        Applications Closed
                      </span>
                    ) : eligibility?.alreadyApplied ? (
                      <span className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700">
                        Already Applied
                      </span>
                    ) : eligibility?.eligible ? (
                      <button
                        type="button"
                        onClick={() => handleApply(company._id)}
                        disabled={applying === company._id}
                        className="w-full rounded-md bg-[#0b2545] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#13315c] focus:outline-none focus:ring-2 focus:ring-[#0b2545] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {applying === company._id ? "Applying..." : "Apply Now"}
                      </button>
                    ) : (
                      <div>
                        <span className="inline-flex rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700">
                          Not Eligible
                        </span>

                        {eligibility?.reasons?.length > 0 && (
                          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-5 text-slate-600">
                            {eligibility.reasons.map((reason, index) => (
                              <li key={index}>{reason}</li>
                            ))}
                          </ul>
                        )}

                        {/* Fallback when the backend sends one reason. */}
                        {eligibility?.reason && !eligibility?.reasons && (
                          <p className="mt-2 text-xs leading-5 text-slate-600">
                            {eligibility.reason}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Announcements */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Announcements
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Updates and notices shared by the placement cell.
          </p>
        </div>

        {announcements.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-8 text-center shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800">
              No announcements available
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              New placement notices will appear here when they are published.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {announcements.map((announcement) => (
              <article
                key={announcement._id}
                className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
              >
                <h3 className="text-base font-semibold text-slate-900">
                  {announcement.title}
                </h3>

                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                  {announcement.message || announcement.content}
                </p>

                {announcement.createdAt && (
                  <p className="mt-3 text-xs text-slate-500">
                    Published on{" "}
                    {new Date(announcement.createdAt).toLocaleDateString()}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </AppLayout>
  );
};

export default StudentDashboard;
