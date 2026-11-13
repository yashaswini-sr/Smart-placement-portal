import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../api/axiosInstance";

const DEPARTMENTS = ["CSE", "ISE", "ECE", "EEE", "Mechanical", "Civil", "AI & DS"];

const StudentProfile = () => {
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    usn: "",
    department: "",
    cgpa: "",
    backlogs: "",
  });
  const [resumeFile, setResumeFile] = useState(null);

  const fetchProfile = async () => {
    try {
      const res = await axiosInstance.get("/profile/me");
      const p = res.data.profile;
      setProfile(p);
      setForm({
        usn: p.usn || "",
        department: p.department || "",
        cgpa: p.cgpa ?? "",
        backlogs: p.backlogs ?? "",
      });
    } catch (err) {
      // 404 just means no profile yet — that's fine, not an error to show
      if (err.response?.status !== 404) {
        setError("Failed to load profile");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type !== "application/pdf") {
      setError("Only PDF files are allowed for resume");
      setResumeFile(null);
      return;
    }
    setError("");
    setResumeFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const formData = new FormData();
      formData.append("usn", form.usn);
      formData.append("department", form.department);
      formData.append("cgpa", form.cgpa);
      formData.append("backlogs", form.backlogs);
      if (resumeFile) formData.append("resume", resumeFile);

      const res = await axiosInstance.post("/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setProfile(res.data.profile);
      setSuccess("Profile saved. It now needs mentor verification before you can apply to companies.");
      setResumeFile(null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <p className="text-slate-400">Loading profile...</p>
      </main>
    );
  }

  const isVerified = profile?.verificationStatus === "verified";

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-6 py-10">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-semibold mb-2">Your Profile</h1>
        <p className="text-slate-400 mb-6">
          Complete and verify your profile before applying to companies.
        </p>

        {/* Verification status banner */}
        {profile && (
          <div
            className={`mb-6 rounded-lg border p-4 ${
              isVerified
                ? "border-emerald-800 bg-emerald-950/40 text-emerald-300"
                : "border-amber-800 bg-amber-950/40 text-amber-300"
            }`}
          >
            {isVerified
              ? "✅ Your profile is verified. You can apply to eligible companies."
              : "⏳ Your profile is not verified yet. Your assigned mentor needs to confirm your details before you can apply."}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-lg border border-red-800 bg-red-950/40 p-4 text-red-300">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-6 rounded-lg border border-sky-800 bg-sky-950/40 p-4 text-sky-300">
            {success}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg"
        >
          <div>
            <label className="block text-sm text-slate-400 mb-1">USN</label>
            <input
              name="usn"
              value={form.usn}
              onChange={handleChange}
              required
              placeholder="e.g. 1XX21CS001"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Department</label>
            <select
              name="department"
              value={form.department}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
            >
              <option value="">Select department</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">CGPA</label>
            <input
              type="number"
              step="0.01"
              min="0"
              max="10"
              name="cgpa"
              value={form.cgpa}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Number of Backlogs</label>
            <input
              type="number"
              min="0"
              name="backlogs"
              value={form.backlogs}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-slate-100 outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Resume (PDF{profile?.resumeUrl ? " — already uploaded, choose a file only to replace" : ""})
            </label>
            <input
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
              className="w-full text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-sky-600 file:px-4 file:py-2 file:text-white hover:file:bg-sky-500"
            />
            {profile?.resumeUrl && (
  <a
    href={profile.resumeUrl}
    target="_blank"
    rel="noreferrer"
    className="mt-2 inline-block text-sm text-sky-400 underline"
  >
    View current resume
  </a>
)}
          </div>

          <p className="text-xs text-slate-500">
            Note: changing your CGPA, backlogs, or resume will reset your verification status — your mentor will need to re-verify before you can apply again.
          </p>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-sky-600 px-4 py-3 font-medium hover:bg-sky-500 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </div>
    </main>
  );
};

export default StudentProfile;