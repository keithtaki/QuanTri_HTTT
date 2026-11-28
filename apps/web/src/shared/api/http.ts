export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
let csrf = '';
export const setCsrf = (token: string) => {
  csrf = token;
};
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData))
    headers.set('Content-Type', 'application/json');
  if (options.method && !['GET', 'HEAD'].includes(options.method))
    headers.set('X-CSRF-Token', csrf);
  const response = await fetch('/api' + path, { ...options, headers, credentials: 'same-origin' });
  if (!response.ok) {
    const body = (await response
      .json()
      .catch(() => ({ message: 'Không kết nối được máy chủ.' }))) as {
      message?: string | string[];
    };
    throw new ApiError(
      response.status,
      Array.isArray(body.message)
        ? body.message.join(' ')
        : (body.message ?? 'Yêu cầu không thành công.'),
    );
  }
  return response.json() as Promise<T>;
}
export const json = (value: unknown) => JSON.stringify(value);
