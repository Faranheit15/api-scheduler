import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 p-8 dark:bg-slate-950">
      <div className="w-full max-w-2xl space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            API Scheduler
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Schedule and manage HTTP requests like cron jobs
          </p>
        </div>

        <div className="grid gap-4">
          <Link href="/targets" className="block">
            <Button className="w-full h-auto py-6 text-lg" variant="default">
              <div className="text-left">
                <div className="font-semibold">Targets</div>
                <div className="text-sm opacity-90">
                  Define URLs and HTTP methods to call
                </div>
              </div>
            </Button>
          </Link>

          <Link href="/schedules" className="block">
            <Button className="w-full h-auto py-6 text-lg" variant="outline">
              <div className="text-left">
                <div className="font-semibold">Schedules</div>
                <div className="text-sm opacity-90">
                  Create and manage execution schedules
                </div>
              </div>
            </Button>
          </Link>

          <Link href="/metrics" className="block">
            <Button className="w-full h-auto py-6 text-lg" variant="outline">
              <div className="text-left">
                <div className="font-semibold">Metrics</div>
                <div className="text-sm opacity-90">
                  View system metrics and statistics
                </div>
              </div>
            </Button>
          </Link>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            <strong>Note:</strong> Backend must be running at{" "}
            <code className="font-mono text-slate-800 dark:text-slate-200">
              http://localhost:8000
            </code>
          </p>
        </div>
      </div>
    </main>
  );
}
