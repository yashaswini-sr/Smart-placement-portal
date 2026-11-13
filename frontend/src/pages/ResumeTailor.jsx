import { useRef, useState } from "react";
import axiosInstance from "../api/axiosInstance";

const ResumeTailor = () => {
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (file && file.type !== "application/pdf") {
      setError("Only PDF files are allowed");
      setResumeFile(null);
      e.target.value = "";
      return;
    }

    setError("");
    setSuccess("");
    setResumeFile(file || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!resumeFile || !jobDescription.trim()) {
      setError("Please upload a resume and paste a job description");
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("resume", resumeFile);
      formData.append("jobDescription", jobDescription);

      const response = await axiosInstance.post(
        "/resume-builder/tailor",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "tailored_resume.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setSuccess("Your tailored resume has been generated and downloaded.");
    } catch (err) {
      setError("Failed to tailor resume. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-violet-50 via-blue-50 to-cyan-50 px-4 py-8 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-indigo-700 to-blue-700 px-6 py-8 text-white shadow-xl shadow-indigo-200 sm:px-9 sm:py-10">
          <div className="absolute -right-8 -top-12 h-44 w-44 rounded-full bg-white/10" />
          <div className="absolute -bottom-16 right-28 h-36 w-36 rounded-full bg-cyan-300/20" />
          <div className="relative">
            <span className="inline-flex rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-50">
              Career tools
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Tailor Resume to a Job
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-indigo-100 sm:text-base">
              Upload your current resume and paste a job description to generate a tailored PDF version.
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

        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-lg shadow-violet-100/70">
            <div className="flex items-center gap-3 bg-gradient-to-r from-violet-50 to-indigo-50 px-5 py-4 sm:px-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-sm font-bold text-white shadow-md shadow-violet-200">
                01
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Upload your resume</h2>
                <p className="text-sm text-slate-500">PDF format only</p>
              </div>
            </div>

            <div className="p-5 sm:p-7">
              <label
                htmlFor="resume-pdf"
                className="flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-violet-300 bg-violet-50/50 px-5 py-7 text-center transition hover:border-violet-400 hover:bg-violet-50 focus-within:ring-2 focus-within:ring-violet-200"
              >
                <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14.5v3A2.5 2.5 0 0 0 7.5 20h9a2.5 2.5 0 0 0 2.5-2.5v-3" />
                  </svg>
                </span>
                <span className="text-base font-semibold text-slate-800">
                  {resumeFile ? "Resume selected" : "Choose your existing resume"}
                </span>
                <span className="mt-1 max-w-full break-all text-sm text-slate-500">
                  {resumeFile ? resumeFile.name : "Click to browse for a PDF file"}
                </span>
                <input
                  ref={fileInputRef}
                  id="resume-pdf"
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-lg shadow-sky-100/70">
            <div className="flex items-center gap-3 bg-gradient-to-r from-sky-50 to-cyan-50 px-5 py-4 sm:px-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 text-sm font-bold text-white shadow-md shadow-sky-200">
                02
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Add the job description</h2>
                <p className="text-sm text-slate-500">Include the responsibilities and required skills</p>
              </div>
            </div>

            <div className="p-5 sm:p-7">
              <label htmlFor="job-description" className="mb-2 block text-sm font-semibold text-slate-700">
                Job description
              </label>
              <textarea
                id="job-description"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here..."
                rows="9"
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-800 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>Tip: Include the role title, responsibilities, and required qualifications.</span>
                <span>{jobDescription.length} characters</span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3 14.8 8.7 21 9.6l-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />
                </svg>
              </span>
              <div>
                <h2 className="font-bold text-slate-900">What you’ll receive</h2>
                <p className="mt-1 text-sm leading-5 text-slate-600">
                  The system will process your resume against the job description and return a tailored PDF. Review the result before using it in an application.
                </p>
              </div>
            </div>
          </section>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 via-indigo-700 to-blue-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:from-violet-800 hover:via-indigo-800 hover:to-blue-800 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
            {loading ? "Tailoring resume..." : "Tailor & Download PDF"}
          </button>
        </form>
      </div>
    </main>
  );
};

export default ResumeTailor;
