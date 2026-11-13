import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";

const emptyEducation = {
  degree: "",
  institution: "",
  scoreLabel: "CGPA",
  score: "",
  year: "",
};

const inputClassName =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100";

const labelClassName = "mb-1.5 block text-sm font-semibold text-slate-700";

const ResumeBuilder = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [photoFile, setPhotoFile] = useState(null);

  const [form, setForm] = useState({
    name: "",
    address: "",
    mobile: "",
    email: "",
    githubLink: "",
    linkedinLink: "",
    leetcodeLink: "",
    careerObjective: "",
    stylePrompt: "",
    education: [emptyEducation],
  });

  const fetchExisting = async () => {
    try {
      const res = await axiosInstance.get("/resume-builder");

      if (res.data.resume) {
        const r = res.data.resume;

        setForm((prev) => ({
          ...prev,
          name: r.name || "",
          address: r.address || "",
          mobile: r.mobile || "",
          email: r.email || "",
          githubLink: r.githubLink || "",
          linkedinLink: r.linkedinLink || "",
          leetcodeLink: r.leetcodeLink || "",
          careerObjective: r.careerObjective || "",
          stylePrompt: r.stylePrompt || "",
          education: r.education?.length ? r.education : [{ ...emptyEducation }],
        }));
      }
    } catch (err) {
      // No existing resume yet — fine
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExisting();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleEducationChange = (index, field, value) => {
    const updated = [...form.education];
    updated[index] = { ...updated[index], [field]: value };

    setForm({
      ...form,
      education: updated,
    });
  };

  const addEducationRow = () => {
    setForm({
      ...form,
      education: [...form.education, { ...emptyEducation }],
    });
  };

  const removeEducationRow = (index) => {
    setForm({
      ...form,
      education: form.education.filter((_, i) => i !== index),
    });
  };

  // SAVE RESUME
  const handleSave = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (key === "education") {
          formData.append("education", JSON.stringify(value));
        } else {
          formData.append(key, value);
        }
      });

      // Empty sections for backend
      formData.append("skillCategories", JSON.stringify([]));
      formData.append("projects", JSON.stringify([]));
      formData.append("certifications", JSON.stringify([]));
      formData.append("hackathons", JSON.stringify([]));
      formData.append("seminars", JSON.stringify([]));
      formData.append("industrialVisits", JSON.stringify([]));
      formData.append("achievements", JSON.stringify([]));
      formData.append("personalDetails", JSON.stringify({}));

      if (photoFile) {
        formData.append("photo", photoFile);
      }

      await axiosInstance.post("/resume-builder", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setSuccess("Saved successfully");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  // DOWNLOAD RESUME PDF
  const handleDownload = async () => {
    setError("");
    setSuccess("");

    try {
      const response = await axiosInstance.get("/resume-builder/download", {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");

      link.href = url;
      link.setAttribute("download", `${form.name || "resume"}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError("Failed to generate PDF. Make sure you've saved your details first.");
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-sky-50 to-violet-100 px-6 text-slate-700">
        <div className="flex items-center gap-3 rounded-2xl border border-white bg-white/90 px-6 py-5 shadow-lg shadow-indigo-100">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
          <p className="text-sm font-semibold">Loading your resume details...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-sky-50 to-violet-100 px-4 py-8 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-blue-700 to-violet-700 px-6 py-8 text-white shadow-xl shadow-indigo-200 sm:px-9 sm:py-10">
          <div className="absolute -right-8 -top-12 h-44 w-44 rounded-full bg-white/10" />
          <div className="absolute -bottom-16 right-28 h-36 w-36 rounded-full bg-cyan-300/20" />
          <div className="relative">
            <span className="inline-flex rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-50">
              Career tools
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Resume Builder
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-indigo-100 sm:text-base">
              Add your details and education, save your information, and generate a PDF resume.
            </p>
          </div>
        </header>

        {error && (
          <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {error}
          </div>
        )}
        {success && (
          <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            {success}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          <section className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-lg shadow-indigo-100/60">
            <div className="flex items-center gap-3 bg-gradient-to-r from-indigo-50 to-blue-50 px-5 py-4 sm:px-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-md shadow-indigo-200">
                01
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Basic Details</h2>
                <p className="text-sm text-slate-500">Your contact information and professional links</p>
              </div>
            </div>

            <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
              <div>
                <label htmlFor="resume-name" className={labelClassName}>Full name *</label>
                <input id="resume-name" name="name" value={form.name} onChange={handleChange} placeholder="Enter your full name" required className={inputClassName} />
              </div>
              <div>
                <label htmlFor="resume-mobile" className={labelClassName}>Mobile number</label>
                <input id="resume-mobile" name="mobile" value={form.mobile} onChange={handleChange} placeholder="Enter your mobile number" className={inputClassName} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="resume-address" className={labelClassName}>Address</label>
                <textarea id="resume-address" name="address" value={form.address} onChange={handleChange} placeholder="City, state, or full address" rows="2" className={inputClassName} />
              </div>
              <div>
                <label htmlFor="resume-email" className={labelClassName}>Email address</label>
                <input id="resume-email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" className={inputClassName} />
              </div>
              <div>
                <label htmlFor="resume-linkedin" className={labelClassName}>LinkedIn URL</label>
                <input id="resume-linkedin" name="linkedinLink" value={form.linkedinLink} onChange={handleChange} placeholder="https://linkedin.com/in/..." className={inputClassName} />
              </div>
              <div>
                <label htmlFor="resume-github" className={labelClassName}>GitHub URL</label>
                <input id="resume-github" name="githubLink" value={form.githubLink} onChange={handleChange} placeholder="https://github.com/..." className={inputClassName} />
              </div>
              <div>
                <label htmlFor="resume-leetcode" className={labelClassName}>LeetCode URL</label>
                <input id="resume-leetcode" name="leetcodeLink" value={form.leetcodeLink} onChange={handleChange} placeholder="https://leetcode.com/..." className={inputClassName} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="resume-photo" className={labelClassName}>Profile photo <span className="font-normal text-slate-400">(optional)</span></label>
                <label htmlFor="resume-photo" className="flex cursor-pointer flex-wrap items-center gap-3 rounded-xl border border-dashed border-violet-300 bg-violet-50/60 p-4 transition hover:border-violet-400 hover:bg-violet-50">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 text-violet-700">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="4" width="18" height="16" rx="2" />
                      <circle cx="8.5" cy="9" r="1.5" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="m21 15-5-5L5 20" />
                    </svg>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-slate-800">{photoFile ? photoFile.name : "Choose a profile photo"}</span>
                    <span className="mt-0.5 block text-xs text-slate-500">Select an image file from your device</span>
                  </span>
                  <span className="rounded-lg border border-violet-200 bg-white px-3 py-2 text-xs font-semibold text-violet-700">Browse files</span>
                  <input id="resume-photo" type="file" accept="image/*" onChange={(e) => setPhotoFile(e.target.files[0] || null)} className="sr-only" />
                </label>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="resume-objective" className={labelClassName}>Career objective</label>
                <textarea id="resume-objective" name="careerObjective" value={form.careerObjective} onChange={handleChange} placeholder="Write a rough career objective; AI will polish it." rows="3" className={inputClassName} />
                <p className="mt-1.5 text-xs text-slate-500">Keep it focused on the role and skills you want to highlight.</p>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="resume-style" className={labelClassName}>Preferred writing style</label>
                <textarea id="resume-style" name="stylePrompt" value={form.stylePrompt} onChange={handleChange} placeholder='For example: "confident, concise, and professional"' rows="2" className={inputClassName} />
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-cyan-100 bg-white shadow-lg shadow-cyan-100/60">
            <div className="flex items-center gap-3 bg-gradient-to-r from-cyan-50 to-teal-50 px-5 py-4 sm:px-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-sm font-bold text-white shadow-md shadow-teal-200">
                02
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Education</h2>
                <p className="text-sm text-slate-500">Add your degree, institution, score, and year</p>
              </div>
            </div>

            <div className="space-y-4 p-5 sm:p-7">
              {form.education.map((edu, i) => (
                <div key={i} className="rounded-xl border border-teal-100 bg-gradient-to-br from-white to-teal-50/50 p-4 sm:p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <h3 className="text-sm font-bold text-teal-900">Education entry {i + 1}</h3>
                    {form.education.length > 1 && (
                      <button type="button" onClick={() => removeEducationRow(i)} className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50">
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor={`degree-${i}`} className={labelClassName}>Degree</label>
                      <input id={`degree-${i}`} value={edu.degree} onChange={(e) => handleEducationChange(i, "degree", e.target.value)} placeholder="e.g. B.E. - CSE" className={inputClassName} />
                    </div>
                    <div>
                      <label htmlFor={`institution-${i}`} className={labelClassName}>Institution</label>
                      <input id={`institution-${i}`} value={edu.institution} onChange={(e) => handleEducationChange(i, "institution", e.target.value)} placeholder="College or university" className={inputClassName} />
                    </div>
                    <div>
                      <label htmlFor={`score-label-${i}`} className={labelClassName}>Score type</label>
                      <select id={`score-label-${i}`} value={edu.scoreLabel} onChange={(e) => handleEducationChange(i, "scoreLabel", e.target.value)} className={inputClassName}>
                        <option value="CGPA">CGPA</option>
                        <option value="Percentage">Percentage</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`score-${i}`} className={labelClassName}>Score</label>
                      <input id={`score-${i}`} value={edu.score} onChange={(e) => handleEducationChange(i, "score", e.target.value)} placeholder="Enter score" className={inputClassName} />
                    </div>
                    <div>
                      <label htmlFor={`year-${i}`} className={labelClassName}>Year</label>
                      <input id={`year-${i}`} value={edu.year} onChange={(e) => handleEducationChange(i, "year", e.target.value)} placeholder="e.g. 2027" className={inputClassName} />
                    </div>
                  </div>
                </div>
              ))}

              <button type="button" onClick={addEducationRow} className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-sm font-semibold text-teal-800 transition hover:border-teal-300 hover:bg-teal-100">
                <span className="text-lg leading-none">+</span> Add another education entry
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 p-5 sm:p-6">
            <div className="flex gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3 14.8 8.7 21 9.6l-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
                </svg>
              </span>
              <div>
                <h2 className="font-bold text-slate-900">Ready to create your resume?</h2>
                <p className="mt-1 text-sm leading-5 text-slate-600">
                  Save your details first. Once saved, use the PDF button to download your resume.
                </p>
              </div>
            </div>
          </section>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-700 to-blue-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:from-indigo-800 hover:to-blue-800 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
              {saving ? "Saving resume..." : "Save Resume Details"}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-bold text-emerald-800 transition hover:border-emerald-300 hover:bg-emerald-100 focus:outline-none focus:ring-4 focus:ring-emerald-100"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2" />
              </svg>
              Download Resume PDF
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default ResumeBuilder;
