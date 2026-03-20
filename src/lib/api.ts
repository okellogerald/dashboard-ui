let isRedirectingToLogin = false;

export class UnauthorizedError extends Error {
  constructor(message = "Session expired. Please sign in again.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

function redirectToLogin() {
  if (typeof window === "undefined" || isRedirectingToLogin) {
    return;
  }

  isRedirectingToLogin = true;

  if (window.location.pathname !== "/login") {
    window.location.replace("/login");
  }
}

async function parseJsonResponse<T>(response: Response, path: string) {
  const text = await response.text();

  if (!response.ok) {
    let message = "Request failed";

    if (text) {
      try {
        const parsed = JSON.parse(text) as { error?: string; message?: string };
        message = parsed.message ?? parsed.error ?? message;
      } catch {
        message = text;
      }
    }

    if (response.status === 401 && path !== "/api/auth/login") {
      redirectToLogin();
      throw new UnauthorizedError();
    }

    throw new Error(message);
  }

  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}

export const api = {
  async get<T>(path: string) {
    const response = await fetch(path, {
      cache: "no-store",
      credentials: "same-origin",
      headers: {
        Accept: "application/json",
      },
      method: "GET",
    });

    return parseJsonResponse<T>(response, path);
  },

  async post<T>(path: string, body: unknown) {
    const response = await fetch(path, {
      body: JSON.stringify(body),
      credentials: "same-origin",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      method: "POST",
    });

    return parseJsonResponse<T>(response, path);
  },
};
