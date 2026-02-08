import { Suspense } from "react";
import Link from "next/link";
import { Loader } from "@/components/ui/loader";
import { CreateTargetForm } from "@/components/create-target-form";
import { TargetsTable } from "@/components/targets-table";

export const metadata = {
  title: "Targets - API Scheduler",
};

function TargetsLoading() {
  return <Loader />;
}

export default function TargetsPage() {
  return (
    <main className="min-h-screen bg-slate-50 p-8 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-50">
              Targets
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              Manage HTTP targets to be called on schedule
            </p>
          </div>
          <CreateTargetForm />
        </div>

        <Suspense fallback={<TargetsLoading />}>
          <TargetsTable />
        </Suspense>
      </div>
    </main>
  );
}
