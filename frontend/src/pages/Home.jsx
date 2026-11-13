import { Link } from "react-router-dom";

const PORTAL_NAME = "Smart Placement Portal";

const roles = [
  {
    number: "01",
    title: "Students",
    description:
      "Explore company drives, understand eligibility, manage applications, and prepare for interviews.",
    action: "Student sign in",
    icon: "student",
  },
  {
    number: "02",
    title: "Mentors",
    description:
      "Verify student profiles, coordinate mock interviews, and provide structured feedback.",
    action: "Mentor sign in",
    icon: "mentor",
  },
  {
    number: "03",
    title: "Recruiters",
    description:
      "Review applicants, access submitted resumes, and manage candidate selection.",
    action: "Recruiter sign in",
    icon: "recruiter",
  },
  {
    number: "04",
    title: "Placement Cell",
    description:
      "Coordinate recruitment drives, publish announcements, and monitor placement activity.",
    action: "Placement Cell sign in",
    icon: "placement",
  },
];

const capabilities = [
  {
    number: "01",
    title: "Company opportunities",
    description:
      "Review recruitment drives, requirements, deadlines, and eligibility criteria in one place.",
    icon: "briefcase",
  },
  {
    number: "02",
    title: "Verified student profiles",
    description:
      "Keep academic details organized and support a clear profile verification workflow.",
    icon: "shield",
  },
  {
    number: "03",
    title: "Interview preparation",
    description:
      "Coordinate mock interviews with mentors and keep feedback easy to find.",
    icon: "message",
  },
  {
    number: "04",
    title: "Resume and placement tools",
    description:
      "Bring resume preparation, application activity, and placement information into one workflow.",
    icon: "file",
  },
];

const steps = [
  {
    number: "01",
    title: "Create your profile",
    description:
      "Register and provide the academic information needed for placement activities.",
  },
  {
    number: "02",
    title: "Complete verification",
    description:
      "Your mentor reviews your submitted details before applications are enabled.",
  },
  {
    number: "03",
    title: "Find suitable drives",
    description:
      "Check eligibility requirements and apply for opportunities that fit your profile.",
  },
  {
    number: "04",
    title: "Prepare with confidence",
    description:
      "Schedule mock interviews, review feedback, and follow your application progress.",
  },
];

const iconContent = {
  student: (
    <>
      <circle cx="12" cy="8" r="3.25" />
      <path d="M5.5 20v-1.6a6.5 6.5 0 0 1 13 0V20" />
    </>
  ),
  mentor: (
    <>
      <path d="M12 3 20 6v5.2c0 4.7-3.3 8-8 9.8-4.7-1.8-8-5.1-8-9.8V6l8-3Z" />
      <path d="m8.5 11.5 2.2 2.2 4.8-4.8" />
    </>
  ),
  recruiter: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7M3 12h18M10 12v2h4v-2" />
    </>
  ),
  placement: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <path d="M8 9h8M8 12.5h8M8 16h5" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7M3 12h18M10 12v2h4v-2" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 20 6v5.2c0 4.7-3.3 8-8 9.8-4.7-1.8-8-5.1-8-9.8V6l8-3Z" />
      <path d="m8.5 11.5 2.2 2.2 4.8-4.8" />
    </>
  ),
  message: (
    <>
      <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.5-3.2A7.5 7.5 0 1 1 20 11.5Z" />
      <path d="M8.5 11.5h7M8.5 14.5h4.5" />
    </>
  ),
  file: (
    <>
      <path d="M7 3.5h7l4 4V20a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2Z" />
      <path d="M14 3.5V8h4M8.5 12h7M8.5 15.5h7" />
    </>
  ),
};

