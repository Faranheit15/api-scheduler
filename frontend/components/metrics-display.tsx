import { metricsAPI, APIError } from "@/lib/api";

export async function MetricsDisplay() {
  try {
    const metrics = await metricsAPI.get();

    return (
      <div className="rounded-lg border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
              Raw Metrics JSON
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Backend metrics endpoint response
            </p>
          </div>

          <pre className="overflow-x-auto rounded-md bg-slate-950 p-4 text-sm text-green-400 dark:bg-slate-950 dark:text-green-300">
            {JSON.stringify(metrics, null, 2)}
          </pre>

          <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            <p>
              <strong>Tip:</strong> This is the raw response from the backend's
              metrics endpoint. The exact structure depends on your backend
              implementation.
            </p>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    const message =
      error instanceof APIError
        ? error.message
        : "Failed to load metrics";

    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950">
        <p className="text-sm font-semibold text-red-700 dark:text-red-200">
          Error loading metrics
        </p>
        <p className="mt-1 text-sm text-red-600 dark:text-red-300">{message}</p>
        <p className="mt-3 text-xs text-red-500 dark:text-red-400">
          Make sure the backend is running at http://localhost:8000
        </p>
      </div>
    );
  }
}
