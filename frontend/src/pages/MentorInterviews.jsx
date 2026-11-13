import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-800 focus:ring-2 focus:ring-blue-100";
const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

const statusStyles = (status) => {
  if (status === "available") return "border-blue-200 bg-blue-50 text-blue-800";
  if (status === "booked") return "border-amber-200 bg-amber-50 text-amber-800";
  if (status === "completed") return "border-emerald-200 bg-emerald-50 text-emerald-800";
  return "border-slate-200 bg-slate-100 text-slate-700";
};

const MeetLinkInput = ({ slot, onSaved }) => {
  const [link, setLink] = useState(slot.meetLink || "");
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    setMsg("");
    try {
      await axiosInstance.patch(`/interviews/slots/${slot._id}/meet-link`, { meetLink: link });
      setMsg("Saved");
      onSaved();
    } catch (err) {
      setMsg(err.response?.data?.message || "Failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
      <label className={labelClass} htmlFor={`meet-link-${slot._id}`}>Google Meet link</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id={`meet-link-${slot._id}`}
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="https://meet.google.com/xxx-xxxx-xxx"
          className={`${inputClass} min-w-0 flex-1`}
        />
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="rounded-lg bg-[#0b2545] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#13315c] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save link"}
        </button>
      </div>
      {msg && <p role="status" className={`mt-2 text-xs ${msg === "Saved" ? "text-emerald-700" : "text-red-700"}`}>{msg}</p>}
    </div>
  );
};

const MentorInterviews = () => {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState({ date: "", time: "" });
  const [creating, setCreating] = useState(false);
  const [feedbackSlot, setFeedbackSlot] = useState(null);
  const [feedbackForm, setFeedbackForm] = useState({ mode: "online", feedbackText: "", rating: 5 });
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const fetchSlots = async () => {
    try {
      const res = await axiosInstance.get("/interviews/slots/mine");
      setSlots(res.data.slots);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load slots");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlots();
  }, []);

  const handleCreateSlot = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setCreating(true);
    try {
      await axiosInstance.post("/interviews/slots", form);
      setSuccess("Slot created");
      setForm({ date: "", time: "" });
      await fetchSlots();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create slot");
    } finally {
      setCreating(false);
    }
  };

  const openFeedbackForm = (slot) => {
    setFeedbackSlot(slot);
    setFeedbackForm({ mode: "online", feedbackText: "", rating: 5 });
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!feedbackSlot) return;
    setError("");
    setSuccess("");
    setSubmittingFeedback(true);
    try {
      await axiosInstance.patch(`/interviews/slots/${feedbackSlot._id}/feedback`, feedbackForm);
      setSuccess("Feedback submitted");
      setFeedbackSlot(null);
      await fetchSlots();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit feedback");
    } finally {
      setSubmittingFeedback(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-7">
          <div className="mb-2 inline-flex rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#0b2545]">
            Mentor services
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0b2545] sm:text-3xl">Manage Interview Slots</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Publish available interview times, share online meeting links, and record feedback after each session.
          </p>
        </header>

        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
        {success && <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{success}</div>}

        <section className="mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
            <h2 className="text-lg font-semibold text-[#0b2545]">Add available slot</h2>
            <p className="mt-1 text-sm text-slate-500">Choose the date and start time for a mock interview.</p>
          </div>
          <form onSubmit={handleCreateSlot} className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-6">
            <div>
              <label className={labelClass} htmlFor="slot-date">Date</label>
              <input
                id="slot-date"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="slot-time">Time</label>
              <input
                id="slot-time"
                type="time"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                required
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#0b2545] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#13315c] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {creating ? "Adding..." : "Add slot"}
            </button>
          </form>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-lg font-semibold text-[#0b2545]">Your slots</h2>
              <p className="mt-1 text-sm text-slate-500">Track bookings and manage each interview.</p>
            </div>
            {!loading && <span className="inline-flex w-fit rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{slots.length} total</span>}
          </div>

          {loading ? (
            <div className="flex items-center gap-3 px-5 py-10 text-sm text-slate-600 sm:px-6">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-[#0b2545]" />
              Loading interview slots...
            </div>
          ) : slots.length === 0 ? (
            <div className="px-5 py-10 text-center sm:px-6">
              <p className="font-semibold text-slate-800">No slots created yet</p>
              <p className="mt-1 text-sm text-slate-500">Use the form above to publish your first available slot.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {slots.map((slot) => (
                <article key={slot._id} className="px-5 py-5 sm:px-6">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-900">{slot.date} at {slot.time}</h3>
                        <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${statusStyles(slot.status)}`}>
                          {slot.status}
                        </span>
                      </div>
                      {slot.student && (
                        <p className="mt-2 text-sm text-slate-600">
                          Student: <span className="font-medium text-slate-800">{slot.student.name}</span>
                        </p>
                      )}
                      {slot.feedback?.submittedAt && (
                        <div className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                          Feedback submitted ({slot.mode}) · Rating: {slot.feedback.rating}/5
                        </div>
                      )}
                      {slot.status === "booked" && <MeetLinkInput slot={slot} onSaved={fetchSlots} />}
                    </div>
                    {slot.status === "booked" && (
                      <button
                        type="button"
                        onClick={() => openFeedbackForm(slot)}
                        className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#0b2545] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#13315c]"
                      >
                        Mark complete + feedback
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {feedbackSlot && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 sm:p-6"
            role="presentation"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setFeedbackSlot(null);
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="feedback-title"
              className="my-auto w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-6"
            >
              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-800">Interview outcome</p>
                <h2 id="feedback-title" className="mt-1 text-xl font-bold text-[#0b2545]">Submit interview feedback</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Student: {feedbackSlot.student?.name || "Student"}
                </p>
              </div>
              <form onSubmit={handleSubmitFeedback} className="space-y-4">
                <div>
                  <label className={labelClass} htmlFor="feedback-mode">Interview mode</label>
                  <select
                    id="feedback-mode"
                    value={feedbackForm.mode}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, mode: e.target.value })}
                    className={inputClass}
                  >
                    <option value="online">Conducted online</option>
                    <option value="offline">Conducted offline</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass} htmlFor="feedback-text">Feedback notes</label>
                  <textarea
                    id="feedback-text"
                    value={feedbackForm.feedbackText}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, feedbackText: e.target.value })}
                    placeholder="Share strengths and areas for improvement..."
                    rows={4}
                    required
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="feedback-rating">Rating (1–5)</label>
                  <input
                    id="feedback-rating"
                    type="number"
                    min="1"
                    max="5"
                    value={feedbackForm.rating}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, rating: Number(e.target.value) })}
                    required
                    className={inputClass}
                  />
                </div>
                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setFeedbackSlot(null)}
                    className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingFeedback}
                    className="flex-1 rounded-lg bg-[#0b2545] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#13315c] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submittingFeedback ? "Submitting..." : "Submit feedback"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </div>
    </main>
  );
};

export default MentorInterviews;
