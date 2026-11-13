import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../api/axiosInstance";

const PlacementDashboard = () => {
  const { user, logout } = useAuth();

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
        err.response?.data?.message || "Failed to load companies and announcements"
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

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
<div className="mb-8 flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:flex-row sm:items-center sm:justify-between">
  <div>
    <p className="text-sm uppercase tracking-widest text-sky-400">
      Placement Cell Dashboard
    </p>

    <h1 className="mt-2 text-3xl font-semibold">
      Welcome, {user?.name}
    </h1>

    <p className="mt-1 text-slate-400">
      {user?.role}
    </p>
  </div>

  <div className="flex gap-3">
    <a
      href="/manage-mentors"
      className="rounded-lg border border-sky-700 px-4 py-2 text-sm text-sky-400 hover:bg-sky-950"
    >
      Manage Mentors
    </a>

    <button
      className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
      type="button"
      onClick={logout}
    >
      Log out
    </button>
  </div>
</div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-800 bg-red-950/40 p-4 text-red-300">
            {error}
          </div>
        )}

        {/* Forms */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Company Form */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
            <h2 className="text-xl font-semibold">Add Company</h2>

            <form onSubmit={handleCompanySubmit} className="mt-5 space-y-4">
              <input
                name="name"
                value={companyForm.name}
                onChange={handleCompanyChange}
                placeholder="Company Name"
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
              />

              <textarea
                name="description"
                value={companyForm.description}
                onChange={handleCompanyChange}
                placeholder="Company Description"
                required
                rows="3"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
              />

              <input
                name="roleOffered"
                value={companyForm.roleOffered}
                onChange={handleCompanyChange}
                placeholder="Role Offered"
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
              />

              <input
                name="package"
                value={companyForm.package}
                onChange={handleCompanyChange}
                placeholder="Package (e.g. 7 LPA)"
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
              />

              <input
                name="eligibilityCriteria"
                value={companyForm.eligibilityCriteria}
                onChange={handleCompanyChange}
                placeholder="Eligibility Criteria"
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
              />

              <input
                type="date"
                name="applicationDeadline"
                value={companyForm.applicationDeadline}
                onChange={handleCompanyChange}
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
              />

              <button
                type="submit"
                className="w-full rounded-lg bg-sky-600 px-4 py-3 font-medium hover:bg-sky-500"
              >
                Publish Company
              </button>
            </form>
          </section>

          {/* Announcement Form */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
            <h2 className="text-xl font-semibold">Post Announcement</h2>

            <form
              onSubmit={handleAnnouncementSubmit}
              className="mt-5 space-y-4"
            >
              <input
                name="title"
                value={announcementForm.title}
                onChange={handleAnnouncementChange}
                placeholder="Announcement Title"
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
              />

              <textarea
                name="message"
                value={announcementForm.message}
                onChange={handleAnnouncementChange}
                placeholder="Announcement Message"
                required
                rows="5"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
              />

              <button
                type="submit"
                className="w-full rounded-lg bg-sky-600 px-4 py-3 font-medium hover:bg-sky-500"
              >
                Post Announcement
              </button>
            </form>
          </section>
        </div>

        {/* Existing Companies */}
        <section className="mt-8">
          <h2 className="mb-4 text-2xl font-semibold">Published Companies</h2>

          {loading ? (
            <p className="text-slate-400">Loading companies...</p>
          ) : companies.length === 0 ? (
            <p className="text-slate-400">No companies published yet.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {companies.map((company) => (
                <div
                  key={company._id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5 shadow"
                >
                  <h3 className="text-xl font-semibold">{company.name}</h3>

                  <p className="mt-2 text-sky-400">
                    {company.roleOffered}
                  </p>

                  <p className="mt-2 text-slate-300">
                    Package: {company.package}
                  </p>

                  <p className="mt-1 text-slate-400">
                    Deadline:{" "}
                    {new Date(company.applicationDeadline).toLocaleDateString()}
                  </p>

                  <p className="mt-3 text-slate-400">
                    {company.description}
                  </p>

                  <p className="mt-3 text-sm text-slate-500">
                    Eligibility: {company.eligibilityCriteria}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Existing Announcements */}
        <section className="mt-10">
          <h2 className="mb-4 text-2xl font-semibold">Announcements</h2>

          {loading ? (
            <p className="text-slate-400">Loading announcements...</p>
          ) : announcements.length === 0 ? (
            <p className="text-slate-400">No announcements yet.</p>
          ) : (
            <div className="space-y-4">
              {announcements.map((announcement) => (
                <div
                  key={announcement._id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5 shadow"
                >
                  <h3 className="text-lg font-semibold">
                    {announcement.title}
                  </h3>

                  <p className="mt-2 text-slate-300">
                    {announcement.message}
                  </p>

                  <p className="mt-3 text-sm text-slate-500">
                    {new Date(announcement.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default PlacementDashboard;