import "server-only";

import { ApiError } from "@/lib/auth/verify";
import { jsonError } from "@/lib/utils";

/** Map ApiError (and unexpected errors) to a JSON HTTP response. */
export function handleApiError(error: unknown): Response {
  if (error instanceof ApiError) {
    return jsonError(error.status, error.message);
  }
  console.error("Unhandled API error:", error);
  return jsonError(500, "Internal server error");
}
