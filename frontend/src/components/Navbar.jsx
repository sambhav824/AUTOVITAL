import { Bell, Menu, Search, LogOut } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebase";

export default function Navbar({ title, onOpenSidebar, user }) {
  const handleLogout = async () => {
    const confirmLogout = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmLogout) return;

    try {
      await signOut(auth);
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <header className="sticky top-0 z-20 mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-slate-950/55 px-4 py-4 backdrop-blur-2xl md:px-6">

      {/* Left Side */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-200 transition hover:border-cyan-300/30 hover:bg-cyan-400/10 md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
            Vehicle Command Center
          </p>

          <h2 className="text-2xl font-semibold tracking-tight text-white">
            {title}
          </h2>
        </div>
      </div>

      {/* Right Side */}
      <div className="flex flex-1 items-center justify-end gap-3">

        {/* Search */}
        <label className="hidden min-w-[250px] items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-slate-400 transition focus-within:border-cyan-300/30 focus-within:bg-cyan-400/5 lg:flex">
          <Search className="h-4 w-4" />

          <input
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            placeholder="Search sensor, alert, service..."
          />
        </label>

        {/* Notification */}
        <button className="relative inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-slate-200 transition hover:border-cyan-300/30 hover:bg-cyan-400/10">
          <Bell className="h-5 w-5" />

          <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-rose-400 shadow-[0_0_12px_rgba(251,113,133,0.7)]" />
        </button>

        {/* User Info */}
        <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-2">

          <div className="hidden sm:block text-right">
            <p className="text-sm font-semibold text-white">
              {user?.displayName || user?.email?.split("@")[0]}
            </p>

            <p className="text-xs text-slate-400">
              {user?.email}
            </p>

            <p className="text-[11px] text-emerald-400">
              ● Online
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>

        </div>

      </div>
    </header>
  );
}