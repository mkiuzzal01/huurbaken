const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:4000/api')
).replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type TokenGetter = () => string | null;
type RefreshHandler = () => Promise<string | null>;
type SessionExpiredHandler = () => void;

let getToken: TokenGetter = () => null;
let refreshHandler: RefreshHandler = async () => null;
let onSessionExpired: SessionExpiredHandler = () => {};
let activeRefreshPromise: Promise<string | null> | null = null;

export function configureApiAuth(handlers: {
  getToken: TokenGetter;
  refreshSession: RefreshHandler;
  onSessionExpired: SessionExpiredHandler;
}): void {
  getToken = handlers.getToken;
  refreshHandler = handlers.refreshSession;
  onSessionExpired = handlers.onSessionExpired;
}

async function performSingleRefresh(): Promise<string | null> {
  if (!activeRefreshPromise) {
    activeRefreshPromise = refreshHandler()
      .then((token) => {
        if (!token) {
          onSessionExpired();
        }
        return token;
      })
      .finally(() => {
        activeRefreshPromise = null;
      });
  }
  return activeRefreshPromise;
}

export async function apiRequest<TResponse>(
  path: string,
  options: RequestInit & { skipAuthRefresh?: boolean } = {},
): Promise<TResponse> {
  const { skipAuthRefresh = false, headers, ...fetchOptions } = options;

  const execute = async (token: string | null): Promise<Response> =>
    fetch(`${API_BASE_URL}${path}`, {
      ...fetchOptions,
      credentials: 'include',
      headers: {
        ...(fetchOptions.body !== undefined
          ? { 'Content-Type': 'application/json' }
          : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    });

  let response = await execute(getToken());

  if (response.status === 401 && !skipAuthRefresh) {
    const newToken = await performSingleRefresh();
    if (newToken) {
      response = await execute(newToken);
      if (response.status === 401) {
        onSessionExpired();
      }
    }
  }

  const payload = (await response.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;

  if (!response.ok) {
    const rawMessage = payload?.message;
    const message = Array.isArray(rawMessage)
      ? rawMessage.join(', ')
      : typeof rawMessage === 'string'
        ? rawMessage
        : 'Request failed. Please try again.';
    throw new ApiError(message, response.status);
  }

  return payload as TResponse;
}
