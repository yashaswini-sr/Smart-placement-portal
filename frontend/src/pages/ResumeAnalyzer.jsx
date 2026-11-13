import { useRef, useState } from "react";
import axiosInstance from "../api/axiosInstance";

const ResumeAnalyzer = () => {
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState(null);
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
    setResumeFile(file || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!resumeFile || !jobDescription.trim()) {
      setError("Please upload a resume and paste a job description");
      return;
    }
    setError("");
    setAnalysis(null);
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("resume", resumeFile);
      formData.append("jobDescription", jobDescription);
      const res = await axiosInstance.post("/resume-builder/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setAnalysis(res.data.analysis);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to analyze resume");
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = (score) => {
    if (score >= 75) return "text-emerald-700";
    if (score >= 50) return "text-amber-700";
    return "text-rose-700";
  };

  const scoreBarColor = (score) => {
    if (score >= 75) return "bg-emerald-500";
    if (score >= 50) return "bg-amber-500";
    return "bg-rose-500";
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-sky-50 to-cyan-50 px-4 py-8 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-blue-700 to-cyan-700 px-6 py-8 text-white shadow-xl shadow-blue-200 sm:px-9 sm:py-10">
          <div className="absolute -right-10 -top-14 h-48 w-48 rounded-full bg-white/10" />
          <div className="absolute -bottom-16 right-24 h-36 w-36 rounded-full bg-cyan-300/20" />
          <div className="relative">
            <span className="inline-flex rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-50">
              AI Career Tools
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">AI ATS Resume Analyzer</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100 sm:text-base">
              Compare your resume with a job description to identify matching skills, missing keywords, and areas to improve.
            </p>
          </div>
        </header>

        {error && (
          <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-lg shadow-indigo-100/60">
            <div className="flex items-center gap-3 bg-gradient-to-r from-indigo-50 to-violet-50 px-5 py-4 sm:px-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-md shadow-indigo-200">01</span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Upload your resume</h2>
                <p className="text-sm text-slate-500">Select the PDF you want to analyze</p>
              </div>
            </div>
            <div className="p-5 sm:p-7">
              <label htmlFor="analyzer-resume" className="flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 px-5 py-7 text-center transition hover:border-indigo-400 hover:bg-indigo-50 focus-within:ring-2 focus-within:ring-indigo-200">
                <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14.5v3A2.5 2.5 0 0 0 7.5 20h9a2.5 2.5 0 0 0 2.5-2.5v-3" />
                  </svg>
                </span>
                <span className="text-base font-semibold text-slate-800">{resumeFile ? "Resume selected" : "Choose your resume PDF"}</span>
                <span className="mt-1 max-w-full break-all text-sm text-slate-500">{resumeFile ? resumeFile.name : "Click to browse files (PDF only)"}</span>
                <input ref={fileInputRef} id="analyzer-resume" type="file" accept="application/pdf,.pdf" onChange={handleFileChange} className="sr-only" />
              </label>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-cyan-100 bg-white shadow-lg shadow-cyan-100/60">
            <div className="flex items-center gap-3 bg-gradient-to-r from-sky-50 to-cyan-50 px-5 py-4 sm:px-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-700 text-sm font-bold text-white shadow-md shadow-cyan-200">02</span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Paste the job description</h2>
                <p className="text-sm text-slate-500">Include responsibilities, qualifications, and required skills</p>
              </div>
            </div>
            <div className="p-5 sm:p-7">
              <label htmlFor="analyzer-job-description" className="mb-2 block text-sm font-semibold text-slate-700">Job description</label>
              <textarea
                id="analyzer-job-description"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the job description here..."
                rows="9"
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-800 placeholder:text-slate-400 shadow-sm outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
              />
              <p className="mt-2 text-right text-xs text-slate-500">{jobDescription.length} characters</p>
            </div>
          </section>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-700 via-blue-700 to-cyan-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:from-indigo-800 hover:via-blue-800 hover:to-cyan-800 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
            {loading ? "Analyzing your resume..." : "Analyze Resume"}
          </button>
        </form>

        {analysis && (
          <section aria-label="Resume analysis results" className="mt-9 space-y-5">
            <div className="mb-5">
              <h2 className="text-2xl font-bold text-slate-900">Your Analysis Results</h2>
              <p className="mt-1 text-sm text-slate-600">Use these findings to guide your resume improvements.</p>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-lg shadow-blue-100/60 sm:p-8">
              <p className="text-center text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">ATS Match Score</p>
              <p className={`mt-3 text-center text-6xl font-extrabold ${scoreColor(analysis.atsScore)}`}>
                {analysis.atsScore}<span className="ml-1 text-2xl font-semibold text-slate-400">/100</span>
              </p>
              <div className="mx-auto mt-5 h-3 max-w-md overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${scoreBarColor(analysis.atsScore)}`}
                  style={{ width: `${Math.min(100, Math.max(0, Number(analysis.atsScore) || 0))}%` }}
                />
              </div>
              <p className="mx-auto mt-5 max-w-2xl text-center text-sm leading-6 text-slate-600">{analysis.overallSummary}</p>
              <p className="mt-3 text-center text-xs text-slate-500">This is an AI-generated estimate, not a guaranteed employer ATS score.</p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-md shadow-emerald-100/50">
                <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-emerald-800"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100">✓</span> Matched Keywords</h3>
                <div className="flex flex-wrap gap-2">
                  {analysis.matchedKeywords?.length ? analysis.matchedKeywords.map((kw, i) => (
                    <span key={i} className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800">{kw}</span>
                  )) : <p className="text-sm text-slate-500">No matched keywords listed.</p>}
                </div>
              </div>

              <div className="rounded-2xl border border-rose-100 bg-white p-6 shadow-md shadow-rose-100/50">
                <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-rose-800"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-100">!</span> Missing Keywords</h3>
                <div className="flex flex-wrap gap-2">
                  {analysis.missingKeywords?.length ? analysis.missingKeywords.map((kw, i) => (
                    <span key={i} className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-sm font-medium text-rose-800">{kw}</span>
                  )) : <p className="text-sm text-slate-500">No missing keywords listed.</p>}
                </div>
              </div>
            </div>

            {analysis.formattingIssues?.length > 0 && (
              <div className="rounded-2xl border border-amber-100 bg-white p-6 shadow-md shadow-amber-100/50">
                <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-amber-800"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100">!</span> Formatting Issues</h3>
                <ul className="list-inside list-disc space-y-2 text-sm leading-6 text-slate-700">
                  {analysis.formattingIssues.map((issue, i) => <li key={i}>{issue}</li>)}
                </ul>
              </div>
            )}

            <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-md shadow-sky-100/50">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-sky-800"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100">✦</span> Suggestions</h3>
              {analysis.suggestions?.length ? (
                <ul className="list-inside list-disc space-y-2 text-sm leading-6 text-slate-700">
                  {analysis.suggestions.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              ) : <p className="text-sm text-slate-500">No suggestions provided.</p>}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};

export default ResumeAnalyzer;
