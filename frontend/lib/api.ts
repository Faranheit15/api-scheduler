/**
 * API client for backend communication.
 * Handles fetch, error parsing, and response validation.
 */

import {
  APIError,
  HTTPValidationError,
  MetricsResponse,
  ScheduleCreate,
  ScheduleRead,
  TargetCreate,
  TargetRead,
} from "./types";

export { APIError } from "./types";

const API_BASE = "http://localhost:8000";
const API_V1 = `${API_BASE}/api/v1`;

/**
 * Parse API error responses and throw formatted APIError.
 */
async function handleResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get("content-type");
  const isJson = contentType?.includes("application/json");

  let body: unknown = null;

  if (isJson) {
    try {
      body = await response.json();
    } catch {
      body = null;
    }
  } else {
    body = await response.text();
  }

  if (!response.ok) {
    const message =
      response.status === 422 && isJson && body && typeof body === "object" && "detail" in body
        ? `Validation error: ${(body as HTTPValidationError).detail.map((e) => e.msg).join(", ")}`
        : `API Error ${response.status}: ${response.statusText}`;

    throw new APIError(response.status, body, message);
  }

  return body as T;
}

/**
 * Generic fetch wrapper with error handling.
 */
async function fetchAPI<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_V1}${endpoint}`;
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  return handleResponse<T>(response);
}

/**
 * Targets API
 */
export const targetsAPI = {
  list: async (): Promise<TargetRead[]> => {
    return fetchAPI<TargetRead[]>("/targets/");
  },

  create: async (data: TargetCreate): Promise<TargetRead> => {
    return fetchAPI<TargetRead>("/targets/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};

/**
 * Schedules API
 */
export const schedulesAPI = {
  list: async (): Promise<ScheduleRead[]> => {
    return fetchAPI<ScheduleRead[]>("/schedules/");
  },

  create: async (data: ScheduleCreate): Promise<ScheduleRead> => {
    return fetchAPI<ScheduleRead>("/schedules/", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};

/**
 * Metrics API
 */
export const metricsAPI = {
  get: async (): Promise<MetricsResponse> => {
    return fetchAPI<MetricsResponse>("/metrics/");
  },
};
