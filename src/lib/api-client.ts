export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly field?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ErrorBody = { error?: { code: string; message: string; field?: string } };

const NETWORK_ERROR = "You seem to be offline. Check your connection and try again.";
const UNKNOWN_ERROR = "Something went wrong. Please try again.";

/**
 * JSON fetch for our own API. Error responses are thrown as `ApiError` carrying
 * the server's message, so components can show `error.message` as-is.
 */
export async function api<T>(
  path: string,
  init: { method?: string; body?: unknown } = {},
): Promise<T> {
  const { method = "GET", body } = init;

  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "network_error", NETWORK_ERROR);
  }

  const data = (await response.json().catch(() => null)) as (T & ErrorBody) | null;

  if (!response.ok) {
    // Session expired: send the user back to sign in, except on the auth screens themselves.
    if (response.status === 401 && typeof window !== "undefined" && !path.startsWith("/api/auth")) {
      window.location.assign(`/auth?next=${encodeURIComponent(window.location.pathname)}`);
    }
    const error = data?.error;
    throw new ApiError(
      response.status,
      error?.code ?? "unknown",
      error?.message ?? UNKNOWN_ERROR,
      error?.field,
    );
  }

  return data as T;
}

export function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : UNKNOWN_ERROR;
}
