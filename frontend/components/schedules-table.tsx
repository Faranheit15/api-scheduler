import { schedulesAPI, APIError } from "@/lib/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function formatDateTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleString();
  } catch {
    return isoString;
  }
}

function getStatusBadgeColor(isActive: boolean): string {
  return isActive
    ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-200"
    : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200";
}

export async function SchedulesTable() {
  try {
    const schedules = await schedulesAPI.list();

    if (schedules.length === 0) {
      return (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-slate-600 dark:text-slate-400">
            No schedules yet. Create one to get started.
          </p>
        </div>
      );
    }

    return (
      <div className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Target ID</TableHead>
              <TableHead>Interval (s)</TableHead>
              <TableHead>Next Run</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Expires At</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {schedules.map((schedule) => (
              <TableRow key={schedule.id}>
                <TableCell className="font-mono text-sm font-semibold">
                  {schedule.id}
                </TableCell>
                <TableCell className="font-mono text-sm">
                  {schedule.target_id}
                </TableCell>
                <TableCell className="font-mono text-sm">
                  {schedule.interval_seconds}
                </TableCell>
                <TableCell className="text-sm">
                  {formatDateTime(schedule.next_run_at)}
                </TableCell>
                <TableCell>
                  <span
                    className={`inline-block rounded px-2 py-1 text-xs font-semibold ${getStatusBadgeColor(
                      schedule.is_active
                    )}`}
                  >
                    {schedule.is_active ? "Active" : "Inactive"}
                  </span>
                </TableCell>
                <TableCell className="text-sm">
                  {schedule.expires_at ? (
                    formatDateTime(schedule.expires_at)
                  ) : (
                    <span className="text-slate-400">Never</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  } catch (error) {
    const message =
      error instanceof APIError
        ? error.message
        : "Failed to load schedules";

    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950">
        <p className="text-sm font-semibold text-red-700 dark:text-red-200">
          Error loading schedules
        </p>
        <p className="mt-1 text-sm text-red-600 dark:text-red-300">{message}</p>
        <p className="mt-3 text-xs text-red-500 dark:text-red-400">
          Make sure the backend is running at http://localhost:8000
        </p>
      </div>
    );
  }
}
