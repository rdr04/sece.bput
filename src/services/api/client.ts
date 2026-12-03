export async function apiRequest<T>(path: string, token?: string): Promise<T> {
  if (!/^\/[a-z0-9/_-]+$/i.test(path)) throw new Error('Invalid API path');
  const response = await fetch(`/api/v1${path}`, {cache: 'no-store', headers: token ? {Authorization: `Bearer ${token}`} : {}, signal: AbortSignal.timeout(10000)});
  const body = await response.json();
  if (!response.ok || body.success !== true) throw new Error(body.error?.code || 'REQUEST_FAILED');
  return body.data as T;
}