function Icon({ name, className = "h-5 w-5" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {iconContent[name] || iconContent.file}
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      className="h-4 w-4"
    >
      <path
        d="M4.167 10h11.666M10 4.167 15.833 10 10 15.833"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const Home = () => {
  return (
    <div className="min-h-screen bg-[#f7f8fa] text-slate-800 antialiased">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#102b4e] text-xs font-bold tracking-wide !text-white shadow-sm">
              SP
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold tracking-tight text-[#102b4e] sm:text-base">
                {PORTAL_NAME}
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                Campus recruitment platform
              </span>
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="flex shrink-0 items-center gap-1 sm:gap-3"
          >
            <Link
              to="/login"
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 sm:px-4"
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              className="rounded-lg bg-[#102b4e] px-4 py-2.5 text-sm font-semibold !text-white shadow-sm transition hover:bg-[#183b63] focus:outline-none focus:ring-2 focus:ring-[#426b9a] focus:ring-offset-2"
            >
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-slate-200 bg-white">
          <div className="pointer-events-none absolute -right-40 -top-40 h-[30rem] w-[30rem] rounded-full bg-[#edf2f8]" />
          <div className="pointer-events-none absolute -bottom-44 left-[36%] h-80 w-80 rounded-full bg-slate-50" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:py-24">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-600">
                  Campus placement management
                </span>
              </div>

              <h1 className="mt-7 max-w-2xl text-[2.55rem] font-bold leading-[1.12] tracking-[-0.04em] text-[#102b4e] sm:text-5xl lg:text-[3.65rem]">
                A clearer path from
                <span className="mt-1 block text-[#426b9a]">
                  campus to career.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                One organized workspace for placement drives, verified student
                profiles, applications, resumes, and mock interview preparation.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#102b4e] px-5 py-3.5 text-sm font-semibold !text-white shadow-md shadow-[#102b4e]/10 transition hover:-translate-y-0.5 hover:bg-[#183b63] focus:outline-none focus:ring-2 focus:ring-[#426b9a] focus:ring-offset-2"
                >
                  Register as a student <ArrowIcon />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-3.5 text-sm font-semibold text-[#102b4e] transition hover:border-slate-400 hover:bg-slate-50"
                >
                  Sign in to portal
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-sm text-slate-500">
                <span className="flex items-center gap-2">
                  <span className="font-bold text-emerald-700">✓</span>
                  Role-based access
                </span>
                <span className="flex items-center gap-2">
                  <span className="font-bold text-emerald-700">✓</span>
                  Profile verification
                </span>
                <span className="flex items-center gap-2">
                  <span className="font-bold text-emerald-700">✓</span>
                  Application tracking
                </span>
              </div>
            </div>

            {/* Product interface illustration. This is a visual preview, not live data. */}
            <div className="relative mx-auto w-full max-w-[32rem]">
              <div className="absolute -inset-3 rounded-[1.75rem] bg-[#eff3f8]" />
              <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/[0.08]">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf2f8] text-[#102b4e]">
                      <Icon name="placement" className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#102b4e]">
                        Placement workspace
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        An overview of key activities
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    Preview
                  </span>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="rounded-xl bg-[#102b4e] p-5 !text-white sm:p-6">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-200">
                      Your placement journey
                    </p>
                    <h2 className="mt-3 text-xl font-semibold leading-snug sm:text-2xl">
                      Everything important, in one place.
                    </h2>
                    <p className="mt-2 max-w-sm text-sm leading-6 text-slate-300">
                      Manage your profile, explore company drives, and prepare
                      for interviews with a clear workflow.
                    </p>
                    <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-white/90">
                      <span className="h-px w-7 bg-blue-300" />
                      Built around your placement process
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {[
                      {
                        icon: "briefcase",
                        title: "Company drives",
                        description: "Roles and eligibility",
                      },
                      {
                        icon: "shield",
                        title: "Profile verification",
                        description: "Academic information",
                      },
                      {
                        icon: "message",
                        title: "Mock interviews",
                        description: "Mentor feedback",
                      },
                      {
                        icon: "file",
                        title: "Resume tools",
                        description: "Prepare and organize",
                      },
                    ].map((item) => (
                      <div
                        key={item.title}
                        className="rounded-xl border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-slate-50"
                      >
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#edf2f8] text-[#24476e]">
                          <Icon name={item.icon} className="h-[18px] w-[18px]" />
                        </span>
                        <p className="mt-3 text-sm font-semibold text-slate-800">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          {item.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-slate-200 bg-slate-50 px-5 py-3.5 sm:px-6">
                  <p className="text-center text-xs text-slate-500">
                    A shared platform for students and placement teams
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Platform capabilities */}
        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="grid gap-5 md:grid-cols-[0.8fr_1.2fr] md:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#426b9a]">
                Platform capabilities
              </p>
              <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-[#102b4e] sm:text-4xl">
                The essential tools.
                <span className="block text-slate-400">One connected workflow.</span>
              </h2>
            </div>
            <p className="max-w-xl leading-7 text-slate-600 md:justify-self-end">
              Help students, mentors, recruiters, and placement administrators
              coordinate the key stages of campus recruitment with less friction.
            </p>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {capabilities.map((capability) => (
              <article
                key={capability.number}
                className="group rounded-xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-900/[0.04] sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf2f8] text-[#24476e] transition group-hover:bg-[#102b4e] group-hover:text-white">
                    <Icon name={capability.icon} />
                  </span>
                  <span className="text-xs font-bold tracking-widest text-slate-300">
                    {capability.number}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-bold text-[#102b4e]">
                  {capability.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {capability.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Role access */}
        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#426b9a]">
                  Access by role
                </p>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#102b4e] sm:text-4xl">
                  A focused workspace for every role.
                </h2>
                <p className="mt-4 leading-7 text-slate-600">
                  Sign in to access the tools and information relevant to your
                  responsibilities.
                </p>
              </div>
              <Link
                to="/login"
                className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#102b4e] transition hover:text-[#426b9a]"
              >
                Go to sign in <ArrowIcon />
              </Link>
            </div>

            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {roles.map((role) => (
                <article
                  key={role.title}
                  className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-900/[0.04] sm:p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf2f8] text-[#24476e]">
                      <Icon name={role.icon} />
                    </span>
                    <span className="text-xs font-bold tracking-widest text-slate-300">
                      {role.number}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#102b4e]">
                    {role.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                    {role.description}
                  </p>
                  <Link
                    to="/login"
                    className="mt-5 inline-flex items-center justify-between gap-2 border-t border-slate-100 pt-4 text-sm font-semibold text-[#102b4e] transition group-hover:text-[#426b9a]"
                  >
                    {role.action}
                    <ArrowIcon />
                  </Link>
                </article>
              ))}
            </div>

            <p className="mt-5 text-sm leading-6 text-slate-500">
              Mentor, recruiter, and placement cell accounts are created or
              managed by the placement administration.
            </p>
          </div>
        </section>

        {/* Process */}
        <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#426b9a]">
              How it works
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#102b4e] sm:text-4xl">
              From profile setup to interview preparation.
            </h2>
            <p className="mt-4 leading-7 text-slate-600">
              A clear sequence helps students understand the steps involved
              in getting ready for placement opportunities.
            </p>
          </div>

          <ol className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <li
                key={step.number}
                className="relative rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#102b4e] text-xs font-bold tracking-wide !text-white">
                  {step.number}
                </span>
                <h3 className="mt-5 text-base font-bold text-[#102b4e]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* Call to action */}
        <section className="px-5 pb-16 sm:px-8 sm:pb-20">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-2xl bg-[#102b4e]">
            <div className="grid gap-8 px-6 py-10 sm:px-10 sm:py-12 lg:grid-cols-[1fr_auto] lg:items-center lg:px-14">
              <div className="max-w-2xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-blue-200">
                  Get started
                </p>
                <h2 className="mt-3 text-2xl font-bold leading-snug tracking-tight !text-white sm:text-3xl">
                  Make your next placement step a clear one.
                </h2>
                <p className="mt-3 text-sm leading-7 text-slate-300">
                  Register to manage your student profile and access placement
                  opportunities through the portal.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:justify-end">
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-[#102b4e] transition hover:bg-slate-100"
                >
                  Create student account <ArrowIcon />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-lg border border-white/30 px-5 py-3 text-sm font-semibold !text-white transition hover:bg-white/10"
                >
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-bold text-[#102b4e]">{PORTAL_NAME}</p>
            <p className="mt-1 text-sm text-slate-500">
              A centralized platform for campus recruitment management.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
            <Link to="/login" className="transition hover:text-[#102b4e]">
              Sign in
            </Link>
            <Link to="/signup" className="transition hover:text-[#102b4e]">
              Student registration
            </Link>
          </div>
        </div>
        <div className="border-t border-slate-100 px-5 py-4 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {PORTAL_NAME}. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Home;
