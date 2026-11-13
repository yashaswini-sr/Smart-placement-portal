import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import AppLayout from "../components/AppLayout";

const PlacementDashboard = () => {
  const [companies, setCompanies] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  const [companyForm, setCompanyForm] = useState({
    name: "",
    description: "",
    roleOffered: "",
    package: "",
    eligibilityCriteria: "",
    applicationDeadline: "",
  });

  const [announcementForm, setAnnouncementForm] = useState({
    title: "",
    message: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);

      const [companiesResponse, announcementsResponse] = await Promise.all([
        axiosInstance.get("/companies"),
        axiosInstance.get("/announcements"),
      ]);

      setCompanies(companiesResponse.data.companies);
      setAnnouncements(announcementsResponse.data.announcements);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load companies and announcements"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCompanyChange = (e) => {
    setCompanyForm({
      ...companyForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleAnnouncementChange = (e) => {
    setAnnouncementForm({
      ...announcementForm,
      [e.target.name]: e.target.value,
    });
  };

  const handleCompanySubmit = async (e) => {
    e.preventDefault();

    try {
      await axiosInstance.post("/companies", companyForm);

      setCompanyForm({
        name: "",
        description: "",
        roleOffered: "",
        package: "",
        eligibilityCriteria: "",
        applicationDeadline: "",
      });

      await fetchData();
      alert("Company published successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to publish company");
    }
  };

  const handleAnnouncementSubmit = async (e) => {
    e.preventDefault();

    try {
      await axiosInstance.post("/announcements", announcementForm);

      setAnnouncementForm({
        title: "",
        message: "",
      });

      await fetchData();
      alert("Announcement posted successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to post announcement");
    }
  };

  const inputClassName =
    "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0b2545]";

  const companyFormCardClassName =
    "rounded-lg border border-sky-100 bg-gradient-to-br from-white to-sky-50/80 p-5 shadow-sm sm:p-6";
  const announcementFormCardClassName =
    "rounded-lg border border-emerald-100 bg-gradient-to-br from-white to-emerald-50/70 p-5 shadow-sm sm:p-6";

  const navigationItems = [
    { label: "Companies", href: "#companies" },
    { label: "Announcements", href: "#announcements" },
    { label: "Mentors", href: "/manage-mentors" },
    { label: "Recruiters", href: "/manage-recruiters" },
    { label: "Question Bank", href: "/upload-questions" },
    { label: "Applicants Report", href: "/applicants-report" },
  ];

  return (
    <AppLayout
      title="Placement Cell Dashboard"
      subtitle="Manage company opportunities, publish announcements, and access placement administration tools."
    >
      <nav
        aria-label="Placement cell navigation"
        className="mb-6 flex flex-wrap gap-2 rounded-lg border border-sky-100 bg-sky-50/80 p-2 shadow-sm"
      >
        {navigationItems.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-white hover:text-[#0b2545] focus:outline-none focus:ring-2 focus:ring-[#0b2545]"
          >
            {item.label}
          </a>
        ))}
      </nav>

      {error && (
        <div
          role="alert"
          className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <section aria-label="Placement administration forms" className="grid gap-6 lg:grid-cols-2">
        <div id="companies" className={companyFormCardClassName}>
          <div className="mb-5 rounded-md border-b border-sky-100 bg-sky-50/70 px-4 py-3">
            <h2 className="text-lg font-semibold text-slate-900">Add Company</h2>
            <p className="mt-1 text-sm text-slate-500">
              Publish a placement opportunity for eligible students.
            </p>
          </div>

          <form onSubmit={handleCompanySubmit} className="space-y-4">
            <div>
              <label htmlFor="company-name" className="mb-1.5 block text-sm font-medium text-slate-700">
                Company name
              </label>
              <input
                id="company-name"
                name="name"
                value={companyForm.name}
                onChange={handleCompanyChange}
                placeholder="Enter company name"
                required
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="company-description" className="mb-1.5 block text-sm font-medium text-slate-700">
                Company description
              </label>
              <textarea
                id="company-description"
                name="description"
                value={companyForm.description}
                onChange={handleCompanyChange}
                placeholder="Describe the company or opportunity"
                required
                rows={3}
                className={inputClassName}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="role-offered" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Role offered
                </label>
                <input
                  id="role-offered"
                  name="roleOffered"
                  value={companyForm.roleOffered}
                  onChange={handleCompanyChange}
                  placeholder="e.g. Software Engineer"
                  required
                  className={inputClassName}
                />
              </div>

              <div>
                <label htmlFor="company-package" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Package
                </label>
                <input
                  id="company-package"
                  name="package"
                  value={companyForm.package}
                  onChange={handleCompanyChange}
                  placeholder="e.g. 7 LPA"
                  required
                  className={inputClassName}
                />
              </div>
            </div>

            <div>
              <label htmlFor="eligibility-criteria" className="mb-1.5 block text-sm font-medium text-slate-700">
                Eligibility criteria
              </label>
              <input
                id="eligibility-criteria"
                name="eligibilityCriteria"
                value={companyForm.eligibilityCriteria}
                onChange={handleCompanyChange}
                placeholder="Enter eligibility requirements"
                required
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="application-deadline" className="mb-1.5 block text-sm font-medium text-slate-700">
                Application deadline
              </label>
              <input
                id="application-deadline"
                type="date"
                name="applicationDeadline"
                value={companyForm.applicationDeadline}
                onChange={handleCompanyChange}
                required
                className={inputClassName}
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-md bg-[#0b2545] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#13315c] focus:outline-none focus:ring-2 focus:ring-[#0b2545] focus:ring-offset-2"
            >
              Publish Company
            </button>
          </form>
        </div>

        <div id="announcements" className={announcementFormCardClassName}>
          <div className="mb-5 rounded-md border-b border-emerald-100 bg-emerald-50/70 px-4 py-3">
            <h2 className="text-lg font-semibold text-slate-900">Post Announcement</h2>
            <p className="mt-1 text-sm text-slate-500">
              Share important placement updates with students.
            </p>
          </div>

          <form onSubmit={handleAnnouncementSubmit} className="space-y-4">
            <div>
              <label htmlFor="announcement-title" className="mb-1.5 block text-sm font-medium text-slate-700">
                Announcement title
              </label>
              <input
                id="announcement-title"
                name="title"
                value={announcementForm.title}
                onChange={handleAnnouncementChange}
                placeholder="Enter announcement title"
                required
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="announcement-message" className="mb-1.5 block text-sm font-medium text-slate-700">
                Announcement message
              </label>
              <textarea
                id="announcement-message"
                name="message"
                value={announcementForm.message}
                onChange={handleAnnouncementChange}
                placeholder="Write the announcement details"
                required
                rows={7}
                className={inputClassName}
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-md bg-[#0b2545] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#13315c] focus:outline-none focus:ring-2 focus:ring-[#0b2545] focus:ring-offset-2"
            >
              Post Announcement
            </button>
          </form>
        </div>
      </section>

      <section id="published-companies" className="mt-8">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Published Companies</h2>
            <p className="mt-1 text-sm text-slate-500">
              Placement opportunities currently listed in the portal.
            </p>
          </div>
          {!loading && (
            <span className="text-xs text-slate-500">
              {companies.length} {companies.length === 1 ? "company" : "companies"}
            </span>
          )}
        </div>

        {loading ? (
          <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm">
            Loading published companies…
          </div>
        ) : companies.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-800">No companies published yet.</p>
            <p className="mt-1 text-sm text-slate-500">
              Use the Add Company form above to publish the first placement opportunity.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {companies.map((company) => (
              <article
                key={company._id}
                className="rounded-lg border border-sky-100 bg-gradient-to-br from-white to-sky-50/60 p-5 shadow-sm"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <h3 className="text-base font-semibold text-slate-900">
                    {company.name}
                  </h3>
                  {company.applicationDeadline && (
                    <span className="w-fit rounded-full border border-sky-100 bg-sky-100/80 px-2.5 py-1 text-xs text-sky-800">
                      Deadline: {new Date(company.applicationDeadline).toLocaleDateString()}
                    </span>
                  )}
                </div>

                {company.roleOffered && (
                  <p className="mt-2 text-sm font-medium text-[#0b2545]">
                    {company.roleOffered}
                  </p>
                )}

                {company.package && (
                  <p className="mt-2 text-sm text-slate-700">
                    <span className="font-medium">Package:</span> {company.package}
                  </p>
                )}

                {company.description && (
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {company.description}
                  </p>
                )}

                {company.eligibilityCriteria && (
                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Eligibility criteria
                    </p>
                    <p className="mt-1 text-sm text-slate-700">
                      {company.eligibilityCriteria}
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="announcement-list" className="mt-8">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Announcements</h2>
            <p className="mt-1 text-sm text-slate-500">
              Updates published by the placement cell.
            </p>
          </div>
          {!loading && (
            <span className="text-xs text-slate-500">
              {announcements.length} {announcements.length === 1 ? "announcement" : "announcements"}
            </span>
          )}
        </div>

        {loading ? (
          <div className="rounded-lg border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm">
            Loading announcements…
          </div>
        ) : announcements.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-medium text-slate-800">No announcements yet.</p>
            <p className="mt-1 text-sm text-slate-500">
              Post an announcement above to share updates with portal users.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {announcements.map((announcement) => (
              <article
                key={announcement._id}
                className="rounded-lg border border-emerald-100 bg-gradient-to-br from-white to-emerald-50/60 p-5 shadow-sm"
              >
                <h3 className="text-base font-semibold text-slate-900">
                  {announcement.title}
                </h3>

                <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                  {announcement.message}
                </p>

                {announcement.createdAt && (
                  <p className="mt-3 text-xs text-slate-500">
                    Published: {new Date(announcement.createdAt).toLocaleDateString()}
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

export default PlacementDashboard;
