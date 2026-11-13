import { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";

const emptyEducation = {
  degree: "",
  institution: "",
  scoreLabel: "CGPA",
  score: "",
  year: "",
};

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
          education: r.education?.length
            ? r.education
            : [emptyEducation],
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

    updated[index][field] = value;

    setForm({
      ...form,
      education: updated,
    });
  };

  const addEducationRow = () => {
    setForm({
      ...form,
      education: [
        ...form.education,
        { ...emptyEducation },
      ],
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
          formData.append(
            "education",
            JSON.stringify(value)
          );
        } else {
          formData.append(key, value);
        }
      });

      // Empty sections for backend
      formData.append(
        "skillCategories",
        JSON.stringify([])
      );

      formData.append(
        "projects",
        JSON.stringify([])
      );

      formData.append(
        "certifications",
        JSON.stringify([])
      );

      formData.append(
        "hackathons",
        JSON.stringify([])
      );

      formData.append(
        "seminars",
        JSON.stringify([])
      );

      formData.append(
        "industrialVisits",
        JSON.stringify([])
      );

      formData.append(
        "achievements",
        JSON.stringify([])
      );

      formData.append(
        "personalDetails",
        JSON.stringify({})
      );

      if (photoFile) {
        formData.append("photo", photoFile);
      }

      await axiosInstance.post(
        "/resume-builder",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setSuccess("Saved successfully");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to save"
      );
    } finally {
      setSaving(false);
    }
  };

  // DOWNLOAD RESUME PDF
  const handleDownload = async () => {
    setError("");
    setSuccess("");

    try {
      const response = await axiosInstance.get(
        "/resume-builder/download",
        {
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement("a");

      link.href = url;

      link.setAttribute(
        "download",
        `${form.name || "resume"}.pdf`
      );

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(
        "Failed to generate PDF. Make sure you've saved your details first."
      );
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <p className="text-slate-400">
          Loading...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-6 py-10">
      <div className="mx-auto max-w-2xl">

        <h1 className="text-3xl font-semibold mb-6">
          Resume Builder
        </h1>

        {error && (
          <div className="mb-4 rounded-lg border border-red-800 bg-red-950/40 p-4 text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg border border-emerald-800 bg-emerald-950/40 p-4 text-emerald-300">
            {success}
          </div>
        )}

        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg"
        >
          <h2 className="text-xl font-semibold">
            Basic Details
          </h2>

          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Full Name"
            required
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-500"
          />

          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder="Address"
            rows="2"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-500"
          />

          <input
            name="mobile"
            value={form.mobile}
            onChange={handleChange}
            placeholder="Mobile Number"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-500"
          />

          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-500"
          />

          <input
            name="linkedinLink"
            value={form.linkedinLink}
            onChange={handleChange}
            placeholder="LinkedIn URL"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-500"
          />

          <input
            name="githubLink"
            value={form.githubLink}
            onChange={handleChange}
            placeholder="GitHub URL"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-500"
          />

          <input
            name="leetcodeLink"
            value={form.leetcodeLink}
            onChange={handleChange}
            placeholder="LeetCode URL"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-500"
          />

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Photo
            </label>

            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setPhotoFile(e.target.files[0])
              }
              className="w-full text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-sky-600 file:px-4 file:py-2 file:text-white hover:file:bg-sky-500"
            />
          </div>

          <textarea
            name="careerObjective"
            value={form.careerObjective}
            onChange={handleChange}
            placeholder="Career Objective (write roughly, AI will polish this)"
            rows="3"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-500"
          />

          <textarea
            name="stylePrompt"
            value={form.stylePrompt}
            onChange={handleChange}
            placeholder='How should the resume sound? e.g. "confident and concise"'
            rows="2"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-sky-500"
          />

          <hr className="border-slate-800" />

          <h2 className="text-xl font-semibold">
            Education
          </h2>

          {form.education.map((edu, i) => (
            <div
              key={i}
              className="rounded-lg border border-slate-800 p-4 space-y-2"
            >
              <input
                value={edu.degree}
                onChange={(e) =>
                  handleEducationChange(
                    i,
                    "degree",
                    e.target.value
                  )
                }
                placeholder="Degree (e.g. B.E. - CSE)"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 outline-none focus:border-sky-500"
              />

              <input
                value={edu.institution}
                onChange={(e) =>
                  handleEducationChange(
                    i,
                    "institution",
                    e.target.value
                  )
                }
                placeholder="Institution"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 outline-none focus:border-sky-500"
              />

              <div className="flex gap-2">
                <select
                  value={edu.scoreLabel}
                  onChange={(e) =>
                    handleEducationChange(
                      i,
                      "scoreLabel",
                      e.target.value
                    )
                  }
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 outline-none"
                >
                  <option value="CGPA">
                    CGPA
                  </option>

                  <option value="Percentage">
                    Percentage
                  </option>
                </select>

                <input
                  value={edu.score}
                  onChange={(e) =>
                    handleEducationChange(
                      i,
                      "score",
                      e.target.value
                    )
                  }
                  placeholder="Score"
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 outline-none"
                />

                <input
                  value={edu.year}
                  onChange={(e) =>
                    handleEducationChange(
                      i,
                      "year",
                      e.target.value
                    )
                  }
                  placeholder="Year"
                  className="w-28 rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 outline-none"
                />
              </div>

              {form.education.length > 1 && (
                <button
                  type="button"
                  onClick={() =>
                    removeEducationRow(i)
                  }
                  className="text-sm text-red-400"
                >
                  Remove
                </button>
              )}
            </div>
          ))}

          <button
            type="button"
            onClick={addEducationRow}
            className="text-sm text-sky-400 underline"
          >
            + Add another education entry
          </button>

          {/* Save Button */}
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-sky-600 px-4 py-3 font-medium hover:bg-sky-500 disabled:opacity-60 mt-4"
          >
            {saving ? "Saving..." : "Save"}
          </button>

          {/* Download Button */}
          <button
            type="button"
            onClick={handleDownload}
            className="w-full rounded-lg border border-emerald-600 px-4 py-3 font-medium text-emerald-400 hover:bg-emerald-950"
          >
            Download Resume PDF
          </button>
        </form>
      </div>
    </main>
  );
};

export default ResumeBuilder;