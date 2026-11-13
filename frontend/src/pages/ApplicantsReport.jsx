import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";

const ApplicantsReport = () => {
  const [companies, setCompanies] = useState([]);
  const [companyId, setCompanyId] = useState("");
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    axiosInstance
      .get("/companies")
      .then((r) => {
        setCompanies(r.data.companies);
        if (r.data.companies[0]) setCompanyId(r.data.companies[0]._id);
      })
      .catch(() => setError("Failed to load companies"));
  }, []);

  useEffect(() => {
    if (!companyId) return;

    setError("");
    axiosInstance
      .get(`/applications/report/${companyId}`)
      .then((r) => setRows(r.data.rows))
      .catch((err) =>
        setError(err.response?.data?.message || "Failed to load applicants")
      );
  }, [companyId]);

  const downloadCSV = () => {
    const header = [
      "Name",
      "USN",
      "Email",
      "Department",
      "CGPA",
      "Status",
      "Applied On",
    ];
    const lines = rows.map((r) =>
      [
        r.name,
        r.usn,
        r.email,
        r.department,
        r.cgpa,
        r.status,
        new Date(r.appliedAt).toLocaleDateString(),
      ]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(",")
    );

    const blob = new Blob([[header.join(","), ...lines].join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "applicants.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const companyName = companies.find((c) => c._id === companyId)?.name || "";

  const statusStyles = (status) => {
    const value = String(status || "").toLowerCase();
    if (["selected", "accepted", "shortlisted"].includes(value)) {
      return "border border-emerald-200 bg-emerald-50 text-emerald-700";
    }
    if (["rejected", "declined"].includes(value)) {
      return "border border-red-200 bg-red-50 text-red-700";
    }
    return "border border-amber-200 bg-amber-50 text-amber-800";
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-800 sm:px-6 lg:px-8 print:min-h-0 print:bg-white print:p-0">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
          <div>
            <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-blue-800">
              Placement Management
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Applicants Report
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Review applications and export applicant details for a company.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={downloadCSV}
              disabled={!rows.length}
              className="inline-flex items-center justify-center rounded-lg bg-[#0b2545] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#13315c] focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Download Excel (CSV)
            </button>
            <button
              onClick={() => window.print()}
              disabled={!rows.length}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Download PDF
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <section className="mb-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 print:hidden">
          <label
            htmlFor="company-select"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Select company
          </label>
          <select
            id="company-select"
            value={companyId}
            onChange={(e) => setCompanyId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100 sm:max-w-md"
          >
            {companies.length === 0 && (
              <option value="">No companies available</option>
            )}
            {companies.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-2 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
                {companyName || "Company applicants"}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {rows.length} applicant{rows.length === 1 ? "" : "s"}
              </p>
            </div>
            <span className="w-fit rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
              Applicant summary
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] border-collapse text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                <tr>
                  {[
                    "Name",
                    "USN",
                    "Email",
                    "Department",
                    "CGPA",
                    "Status",
                    "Applied On",
                  ].map((h) => (
                    <th
                      key={h}
                      className="whitespace-nowrap px-4 py-3.5 font-semibold"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r, i) => (
                  <tr
                    key={r._id || `${r.email || "applicant"}-${i}`}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {r.name || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{r.usn || "—"}</td>
                    <td className="px-4 py-3.5 text-slate-700">{r.email || "—"}</td>
                    <td className="px-4 py-3.5 text-slate-700">
                      {r.department || "—"}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{r.cgpa ?? "—"}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${statusStyles(
                          r.status
                        )}`}
                      >
                        {r.status || "Pending"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                      {r.appliedAt
                        ? new Date(r.appliedAt).toLocaleDateString()
                        : "—"}
                    </td>
                  </tr>
                ))}

                {rows.length === 0 && (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-4 py-12 text-center text-slate-500"
                    >
                      <p className="font-semibold text-slate-700">
                        No applicants yet
                      </p>
                      <p className="mt-1 text-sm">
                        Applicant records will appear here when students apply.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500 sm:px-5 print:hidden">
            Exported reports contain applicant information. Handle the data
            according to your institution&apos;s privacy requirements.
          </div>
        </section>
      </div>

      <style>{`
        @media print {
          body {
            background: white !important;
            color: #1e293b !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          button, select, label, .print\\\\:hidden {
            display: none !important;
          }
          table {
            font-size: 10pt;
          }
          th, td {
            padding: 8px !important;
          }
          section {
            box-shadow: none !important;
          }
        }
      `}</style>
    </main>
  );
};

export default ApplicantsReport;
