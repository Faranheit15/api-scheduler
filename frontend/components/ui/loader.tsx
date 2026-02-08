"use client"

export function Loader() {
  return (
    <div className="flex items-center justify-center py-8">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900 dark:border-slate-700 dark:border-t-slate-100"></div>
    </div>
  );
}

export function LoaderInline() {
  return (
    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-slate-900 dark:border-slate-700 dark:border-t-slate-100"></span>
  );
}
