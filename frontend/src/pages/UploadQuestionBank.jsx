import { useRef, useState } from "react";
import axiosInstance from "../api/axiosInstance";

const UploadQuestionBank = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (selected && !allowedTypes.includes(selected.type)) {
      setError("Only PDF or DOCX files are allowed");
      setFile(null);
      e.target.value = "";
      return;
    }

    setError("");
    setSuccess("");
    setFile(selected || null);
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!file) {
      setError("Please select a file first");
      return;
    }

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("questionBank", file);

      const res = await axiosInstance.post("/aptitude/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSuccess(res.data.message);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (err) {
      setError(err.response?.data?.message || "Failed to upload question bank");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 border-b border-slate-200 pb-6">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#0b2545]">
            Aptitude Practice Management
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Upload Aptitude Question Bank
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Upload a PDF or Word document containing aptitude questions. AI will
            extract and structure the questions for student practice.
          </p>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}
        {success && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            {success}
          </div>
        )}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4 sm:px-7">
            <h2 className="text-lg font-semibold text-slate-900">Select a document</h2>
            <p className="mt-1 text-sm text-slate-500">
              Supported formats: PDF and DOCX
            </p>
          </div>

          <form onSubmit={handleUpload} className="space-y-6 p-5 sm:p-7">
            <label
              htmlFor="question-bank-file"
              className="flex min-h-52 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center transition hover:border-[#0b2545]/60 hover:bg-blue-50/40 focus-within:ring-2 focus-within:ring-[#0b2545]/20"
            >
              <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100 text-[#0b2545]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-7 w-7"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 14.5v3A2.5 2.5 0 0 0 7.5 20h9a2.5 2.5 0 0 0 2.5-2.5v-3"
                  />
                </svg>
              </span>
              <span className="text-base font-semibold text-slate-800">
                {file ? "Document selected" : "Choose a question bank document"}
              </span>
              <span className="mt-1 max-w-full break-all text-sm text-slate-500">
                {file ? file.name : "Click to browse your files (PDF or DOCX)"}
              </span>
              <input
                ref={fileInputRef}
                id="question-bank-file"
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            <div className="flex flex-col gap-3 rounded-lg border border-blue-100 bg-blue-50/60 p-4 sm:flex-row sm:items-start">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-[#0b2545]">
                i
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-800">What happens next?</p>
                <p className="mt-1 text-sm leading-5 text-slate-600">
                  After upload, the system sends the document for processing and
                  attempts to extract and structure the questions for aptitude practice.
                </p>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0b2545] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#13315c] focus:outline-none focus:ring-2 focus:ring-[#0b2545]/30 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}
              {loading ? "Processing with AI... this may take a moment" : "Upload & Extract Questions"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
};

export default UploadQuestionBank;
