import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";

const statusStyles = (status) => {
  if (status === "booked") return "border-amber-200 bg-amber-50 text-amber-800";
  if (status === "completed") return "border-emerald-200 bg-emerald-50 text-emerald-800";
  return "border-slate-200 bg-slate-100 text-slate-700";
};

const StudentInterviews = () => {
  const [availableSlots, setAvailableSlots] = useState([]);
  const [myInterviews, setMyInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    try {
      const [availableRes, mineRes] = await Promise.all([
        axiosInstance.get("/interviews/slots/available"),
        axiosInstance.get("/interviews/my-interviews"),
      ]);
      setAvailableSlots(availableRes.data.slots);
      setMyInterviews(mineRes.data.slots);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load interview data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleBook = async (slotId) => {
    setBooking(slotId);
    setError("");
    setSuccess("");
    try {
      await axiosInstance.post(`/interviews/slots/${slotId}/book`);
      setSuccess("Interview booked successfully!");
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to book slot");
    } finally {
      setBooking(null);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-slate-50 px-4 text-slate-700">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-[#0b2545]" />
          <p className="text-sm font-medium">Loading interview information...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-7">
          <div className="mb-2 inline-flex rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#0b2545]">
            Student services
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0b2545] sm:text-3xl">
            Mock Interviews
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Book an available session with a mentor, join online interviews, and review feedback from completed sessions.
          </p>
        </header>

        {error && (
          <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}
        {success && (
          <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            {success}
          </div>
        )}

        <section className="mb-9 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-2 border-b border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-lg font-semibold text-[#0b2545]">Available slots</h2>
              <p className="mt-1 text-sm text-slate-500">Choose a suitable date and time.</p>
            </div>
            <span className="inline-flex w-fit items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-900">
              {availableSlots.length} available
            </span>
          </div>

          {availableSlots.length === 0 ? (
            <div className="px-5 py-10 text-center sm:px-6">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-xl text-slate-500">▦</div>
              <p className="mt-3 font-semibold text-slate-800">No available slots right now</p>
              <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
                Check back later, or make sure your profile is verified.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {availableSlots.map((slot) => (
                <div key={slot._id} className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-lg text-[#0b2545]">◷</div>
                    <div>
                      <p className="font-semibold text-slate-900">{slot.date} at {slot.time}</p>
                      <p className="mt-1 text-sm text-slate-500">Mentor session · Mock interview</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleBook(slot._id)}
                    disabled={booking === slot._id}
                    className="inline-flex items-center justify-center rounded-lg bg-[#0b2545] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#13315c] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {booking === slot._id ? "Booking..." : "Book slot"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-2 border-b border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-lg font-semibold text-[#0b2545]">Your interviews</h2>
              <p className="mt-1 text-sm text-slate-500">Upcoming sessions and completed interview feedback.</p>
            </div>
            <span className="inline-flex w-fit items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              {myInterviews.length} booked / recorded
            </span>
          </div>

          {myInterviews.length === 0 ? (
            <div className="px-5 py-10 text-center sm:px-6">
              <p className="font-semibold text-slate-800">No interviews yet</p>
              <p className="mt-1 text-sm text-slate-500">Your booked sessions will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4 p-5 sm:p-6">
              {myInterviews.map((slot) => (
                <article key={slot._id} className="rounded-xl border border-slate-200 p-4 sm:p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="font-semibold text-slate-900">{slot.date} at {slot.time}</p>
                      <p className="mt-1 text-sm text-slate-600">
                        Mentor: <span className="font-medium text-slate-800">{slot.mentor?.name || "Not specified"}</span>
                      </p>
                    </div>
                    <span className={`inline-flex w-fit rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyles(slot.status)}`}>
                      {slot.status || "scheduled"}
                    </span>
                  </div>

                  {slot.meetLink && slot.status === "booked" && (
                    <a
                      href={slot.meetLink}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center justify-center rounded-lg bg-[#0b2545] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#13315c]"
                    >
                      Join Google Meet ↗
                    </a>
                  )}

                  {slot.status === "completed" && slot.feedback?.submittedAt && (
                    <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[#0b2545]">Interview feedback</p>
                        <p className="text-sm font-semibold text-blue-900">
                          {slot.mode === "online" ? "Online" : "Offline"} · Rating: {slot.feedback.rating}/5
                        </p>
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{slot.feedback.text}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default StudentInterviews;
