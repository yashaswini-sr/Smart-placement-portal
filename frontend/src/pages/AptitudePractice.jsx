import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";

const AptitudePractice = () => {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [pastAttempts, setPastAttempts] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const fetchQuestions = async () => {
    setLoading(true);
    setResult(null);
    setAnswers({});
    try {
      const res = await axiosInstance.get("/aptitude/practice?count=10");
      setQuestions(res.data.questions);
      if (res.data.questions.length === 0) {
        setError("No aptitude questions available yet. Ask Placement Cell to upload a question bank.");
      } else {
        setError("");
      }
    } catch (err) {
      setError("Failed to load practice questions");
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await axiosInstance.get("/aptitude/my-attempts");
      setPastAttempts(res.data.attempts);
    } catch (err) {
      // Silent fail; history is not critical to practice.
    }
  };

  useEffect(() => {
    fetchQuestions();
    fetchHistory();
  }, []);

  const handleSelect = (questionId, option) => {
    setAnswers({ ...answers, [questionId]: option });
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      if (!window.confirm("You haven't answered all questions. Submit anyway?")) return;
    }

    setSubmitting(true);
    setError("");
    try {
      const payload = {
        answers: questions.map((q) => ({
          questionId: q._id,
          selectedAnswer: answers[q._id] || "",
        })),
      };
      const res = await axiosInstance.post("/aptitude/submit", payload);
      setResult(res.data);
      fetchHistory();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-sky-50 to-violet-100 px-6 text-slate-700">
        <div className="flex items-center gap-3 rounded-2xl border border-white bg-white/90 px-6 py-5 shadow-lg shadow-indigo-100">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
          <p className="text-sm font-semibold">Loading practice questions...</p>
        </div>
      </main>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const progress = questions.length ? (answeredCount / questions.length) * 100 : 0;

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-sky-50 to-violet-100 px-4 py-8 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="relative mb-7 overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-blue-700 to-violet-700 px-6 py-8 text-white shadow-xl shadow-indigo-200 sm:px-9 sm:py-9">
          <div className="absolute -right-8 -top-12 h-44 w-44 rounded-full bg-white/10" />
          <div className="absolute -bottom-16 right-28 h-36 w-36 rounded-full bg-cyan-300/20" />
          <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-50">
                Student learning
              </span>
              <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Aptitude Practice</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
                Test your skills, review your result, and track your practice history.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-white/30 bg-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/25"
            >
              {showHistory ? "Hide" : "View"} Past Attempts
            </button>
          </div>
        </header>

        {showHistory && (
          <section className="mb-7 rounded-2xl border border-violet-100 bg-white p-5 shadow-md shadow-violet-100/60 sm:p-6">
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-700">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 12a9 9 0 1 0 2.64-6.36L3 8m0-5v5h5m4-1v5l3 2" />
                </svg>
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Past Attempts</h2>
                <p className="text-sm text-slate-500">Review your previous practice sessions.</p>
              </div>
            </div>
            {pastAttempts.length === 0 ? (
              <p className="rounded-xl bg-violet-50 px-4 py-5 text-sm text-slate-600">No past attempts yet.</p>
            ) : (
              <div className="space-y-3">
                {pastAttempts.map((a) => (
                  <article key={a._id} className="rounded-xl border border-violet-100 bg-gradient-to-r from-violet-50/70 to-white p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-800">
                        Score: <span className="text-violet-700">{a.score}/{a.totalQuestions}</span>
                      </p>
                      <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-800">
                        {new Date(a.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-5 text-slate-600">{a.aiAnalysis}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {error && (
          <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {error}
          </div>
        )}

        {result ? (
          <section className="overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-xl shadow-emerald-100/70">
            <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-6 py-8 text-center text-white sm:px-8">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-2xl">
                ✓
              </span>
              <p className="mt-4 text-sm font-semibold uppercase tracking-[0.18em] text-emerald-50">Practice completed</p>
              <p className="mt-2 text-5xl font-extrabold tracking-tight">
                {result.score}<span className="text-2xl font-semibold text-white/70">/{result.totalQuestions}</span>
              </p>
              <p className="mt-2 text-sm text-emerald-50">Your Score</p>
            </div>
            <div className="p-6 sm:p-8">
              <h2 className="text-lg font-bold text-slate-900">AI Feedback</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">{result.aiAnalysis}</p>
              <button
                onClick={fetchQuestions}
                className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-gradient-to-r from-indigo-700 to-blue-700 px-6 py-3 text-sm font-bold text-white shadow-md shadow-indigo-200 transition hover:from-indigo-800 hover:to-blue-800 sm:w-auto"
              >
                Practice Again
              </button>
            </div>
          </section>
        ) : questions.length > 0 ? (
          <section>
            <div className="mb-5 rounded-2xl border border-blue-100 bg-white p-5 shadow-md shadow-blue-100/60 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Your practice test</p>
                  <p className="mt-1 text-sm text-slate-500">Choose one answer for each question.</p>
                </div>
                <span className="rounded-full bg-blue-100 px-3 py-1.5 text-xs font-bold text-blue-800">
                  {answeredCount} of {questions.length} answered
                </span>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-blue-500 to-cyan-400 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="space-y-5">
              {questions.map((q, i) => (
                <article key={q._id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md shadow-slate-200/50 transition hover:shadow-lg">
                  <div className="flex items-start gap-3 border-b border-slate-100 bg-gradient-to-r from-indigo-50/80 to-sky-50/70 px-5 py-4 sm:px-6">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm shadow-indigo-200">
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold leading-6 text-slate-900">{q.question}</p>
                      <span className="mt-2 inline-flex rounded-full border border-sky-100 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-800">
                        {q.category}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2 p-5 sm:px-6 sm:py-5">
                    {q.options.map((opt, idx) => {
                      const selected = answers[q._id] === opt;
                      return (
                        <label
                          key={idx}
                          className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                            selected
                              ? "border-indigo-400 bg-indigo-50 ring-2 ring-indigo-100"
                              : "border-slate-200 bg-white hover:border-sky-300 hover:bg-sky-50/60"
                          }`}
                        >
                          <input
                            type="radio"
                            name={q._id}
                            value={opt}
                            checked={selected}
                            onChange={() => handleSelect(q._id, opt)}
                            className="mt-0.5 h-4 w-4 accent-indigo-600"
                          />
                          <span className={selected ? "font-semibold text-indigo-900" : "text-slate-700"}>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </article>
              ))}
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-200 transition hover:from-emerald-700 hover:to-teal-700 focus:outline-none focus:ring-4 focus:ring-emerald-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
                {submitting ? "Submitting answers..." : "Submit Test"}
              </button>
            </div>
          </section>
        ) : (
          <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-6 text-center">
            <h2 className="font-bold text-slate-900">No questions available</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Ask the Placement Cell to upload a question bank, then try again.
            </p>
            <button
              onClick={fetchQuestions}
              className="mt-4 rounded-xl bg-gradient-to-r from-indigo-700 to-blue-700 px-5 py-2.5 text-sm font-bold text-white transition hover:from-indigo-800 hover:to-blue-800"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </main>
  );
};

export default AptitudePractice;
