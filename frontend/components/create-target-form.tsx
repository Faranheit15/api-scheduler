"use client";

import { useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { LoaderInline } from "@/components/ui/loader";
import { targetsAPI, APIError } from "@/lib/api";
import { TargetCreate } from "@/lib/types";

const HTTP_METHODS = ["GET", "POST", "PUT", "DELETE", "PATCH"];

export function CreateTargetForm() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [headerPairs, setHeaderPairs] = useState<[string, string][]>([]);

  const [formData, setFormData] = useState<TargetCreate>({
    name: "",
    url: "",
    method: "GET",
    headers: {},
    body: null,
  });

  const handleReset = () => {
    setFormData({ name: "", url: "", method: "GET", headers: {}, body: null });
    setHeaderPairs([]);
    setError(null);
  };

  const handleClose = (newOpen: boolean) => {
    if (!newOpen) {
      handleReset();
    }
    setOpen(newOpen);
  };

  const handleHeaderPairChange = (index: number, field: "key" | "value", value: string) => {
    const newPairs = [...headerPairs];
    newPairs[index] = [
      field === "key" ? value : newPairs[index][0],
      field === "value" ? value : newPairs[index][1],
    ];
    setHeaderPairs(newPairs);
  };

  const addHeaderPair = () => {
    setHeaderPairs([...headerPairs, ["", ""]]);
  };

  const removeHeaderPair = (index: number) => {
    setHeaderPairs(headerPairs.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!formData.name.trim()) {
        throw new Error("Name is required");
      }
      if (!formData.url.trim()) {
        throw new Error("URL is required");
      }

      const headers: Record<string, string> = {};
      for (const [key, value] of headerPairs) {
        if (key.trim() && value.trim()) {
          headers[key.trim()] = value.trim();
        }
      }

      const payload: TargetCreate = {
        name: formData.name.trim(),
        url: formData.url.trim(),
        method: formData.method || "GET",
        headers: Object.keys(headers).length > 0 ? headers : {},
        body: formData.body?.trim() || null,
      };

      await targetsAPI.create(payload);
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
        <Button>Create Target</Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Target</DialogTitle>
          <DialogDescription>
            Define a new HTTP target to be called on schedule
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              placeholder="e.g., Send Email"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="url">URL *</Label>
            <Input
              id="url"
              placeholder="https://example.com/api/endpoint"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="method">Method</Label>
            <Select
              value={formData.method || "GET"}
              onValueChange={(value) =>
                setFormData({
                  ...formData,
                  method: value as TargetCreate["method"],
                })
              }
              disabled={loading}
            >
              <SelectTrigger id="method">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {HTTP_METHODS.map((method) => (
                  <SelectItem key={method} value={method}>
                    {method}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Headers (Optional)</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addHeaderPair}
                disabled={loading}
              >
                Add Header
              </Button>
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {headerPairs.map((pair, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder="Header name"
                    value={pair[0]}
                    onChange={(e) =>
                      handleHeaderPairChange(index, "key", e.target.value)
                    }
                    disabled={loading}
                    className="flex-1"
                  />
                  <Input
                    placeholder="Header value"
                    value={pair[1]}
                    onChange={(e) =>
                      handleHeaderPairChange(index, "value", e.target.value)
                    }
                    disabled={loading}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => removeHeaderPair(index)}
                    disabled={loading}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="body">Body (Optional)</Label>
            <Textarea
              id="body"
              placeholder="Request body (JSON, form data, etc.)"
              value={formData.body || ""}
              onChange={(e) => setFormData({ ...formData, body: e.target.value })}
              disabled={loading}
              className="font-mono text-sm"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleClose(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <LoaderInline />}
              {loading ? "Creating..." : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
