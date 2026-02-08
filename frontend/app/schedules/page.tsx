import { Suspense } from "react";
import { Loader } from "@/components/ui/loader";
import { CreateScheduleForm } from "@/components/create-schedule-form";
import { SchedulesTable } from "@/components/schedules-table";

export const metadata = {
  title: "Schedules - API Scheduler",
};

function SchedulesLoading() {
  return <Loader />;
}

export default function SchedulesPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-8 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">
              Schedules
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              View and manage execution schedules
            </p>
          </div>
          <CreateScheduleForm />
        </div>

        <Suspense fallback={<SchedulesLoading />}>
          <SchedulesTable />
        </Suspense>
      </div>
    </main>
  );
}
