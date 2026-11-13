import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../api/axiosInstance";

const DEPARTMENTS = ["CSE", "ISE", "ECE","MCA", "EEE", "Mechanical", "Civil", "AI & DS"];

const inputClass =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-blue-800 focus:ring-2 focus:ring-blue-100";
const labelClass = "block text-sm font-medium text-slate-700";
const buttonClass =
  "inline-flex w-full items-center justify-center rounded-lg bg-[#0b2545] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#13315c] disabled:cursor-not-allowed disabled:opacity-60";

const StudentProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ usn: "", department: "", cgpa: "", backlogs: "" });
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
      // A 404 means the student has not created a profile yet.
      if (err.response?.status !== 404) setError("Failed to load profile");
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
    const file = e.target.files?.[0];
    if (file && file.type !== "application/pdf") {
      setError("Only PDF files are allowed for resume");
      setResumeFile(null);
      e.target.value = "";
      return;
    }
    setError("");
    setResumeFile(file || null);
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
      <main className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 text-slate-700">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-[#0b2545]" />
          <p className="text-sm font-medium">Loading profile...</p>
        </div>
      </main>
    );
  }

  const isVerified = profile?.verificationStatus === "verified";

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-7">
          <div className="mb-2 inline-flex items-center rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#0b2545]">
            Student account
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#0b2545] sm:text-3xl">Student Profile</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
                Keep your academic details and resume up to date. Your mentor must verify your profile before you can apply to eligible companies.
              </p>
            </div>
            {user?.name && (
              <div className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
                <p className="text-xs text-slate-500">Signed in as</p>
                <p className="text-sm font-semibold text-slate-800">{user.name}</p>
              </div>
            )}
          </div>
        </header>

        {profile && (
          <section aria-live="polite" className={`mb-6 flex items-start gap-3 rounded-xl border p-4 ${
            isVerified ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-amber-200 bg-amber-50 text-amber-900"
          }`}>
            <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
              isVerified ? "bg-emerald-100" : "bg-amber-100"
            }`} aria-hidden="true">{isVerified ? "✓" : "!"}</span>
            <div>
              <p className="font-semibold">{isVerified ? "Profile verified" : "Verification pending"}</p>
              <p className="mt-1 text-sm leading-5">
                {isVerified
                  ? "Your profile is verified. You can apply to eligible companies."
                  : "Your assigned mentor needs to confirm your details before you can apply."}
              </p>
            </div>
            <span className={`ml-auto shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
              isVerified ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
            }`}>{isVerified ? "Verified" : "Pending"}</span>
          </section>
        )}

        {error && (
          <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <span className="font-bold" aria-hidden="true">!</span><p>{error}</p>
          </div>
        )}
        {success && (
          <div role="status" className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <span className="font-bold" aria-hidden="true">✓</span><p>{success}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-slate-50/80 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg text-[#0b2545]">▦</span>
                <div>
                  <h2 className="font-semibold text-[#0b2545]">Academic details</h2>
                  <p className="mt-0.5 text-sm text-slate-500">Enter your university and academic information.</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
              <div>
                <label htmlFor="usn" className={labelClass}>University Seat Number (USN)</label>
                <input id="usn" name="usn" value={form.usn} onChange={handleChange} required placeholder="e.g. 1XX21CS001" autoComplete="off" className={inputClass} />
              </div>
              <div>
                <label htmlFor="department" className={labelClass}>Department</label>
                <select id="department" name="department" value={form.department} onChange={handleChange} required className={inputClass}>
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((department) => <option key={department} value={department}>{department}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="cgpa" className={labelClass}>Current CGPA</label>
                <input id="cgpa" type="number" step="0.01" min="0" max="10" name="cgpa" value={form.cgpa} onChange={handleChange} required placeholder="e.g. 8.25" className={inputClass} />
                <p className="mt-1.5 text-xs text-slate-500">Enter a value between 0 and 10.</p>
              </div>
              <div>
                <label htmlFor="backlogs" className={labelClass}>Number of Backlogs</label>
                <input id="backlogs" type="number" min="0" name="backlogs" value={form.backlogs} onChange={handleChange} required placeholder="e.g. 0" className={inputClass} />
                <p className="mt-1.5 text-xs text-slate-500">Enter 0 if you have no backlogs.</p>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-slate-50/80 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg text-[#0b2545]">⇧</span>
                <div>
                  <h2 className="font-semibold text-[#0b2545]">Resume</h2>
                  <p className="mt-0.5 text-sm text-slate-500">Upload a PDF version of your latest resume.</p>
                </div>
              </div>
            </div>
            <div className="p-5 sm:p-6">
              <label htmlFor="resume" className={labelClass}>
                Resume file (PDF)
                {profile?.resumeUrl && <span className="ml-1 font-normal text-slate-500">— upload a new file only if you want to replace it</span>}
              </label>
              <div className="mt-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 sm:p-5">
                <input id="resume" type="file" accept="application/pdf,.pdf" onChange={handleFileChange} className="block w-full cursor-pointer text-sm text-slate-600 file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#0b2545] file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-white hover:file:bg-[#13315c]" />
                <p className="mt-2 text-xs leading-5 text-slate-500">PDF files only. If you do not select a new file, your existing resume will be retained.</p>
                {resumeFile && <p className="mt-3 break-all text-sm font-medium text-slate-700">Selected file: {resumeFile.name}</p>}
              </div>
              {profile?.resumeUrl && (
                <a href={profile.resumeUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-800 underline decoration-blue-200 underline-offset-4 hover:text-blue-950">
                  View current resume <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </section>

          <aside className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
            <p className="text-sm font-semibold text-[#0b2545]">Please note</p>
            <p className="mt-1 text-sm leading-6 text-slate-700">
              Changing your CGPA, backlogs, or resume may reset your verification status. Your mentor may need to verify your details again before you can apply.
            </p>
          </aside>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-5 text-slate-500">Check your academic details carefully before saving.</p>
            <button type="submit" disabled={saving} className={buttonClass}>
              {saving ? (
                <><span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />Saving profile...</>
              ) : "Save Profile"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default StudentProfile;
