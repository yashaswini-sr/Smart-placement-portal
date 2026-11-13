import { useAuth } from "../context/AuthContext";

const PORTAL_NAME = "Smart Placement Portal";

function readableRole(value) {
  if (!value) return "User";

  const normalized = String(value)
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return normalized.replace(/\b\w/g, (character) => character.toUpperCase());
}

export default function AppLayout({
  title,
  subtitle,
  children,
  actions = null,
}) {
  const auth = useAuth() ?? {};
  const user = auth.user ?? auth.currentUser ?? auth.profile ?? {};
  const logout =
    auth.logout ??
    auth.handleLogout ??
    auth.logoutUser ??
    auth.signOut ??
    auth.logOut;

  const userName =
    user.name ??
    user.fullName ??
    user.username ??
    user.email ??
    auth.userName ??
    auth.name ??
    "Signed-in user";

  const userRole = readableRole(
    user.role ??
      user.userRole ??
      user.userType ??
      auth.role ??
      auth.userRole ??
      auth.userType,
  );

  const handleLogout = () => {
    if (typeof logout === "function") {
      logout();
    }
  };

  return (
    <div className="min-h-screen bg-[#f2f7fc] text-slate-800">
      <header className="border-b border-sky-100 bg-gradient-to-r from-sky-50 via-white to-emerald-50/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-base font-semibold tracking-tight text-[#0b2545]">
              {PORTAL_NAME}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              College placement management
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:justify-end">
            <div className="min-w-0 text-left sm:text-right">
              <p className="max-w-56 truncate text-sm font-medium text-slate-800">
                {userName}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">{userRole}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center justify-center rounded-md border border-sky-200 bg-white/90 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-sky-50 focus:outline-none focus:ring-2 focus:ring-[#0b2545] focus:ring-offset-2"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-6 py-6 sm:py-8">
        {(title || subtitle || actions) && (
          <div className="mb-6 flex flex-col gap-4 rounded-xl border border-sky-100 bg-gradient-to-r from-sky-50 via-white to-emerald-50/60 px-5 py-4 shadow-sm sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:py-5">
            <div className="min-w-0">
              {title && (
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="mt-1.5 max-w-3xl text-sm leading-6 text-slate-600">
                  {subtitle}
                </p>
              )}
            </div>
            {actions && (
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {actions}
              </div>
            )}
          </div>
        )}

        {children}
      </main>
    </div>
  );
}
