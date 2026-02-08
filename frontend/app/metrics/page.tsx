import { Suspense } from "react";
import { Loader } from "@/components/ui/loader";
import { MetricsDisplay } from "@/components/metrics-display";

export const metadata = {
  title: "Metrics - API Scheduler",
};

function MetricsLoading() {
  return <Loader />;
}

export default function MetricsPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-8 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">
            Metrics
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            View system metrics and statistics
          </p>
        </div>

        <Suspense fallback={<MetricsLoading />}>
          <MetricsDisplay />
        </Suspense>
      </div>
    </main>
  );
}
