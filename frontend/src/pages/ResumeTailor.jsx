import { useState } from "react";
import axiosInstance from "../api/axiosInstance";

const ResumeTailor = () => {
  const [resumeFile, setResumeFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("resume", resumeFile);
      formData.append("jobDescription", jobDescription);

      const response = await axiosInstance.post("/resume-builder/tailor", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "tailored_resume.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError("Failed to tailor resume. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-6 py-10">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-semibold mb-2">Tailor Resume to a Job</h1>
        <p className="text-slate-400 mb-6">
          Upload your existing resume and a job description — get back a version rewritten to match it.
        </p>

        {error && <div className="mb-4 rounded-lg border border-red-800 bg-red-950/40 p-4 text-red-300">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
          <div>
            <label className="block text-sm text-slate-400 mb-1">Your existing resume (PDF)</label>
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
            {loading ? "Tailoring resume..." : "Tailor & Download"}
          </button>
        </form>
      </div>
    </main>
  );
};

export default ResumeTailor;