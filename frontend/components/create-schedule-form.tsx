"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LoaderInline } from "@/components/ui/loader";
import { targetsAPI, schedulesAPI, APIError } from "@/lib/api";
import { ScheduleCreate, TargetRead } from "@/lib/types";

export function CreateScheduleForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [targets, setTargets] = useState<TargetRead[]>([]);
  const [loadingTargets, setLoadingTargets] = useState(false);

  const [formData, setFormData] = useState<ScheduleCreate>({
    target_id: 0,
    interval_seconds: 60,
    duration_seconds: null,
    starts_at: null,
  });

  useEffect(() => {
    if (open && targets.length === 0) {
      loadTargets();
    }
  }, [open, targets.length]);

  const loadTargets = async () => {
    setLoadingTargets(true);
    try {
      const data = await targetsAPI.list();
      setTargets(data);
      if (data.length > 0 && !formData.target_id) {
        setFormData((prev) => ({ ...prev, target_id: data[0].id }));
      }
    } catch (err) {
      setError(
        err instanceof APIError ? err.message : "Failed to load targets"
      );
    } finally {
      setLoadingTargets(false);
    }
  };

  const handleReset = () => {
    setFormData({
      target_id: targets[0]?.id || 0,
      interval_seconds: 60,
      duration_seconds: null,
      starts_at: null,
    });
    setError(null);
  };

  const handleClose = (newOpen: boolean) => {
    if (!newOpen) {
      handleReset();
    }
    setOpen(newOpen);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!formData.target_id) {
        throw new Error("Target is required");
      }
      if (!formData.interval_seconds || formData.interval_seconds <= 0) {
        throw new Error("Interval seconds must be greater than 0");
      }
      if (
        formData.duration_seconds !== null &&
        formData.duration_seconds !== undefined &&
        formData.duration_seconds <= 0
      ) {
        throw new Error("Duration seconds must be greater than 0");
      }

      const payload: ScheduleCreate = {
        target_id: formData.target_id,
        interval_seconds: formData.interval_seconds,
        duration_seconds: formData.duration_seconds || null,
        starts_at: formData.starts_at || null,
      };

      await schedulesAPI.create(payload);

      handleReset();
      setOpen(false);
      router.refresh();
    } catch (err) {
      if (err instanceof APIError) {
        setError(err.message);
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unknown error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogTrigger asChild>
        <Button>Create Schedule</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create Schedule</DialogTitle>
          <DialogDescription>
            Create a new execution schedule for a target
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="target">Target *</Label>
            {loadingTargets ? (
              <div className="flex items-center gap-2 p-2 text-sm text-slate-600 dark:text-slate-400">
                <LoaderInline /> Loading targets...
              </div>
            ) : targets.length === 0 ? (
              <div className="rounded-md bg-yellow-50 p-3 text-sm text-yellow-700 dark:bg-yellow-950 dark:text-yellow-200">
                No targets available. Create a target first.
              </div>
            ) : (
              <Select
                value={String(formData.target_id)}
                onValueChange={(value) =>
                  setFormData({ ...formData, target_id: parseInt(value) })
                }
                disabled={loading || loadingTargets}
              >
                <SelectTrigger id="target">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {targets.map((target) => (
                    <SelectItem key={target.id} value={String(target.id)}>
                      {target.name} ({target.method})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="interval">Interval Seconds *</Label>
            <Input
              id="interval"
              type="number"
              min="1"
              placeholder="60"
              value={formData.interval_seconds}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  interval_seconds: parseInt(e.target.value) || 60,
                })
              }
              disabled={loading}
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              How often to execute the target (in seconds)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="duration">Duration Seconds (Optional)</Label>
            <Input
              id="duration"
              type="number"
              min="1"
              placeholder="Leave empty for no limit"
              value={formData.duration_seconds || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  duration_seconds: e.target.value ? parseInt(e.target.value) : null,
                })
              }
              disabled={loading}
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              How long to run the schedule (leave empty to run indefinitely)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="starts_at">Starts At (Optional)</Label>
            <Input
              id="starts_at"
              type="datetime-local"
              value={formData.starts_at?.slice(0, 16) || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  starts_at: e.target.value ? new Date(e.target.value).toISOString() : null,
                })
              }
              disabled={loading}
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              When the schedule should start (leave empty to start immediately)
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleClose(false)}
              disabled={loading || loadingTargets}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading || loadingTargets || targets.length === 0}>
              {loading && <LoaderInline />}
              {loading ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
