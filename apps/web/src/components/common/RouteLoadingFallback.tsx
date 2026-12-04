import { useEffect, useState } from "react";
import { PageSkeleton, Skeleton } from "@/components/ui/Skeleton";

export function RouteLoadingFallback() {
  const [showSkeleton, setShowSkeleton] = useState(false);

  useEffect(() => {
    // Delay 120ms to prevent micro-flickers on instant chunk loads
    const timer = setTimeout(() => setShowSkeleton(true), 120);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative w-full">
      {/* Top indeterminate progress bar */}
      <div className="fixed top-0 left-0 right-0 z-50 h-0.5 theme-surface-muted overflow-hidden">
        <div className="h-full bg-primary route-progress-bar origin-left w-full" />
      </div>

      {showSkeleton && <PageSkeleton label="Đang tải trang..." />}
    </div>
  );
}

export function AuthLoadingFallback() {
  return (
    <div className="app-shell min-h-screen flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-5">
        <div className="flex flex-col items-center gap-2">
          <Skeleton className="h-10 w-10 rounded-xl" />
          <Skeleton className="h-4 w-40" />
        </div>
        <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-900/90 p-6 sm:p-8 space-y-4">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export default RouteLoadingFallback;
