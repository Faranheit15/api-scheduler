/**
 * TypeScript types matching the FastAPI OpenAPI schema.
 * Auto-generated from backend schema to ensure consistency.
 */

export interface TargetRead {
  id: number;
  name: string;
  url: string;
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  headers: Record<string, string>;
  body: string | null;
}

export interface TargetCreate {
  name: string;
  url: string;
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  headers?: Record<string, string>;
  body?: string | null;
}

export interface ScheduleRead {
  id: number;
  target_id: number;
  interval_seconds: number;
  duration_seconds: number | null;
  next_run_at: string; // ISO 8601 datetime
  is_active: boolean;
  expires_at: string | null; // ISO 8601 datetime
}

export interface ScheduleCreate {
  target_id: number;
  interval_seconds: number;
  duration_seconds?: number | null;
  starts_at?: string | null; // ISO 8601 datetime
}

export interface MetricsResponse {
  [key: string]: unknown;
}

export interface ValidationError {
  loc: (string | number)[];
  msg: string;
  type: string;
  input?: unknown;
  ctx?: Record<string, unknown>;
}

export interface HTTPValidationError {
  detail: ValidationError[];
}

export class APIError extends Error {
  constructor(
    public status: number,
    public body: unknown,
    message: string
  ) {
    super(message);
    this.name = "APIError";
  }
}
