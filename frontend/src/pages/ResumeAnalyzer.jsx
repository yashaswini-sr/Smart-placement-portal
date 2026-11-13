import { useState } from "react";
import axiosInstance from "../api/axiosInstance";

const ResumeAnalyzer = () => {
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type !== "application/pdf") {
      setError("Only PDF files are allowed");
      return;
    }
    setError("");
    setResumeFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!resumeFile || !jobDescription) {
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
    if (score >= 75) return "text-emerald-400";
    if (score >= 50) return "text-amber-400";
    return "text-red-400";
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-6 py-10">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-semibold mb-2">AI ATS Resume Analyzer</h1>
        <p className="text-slate-400 mb-6">
          Upload your resume and a job description to see your ATS match score and gaps.
        </p>

        {error && <div className="mb-4 rounded-lg border border-red-800 bg-red-950/40 p-4 text-red-300">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
          <div>
            <label className="block text-sm text-slate-400 mb-1">Your resume (PDF)</label>
            <input type="file" accept="application/pdf" onChange={handleFileChange}
              className="w-full text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-sky-600 file:px-4 file:py-2 file:text-white hover:file:bg-sky-500" />
          </div>

          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description here"
            rows="8"
            required
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-500"
          />

          <button type="submit" disabled={loading}
            className="w-full rounded-lg bg-sky-600 px-4 py-3 font-medium hover:bg-sky-500 disabled:opacity-60">
            {loading ? "Analyzing..." : "Analyze Resume"}
          </button>
        </form>

        {analysis && (
          <div className="mt-8 space-y-6">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center">
              <p className="text-slate-400 text-sm uppercase tracking-widest">ATS Match Score</p>
              <p className={`text-5xl font-bold mt-2 ${scoreColor(analysis.atsScore)}`}>
                {analysis.atsScore}<span className="text-2xl text-slate-500">/100</span>
              </p>
              <p className="mt-3 text-slate-300 text-sm">{analysis.overallSummary}</p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="font-semibold text-emerald-400 mb-3">✅ Matched Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.matchedKeywords?.map((kw, i) => (
                  <span key={i} className="rounded-full bg-emerald-950 border border-emerald-800 px-3 py-1 text-sm text-emerald-300">
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="font-semibold text-red-400 mb-3">⚠️ Missing Keywords</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.missingKeywords?.map((kw, i) => (
                  <span key={i} className="rounded-full bg-red-950 border border-red-800 px-3 py-1 text-sm text-red-300">
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            {analysis.formattingIssues?.length > 0 && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                <h3 className="font-semibold text-amber-400 mb-3">Formatting Issues</h3>
                <ul className="list-disc list-inside text-slate-300 text-sm space-y-1">
                  {analysis.formattingIssues.map((issue, i) => <li key={i}>{issue}</li>)}
                </ul>
              </div>
            )}

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="font-semibold text-sky-400 mb-3">💡 Suggestions</h3>
              <ul className="list-disc list-inside text-slate-300 text-sm space-y-1">
                {analysis.suggestions?.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default ResumeAnalyzer;