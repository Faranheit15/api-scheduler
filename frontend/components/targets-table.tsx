import { targetsAPI, APIError } from "@/lib/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export async function TargetsTable() {
  try {
    const targets = await targetsAPI.list();

    if (targets.length === 0) {
      return (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-slate-600 dark:text-slate-400">
            No targets yet. Create one to get started.
          </p>
        </div>
      );
    }

    return (
      <div className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Method</TableHead>
              <TableHead className="max-w-md truncate">URL</TableHead>
              <TableHead>Headers</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {targets.map((target) => (
              <TableRow key={target.id}>
                <TableCell className="font-medium">{target.name}</TableCell>
                <TableCell>
                  <span className="inline-block rounded bg-slate-100 px-2 py-1 font-mono text-xs font-semibold dark:bg-slate-800">
                    {target.method}
                  </span>
                </TableCell>
                <TableCell className="max-w-md truncate font-mono text-sm">
                  {target.url}
                </TableCell>
                <TableCell className="text-sm">
                  {Object.keys(target.headers).length > 0 ? (
                    <div className="space-y-1">
                      {Object.entries(target.headers).map(([key, value]) => (
                        <div key={key} className="text-xs">
                          <span className="font-semibold">{key}:</span> {value}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <span className="text-slate-400">None</span>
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
        : "Failed to load targets";

    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950">
        <p className="text-sm font-semibold text-red-700 dark:text-red-200">
          Error loading targets
        </p>
        <p className="mt-1 text-sm text-red-600 dark:text-red-300">{message}</p>
        <p className="mt-3 text-xs text-red-500 dark:text-red-400">
          Make sure the backend is running at http://localhost:8000
        </p>
      </div>
    );
  }
}
