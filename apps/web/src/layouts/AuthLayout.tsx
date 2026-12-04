import { Outlet, Link, useLocation } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";

export function AuthLayout() {
  const { pathname } = useLocation();

  return (
    <div className="app-shell relative flex min-h-screen flex-col overflow-hidden px-4 pb-6 pt-14 sm:px-6 sm:py-6">
      {/* Subtle ambient radial aura & faint grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute left-1/2 top-0 h-[420px] w-[680px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-primary/10 blur-3xl dark:bg-sky-500/10" />
        <div
          className="absolute inset-0 opacity-[0.035] dark:opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "36px 36px",
            maskImage: "radial-gradient(ellipse at 50% 35%, black 20%, transparent 72%)",
            WebkitMaskImage: "radial-gradient(ellipse at 50% 35%, black 20%, transparent 72%)",
          }}
        />
      </div>

      <ThemeToggle
        variant="compact"
        className="fixed right-4 top-4 z-20 sm:right-6 sm:top-6"
      />
      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <div className="mb-5 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 font-display text-xl font-bold tracking-tight theme-text-primary transition-opacity hover:opacity-80"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-md shadow-primary/25">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <span>
              Qiz<span className="text-primary">zone</span>
            </span>
          </Link>
          <p className="mt-1.5 text-sm theme-text-muted">Tạo đề và tổ chức thi trực tuyến</p>
        </div>

        <div
          key={pathname}
          className="animate-fade-up rounded-3xl border border-slate-200/80 bg-white/90 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_20px_50px_-14px_rgba(17,61,122,0.14)] backdrop-blur-md dark:border-slate-800/90 dark:bg-slate-900/90 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_50px_-14px_rgba(0,0,0,0.55)] sm:p-6"
        >
          <Outlet />
        </div>

        <p className="mt-5 text-center text-xs theme-text-muted">© 2026 Qizzone</p>
      </main>
    </div>
  );
}

export default AuthLayout;
